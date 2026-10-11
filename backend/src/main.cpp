// main.cpp — HTTP API for the Plant Watering Timer System (C++17).
// Every result shown on the website is computed here or in dsa.cpp / timer.cpp.
#include <algorithm>
#include <cctype>
#include <cstdio>
#include <cstdlib>
#include <ctime>
#include <fstream>
#include <map>
#include <mutex>
#include <sstream>

#include "dsa.h"
#include "httplib.h"
#include "json.hpp"
#include "storage.h"
#include "timer.h"

using json = nlohmann::json;

static Store store;
static std::mutex mtx;
static std::string dataFile = "data.json";
static std::string sourceDir = "src";
static long long idCounter = 0;

static long long nowEpoch() { return static_cast<long long>(std::time(nullptr)); }
static std::string newId() { return std::to_string(nowEpoch()) + "-" + std::to_string(++idCounter); }
static std::string lower(std::string s) {
  std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return std::tolower(c); });
  return s;
}
static std::string trim(const std::string& s) {
  size_t a = s.find_first_not_of(" \t\n\r"), b = s.find_last_not_of(" \t\n\r");
  return a == std::string::npos ? "" : s.substr(a, b - a + 1);
}

static json timerJson(const Plant& p, long long now) {
  TimerInfo t = timerStatus(p, now);
  return {{"status", t.status}, {"group", t.group}, {"remainingSeconds", t.remainingSeconds}, {"deadline", t.deadline}};
}
static json plantJson(const Plant& p, long long now) {
  return {{"id", p.id}, {"name", p.name}, {"type", p.type}, {"frequency", p.frequency},
          {"nextDate", p.nextDate}, {"nextTime", p.nextTime}, {"timer", timerJson(p, now)}};
}
static json plantsJson(const std::vector<Plant>& v, long long now) {
  json a = json::array();
  for (const Plant& p : v) a.push_back(plantJson(p, now));
  return a;
}
static json recordJson(const HistoryRecord& h) {
  return {{"id", h.id}, {"plantId", h.plantId}, {"plantName", h.plantName}, {"plantType", h.plantType},
          {"date", h.date}, {"time", h.time}, {"action", h.action}, {"nextDate", h.nextDate}, {"nextTime", h.nextTime}};
}

// [DSA:vector]
// std::vector<Plant> stores every plant record (store.plants).
// Add: push_back — amortised O(1).
Plant& addPlant(const Plant& p) {
  store.plants.push_back(p);
  return store.plants.back();
}

// Retrieve by id: traverse the vector — O(n).
Plant* findPlant(const std::string& id) {
  for (Plant& p : store.plants)
    if (p.id == id) return &p;
  return nullptr;
}

// Remove: erase-remove idiom — O(n) because later elements shift left.
bool removePlant(const std::string& id) {
  size_t before = store.plants.size();
  store.plants.erase(std::remove_if(store.plants.begin(), store.plants.end(),
                                    [&](const Plant& p) { return p.id == id; }),
                     store.plants.end());
  return store.plants.size() != before;
}
// [/DSA:vector]

// Validates user input; returns "" when valid.
static std::string parsePlant(const std::string& body, Plant& p, const std::string& ignoreId) {
  json j = json::parse(body, nullptr, false);
  if (j.is_discarded() || !j.is_object()) return "Request body must be valid JSON.";
  p.name = trim(j.value("name", ""));
  p.type = trim(j.value("type", ""));
  p.nextDate = j.value("nextDate", "");
  p.nextTime = j.value("nextTime", "");
  if (!j.contains("frequency") || !j["frequency"].is_number_integer()) return "Watering interval must be a whole number of days.";
  p.frequency = j["frequency"].get<int>();
  if (p.name.empty()) return "Plant name is required.";
  if (p.name.size() > 60) return "Plant name must be 60 characters or fewer.";
  if (p.type.empty()) return "Plant type is required.";
  if (p.type.size() > 60) return "Plant type must be 60 characters or fewer.";
  if (p.frequency <= 0 || p.frequency > 365) return "Watering interval must be between 1 and 365 days.";
  if (!isValidDate(p.nextDate)) return "Next watering date is invalid.";
  if (!isValidTime(p.nextTime)) return "Next watering time is invalid.";
  for (const Plant& o : store.plants)
    if (o.id != ignoreId && lower(o.name) == lower(p.name)) return "A plant named \"" + p.name + "\" already exists.";
  return "";
}

// Confirm watering: update deadline in C++, push onto the history stack, save.
static json water(Plant& p, const std::string& requestId) {
  long long now = nowEpoch();
  HistoryRecord r;
  r.id = newId(); r.plantId = p.id; r.plantName = p.name; r.plantType = p.type;
  r.date = epochDate(now); r.time = epochTime(now);
  confirmWatered(p, now);
  r.nextDate = p.nextDate; r.nextTime = p.nextTime;
  store.history.push(r);  // stack push()
  store.processedRequests.insert(requestId);
  saveStore(dataFile, store);
  return {{"plant", plantJson(p, now)}, {"record", recordJson(r)}};
}

// Returns "" if the request id is acceptable; otherwise an error.
static std::string checkRequestId(const std::string& body, std::string& requestId, int& code) {
  json j = json::parse(body.empty() ? "{}" : body, nullptr, false);
  requestId = j.is_object() ? j.value("requestId", "") : "";
  if (requestId.empty()) { code = 400; return "requestId is required to prevent duplicate confirmations."; }
  if (store.processedRequests.count(requestId)) { code = 409; return "This watering confirmation was already recorded."; }
  return "";
}

static json queueState(long long now) {
  std::vector<Plant> order = queueToVector(buildWateringQueue(store.plants));
  return {{"order", plantsJson(order, now)}, {"size", order.size()},
          {"front", order.empty() ? json(nullptr) : plantJson(order.front(), now)}};
}

static json priorityState(long long now) {
  std::vector<Plant> order = priorityToVector(buildPriorityQueue(store.plants, now));
  json items = json::array();
  for (size_t i = 0; i < order.size(); ++i)
    items.push_back({{"rank", i + 1}, {"plant", plantJson(order[i], now)}, {"reason", priorityReason(order[i], now)}});
  return {{"order", items}, {"top", items.empty() ? json(nullptr) : items[0]}};
}

// Source viewer: returns the real code between // [DSA:x] markers in this backend's files.
static const std::map<std::string, std::pair<std::string, std::string>> sources = {
    {"timer", {"timer.cpp", "deadlineOf, timerStatus, pauseTimer, resumeTimer, resetTimer, confirmWatered"}},
    {"vector", {"main.cpp", "addPlant, findPlant, removePlant"}},
    {"search", {"dsa.cpp", "linearSearch"}},
    {"sort", {"dsa.cpp", "sortPlants"}},
    {"queue", {"dsa.cpp", "buildWateringQueue, queueToVector"}},
    {"priority", {"dsa.cpp", "Urgency::operator(), buildPriorityQueue, priorityToVector, priorityReason"}},
    {"stack", {"dsa.cpp", "HistoryStack::push, top, newestFirst"}},
};

static std::string extractSection(const std::string& file, const std::string& concept) {
  std::ifstream in(sourceDir + "/" + file);
  if (!in) return "";
  std::stringstream ss; ss << in.rdbuf();
  std::string text = ss.str();
  std::string open = "// [DSA:" + concept + "]", close = "// [/DSA:" + concept + "]";
  size_t a = text.find(open), b = text.find(close);
  if (a == std::string::npos || b == std::string::npos) return "";
  a += open.size() + 1;
  return text.substr(a, b - a);
}

int main() {
  if (const char* f = std::getenv("DATA_FILE")) dataFile = f;
  if (const char* s = std::getenv("SOURCE_DIR")) sourceDir = s;
  loadStore(dataFile, store);
  std::printf("Loaded %zu plants and %zu history records from %s\n", store.plants.size(),
              store.history.newestFirst().size(), dataFile.c_str());

  httplib::Server app;
  app.set_default_headers({{"Access-Control-Allow-Origin", "*"},
                           {"Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"},
                           {"Access-Control-Allow-Headers", "Content-Type"}});
  app.Options(".*", [](const httplib::Request&, httplib::Response& res) { res.status = 204; });

  auto send = [](httplib::Response& res, const json& j, int code = 200) {
    res.status = code;
    res.set_content(j.dump(), "application/json");
  };
  auto fail = [&](httplib::Response& res, const std::string& msg, int code) { send(res, {{"error", msg}}, code); };

  app.Get("/health", [&](const httplib::Request&, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    send(res, {{"ok", true}, {"language", "C++" + std::to_string(__cplusplus / 100 % 100)},
               {"plants", store.plants.size()}, {"serverTime", nowEpoch()}});
  });

  // ----- Plants (vector) -----
  app.Get("/plants", [&](const httplib::Request&, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    long long now = nowEpoch();
    send(res, {{"plants", plantsJson(store.plants, now)}, {"history", [] {
      json a = json::array();
      for (const auto& r : store.history.newestFirst()) a.push_back(recordJson(r));
      return a;
    }()}, {"serverTime", now}});
  });

  app.Post("/plants", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    Plant p;
    if (std::string e = parsePlant(req.body, p, ""); !e.empty()) return fail(res, e, 400);
    p.id = newId();
    Plant& added = addPlant(p);
    saveStore(dataFile, store);
    send(res, plantJson(added, nowEpoch()), 201);
  });

  app.Put(R"(/plants/([^/]+))", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    std::string id = req.matches[1];
    Plant* existing = findPlant(id);
    if (!existing) return fail(res, "Plant not found.", 404);
    Plant p;
    if (std::string e = parsePlant(req.body, p, id); !e.empty()) return fail(res, e, 400);
    p.id = id;  // editing a plant restarts its timer from the new deadline
    *existing = p;
    saveStore(dataFile, store);
    send(res, plantJson(*existing, nowEpoch()));
  });

  app.Delete(R"(/plants/([^/]+))", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    if (!removePlant(req.matches[1])) return fail(res, "Plant not found.", 404);
    saveStore(dataFile, store);  // history is kept on purpose
    send(res, {{"ok", true}});
  });

  // ----- Search & sort -----
  app.Get("/plants/search", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    std::string q = req.get_param_value("q");
    SearchResult r = linearSearch(store.plants, q);
    send(res, {{"input", q}, {"comparisons", r.comparisons}, {"total", store.plants.size()},
               {"results", plantsJson(r.matches, nowEpoch())}});
  });

  app.Get("/plants/sort", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    std::string by = req.has_param("by") ? req.get_param_value("by") : "next";
    if (by != "next" && by != "name" && by != "frequency") return fail(res, "by must be next, name or frequency.", 400);
    send(res, {{"by", by}, {"results", plantsJson(sortPlants(store.plants, by), nowEpoch())}});
  });

  // ----- Timer -----
  app.Get("/timer", [&](const httplib::Request&, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    long long now = nowEpoch();
    json a = json::array();
    for (const Plant& p : store.plants) a.push_back({{"plantId", p.id}, {"name", p.name}, {"timer", timerJson(p, now)}});
    send(res, {{"timers", a}, {"serverTime", now}});
  });

  app.Post(R"(/plants/([^/]+)/timer/(start|pause|resume|reset))", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    Plant* p = findPlant(req.matches[1]);
    if (!p) return fail(res, "Plant not found.", 404);
    std::string action = req.matches[2];
    long long now = nowEpoch();
    std::string e = action == "pause" ? pauseTimer(*p, now)
                  : action == "reset" ? resetTimer(*p, now)
                                      : resumeTimer(*p, now);  // start == resume a paused timer
    if (!e.empty()) return fail(res, e, 409);
    saveStore(dataFile, store);
    send(res, {{"action", action}, {"plant", plantJson(*p, now)}});
  });

  // ----- Confirm watering -----
  app.Post(R"(/plants/([^/]+)/water)", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    std::string requestId; int code = 400;
    if (std::string e = checkRequestId(req.body, requestId, code); !e.empty()) return fail(res, e, code);
    Plant* p = findPlant(req.matches[1]);
    if (!p) return fail(res, "Plant not found.", 404);
    send(res, water(*p, requestId));
  });

  // ----- Queue -----
  app.Get("/queue", [&](const httplib::Request&, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    send(res, queueState(nowEpoch()));
  });
  app.Post("/queue/process", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    std::string requestId; int code = 400;
    if (std::string e = checkRequestId(req.body, requestId, code); !e.empty()) return fail(res, e, code);
    std::queue<Plant> q = buildWateringQueue(store.plants);
    if (q.empty()) return fail(res, "The watering queue is empty.", 409);
    json before = queueState(nowEpoch());
    std::string frontId = q.front().id;
    q.pop();  // remove the front task (FIFO)
    json result = water(*findPlant(frontId), requestId);
    send(res, {{"before", before}, {"processed", result}, {"after", queueState(nowEpoch())}});
  });

  // ----- Priority queue -----
  app.Get("/priority", [&](const httplib::Request&, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    send(res, priorityState(nowEpoch()));
  });
  app.Post("/priority/process", [&](const httplib::Request& req, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    std::string requestId; int code = 400;
    if (std::string e = checkRequestId(req.body, requestId, code); !e.empty()) return fail(res, e, code);
    long long now = nowEpoch();
    WateringPQ pq = buildPriorityQueue(store.plants, now);
    if (pq.empty()) return fail(res, "The priority queue is empty.", 409);
    json before = priorityState(now);
    std::string topId = pq.top().id;
    pq.pop();
    json result = water(*findPlant(topId), requestId);
    send(res, {{"before", before}, {"processed", result}, {"after", priorityState(nowEpoch())}});
  });

  // ----- Stack -----
  app.Get("/history", [&](const httplib::Request&, httplib::Response& res) {
    std::lock_guard<std::mutex> l(mtx);
    json a = json::array();
    for (const auto& r : store.history.newestFirst()) a.push_back(recordJson(r));
    send(res, {{"records", a}, {"top", store.history.empty() ? json(nullptr) : recordJson(store.history.top())}});
  });

  // ----- Source viewer -----
  app.Get(R"(/source/([a-z]+))", [&](const httplib::Request& req, httplib::Response& res) {
    auto it = sources.find(req.matches[1]);
    if (it == sources.end()) return fail(res, "Unknown concept.", 404);
    std::string code = extractSection(it->second.first, it->first);
    if (code.empty()) return fail(res, "Source file not found on the server.", 500);
    send(res, {{"concept", it->first}, {"file", "backend/src/" + it->second.first},
               {"functions", it->second.second}, {"code", code}});
  });

  int port = std::getenv("PORT") ? std::atoi(std::getenv("PORT")) : 8081;
  std::printf("C++ backend listening on port %d\n", port);
  app.listen("0.0.0.0", port);
}
