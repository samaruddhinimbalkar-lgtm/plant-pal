// Plant Watering Timer System — C++17 backend
// All DSA logic lives here: vector, linear search, sort, queue, priority_queue, stack.
// Data is saved to data.json so it survives restarts.
#include <algorithm>
#include <chrono>
#include <cstdlib>
#include <ctime>
#include <fstream>
#include <mutex>
#include <queue>
#include <stack>
#include <string>
#include <vector>

#include "httplib.h"
#include "json.hpp"

using json = nlohmann::json;
using namespace std;

struct Plant {
  string id, name, type, nextDate, nextTime;  // date YYYY-MM-DD, time HH:MM (24h)
  int frequency = 1;
};
struct HistoryRecord {
  string id, plantName, plantType, date, time, action = "Watered";
};

void to_json(json& j, const Plant& p) {
  j = {{"id", p.id}, {"name", p.name}, {"type", p.type}, {"frequency", p.frequency},
       {"nextDate", p.nextDate}, {"nextTime", p.nextTime}};
}
void from_json(const json& j, Plant& p) {
  p.id = j.value("id", ""); p.name = j.value("name", ""); p.type = j.value("type", "");
  p.frequency = j.value("frequency", 0); p.nextDate = j.value("nextDate", ""); p.nextTime = j.value("nextTime", "");
}
void to_json(json& j, const HistoryRecord& h) {
  j = {{"id", h.id}, {"plantName", h.plantName}, {"plantType", h.plantType},
       {"date", h.date}, {"time", h.time}, {"action", h.action}};
}
void from_json(const json& j, HistoryRecord& h) {
  h.id = j.value("id", ""); h.plantName = j.value("plantName", ""); h.plantType = j.value("plantType", "");
  h.date = j.value("date", ""); h.time = j.value("time", ""); h.action = j.value("action", "Watered");
}

// ---------- Storage ----------
vector<Plant> plants;              // A. Vector: dynamic plant storage
stack<HistoryRecord> historyStack; // F. Stack: watering history (LIFO)
mutex mtx;
string dataFile = "data.json";
long long idCounter = 0;

string newId() { return to_string(time(nullptr)) + "-" + to_string(++idCounter); }

vector<HistoryRecord> stackToVector() {  // top of stack first (newest first)
  vector<HistoryRecord> out;
  stack<HistoryRecord> copy = historyStack;
  while (!copy.empty()) { out.push_back(copy.top()); copy.pop(); }
  return out;
}

void save() {
  vector<HistoryRecord> h = stackToVector();
  reverse(h.begin(), h.end());  // oldest first on disk, so loading = pushing in order
  ofstream(dataFile) << json{{"plants", plants}, {"history", h}}.dump(2);
}

void load() {
  ifstream in(dataFile);
  if (!in) return;
  json j = json::parse(in, nullptr, false);
  if (j.is_discarded()) return;
  plants = j.value("plants", vector<Plant>{});
  for (auto& h : j.value("history", vector<HistoryRecord>{})) historyStack.push(h);  // restore stack
}

// ---------- Date helpers (real calendar dates) ----------
string addDays(const string& date, int days) {
  tm t{}; sscanf(date.c_str(), "%d-%d-%d", &t.tm_year, &t.tm_mon, &t.tm_mday);
  t.tm_year -= 1900; t.tm_mon -= 1; t.tm_hour = 12; t.tm_mday += days;
  mktime(&t);
  char buf[11]; strftime(buf, sizeof buf, "%Y-%m-%d", &t); return buf;
}
string key(const Plant& p) { return p.nextDate + " " + p.nextTime; }  // sortable date-time

string lower(string s) { transform(s.begin(), s.end(), s.begin(), ::tolower); return s; }

// B. Linear search — O(n)
vector<Plant> linearSearch(const string& q) {
  vector<Plant> out; string lq = lower(q);
  for (const auto& p : plants)
    if (lower(p.name).find(lq) != string::npos || lower(p.type).find(lq) != string::npos) out.push_back(p);
  return out;
}

// C. Sorting — std::sort, O(n log n)
void sortPlants(vector<Plant>& v, const string& by) {
  if (by == "name") sort(v.begin(), v.end(), [](auto& a, auto& b) { return lower(a.name) < lower(b.name); });
  else if (by == "frequency") sort(v.begin(), v.end(), [](auto& a, auto& b) { return a.frequency < b.frequency; });
  else sort(v.begin(), v.end(), [](auto& a, auto& b) { return key(a) < key(b); });
}

// D. Queue — FIFO, built in watering order
queue<Plant> buildQueue() {
  vector<Plant> v = plants; sortPlants(v, "next");
  queue<Plant> q; for (auto& p : v) q.push(p);  // push()
  return q;
}

// E. Priority queue — earliest date/time on top; ties broken by name
struct Urgency {
  bool operator()(const Plant& a, const Plant& b) const {
    if (key(a) != key(b)) return key(a) > key(b);
    return a.name > b.name;
  }
};
priority_queue<Plant, vector<Plant>, Urgency> buildPQ() {
  priority_queue<Plant, vector<Plant>, Urgency> pq;
  for (auto& p : plants) pq.push(p);
  return pq;
}

string validate(const Plant& p, const string& ignoreId) {
  if (p.name.empty() || p.type.empty() || p.nextDate.size() != 10 || p.nextTime.size() != 5)
    return "Please complete every field.";
  if (p.frequency <= 0) return "Watering interval must be a positive number of days.";
  for (auto& o : plants)
    if (o.id != ignoreId && lower(o.name) == lower(p.name)) return "A plant with this name already exists.";
  return "";
}

// Mark watered: next date = today + frequency, same time; push onto history stack
json water(const string& id) {
  auto it = find_if(plants.begin(), plants.end(), [&](auto& p) { return p.id == id; });
  if (it == plants.end()) return nullptr;
  time_t now = time(nullptr); tm lt = *localtime(&now);
  char d[11], t[6]; strftime(d, sizeof d, "%Y-%m-%d", &lt); strftime(t, sizeof t, "%H:%M", &lt);
  historyStack.push({newId(), it->name, it->type, d, t, "Watered"});  // push()
  it->nextDate = addDays(d, it->frequency);
  save();
  return json{{"plant", *it}, {"record", historyStack.top()}};
}

json err(const string& m) { return json{{"error", m}}; }

int main() {
  if (const char* f = getenv("DATA_FILE")) dataFile = f;
  load();
  httplib::Server app;

  app.set_default_headers({{"Access-Control-Allow-Origin", "*"},
                           {"Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS"},
                           {"Access-Control-Allow-Headers", "Content-Type"}});
  app.Options(".*", [](auto&, auto& res) { res.status = 204; });
  auto send = [](httplib::Response& res, const json& j, int code = 200) {
    res.status = code; res.set_content(j.dump(), "application/json");
  };

  app.Get("/health", [&](auto&, auto& res) { send(res, {{"ok", true}, {"language", "C++17"}}); });

  // Vector traversal + linear search + sort
  app.Get("/plants", [&](const httplib::Request& req, auto& res) {
    lock_guard<mutex> l(mtx);
    vector<Plant> v = req.has_param("q") ? linearSearch(req.get_param_value("q")) : plants;
    sortPlants(v, req.has_param("sort") ? req.get_param_value("sort") : "next");
    send(res, v);
  });
  app.Post("/plants", [&](const httplib::Request& req, auto& res) {
    lock_guard<mutex> l(mtx);
    json j = json::parse(req.body, nullptr, false);
    if (j.is_discarded()) return send(res, err("Invalid JSON"), 400);
    Plant p = j.get<Plant>(); p.id = newId();
    if (auto e = validate(p, ""); !e.empty()) return send(res, err(e), 400);
    plants.push_back(p); save();  // vector push_back
    send(res, p, 201);
  });
  app.Put(R"(/plants/([^/]+))", [&](const httplib::Request& req, auto& res) {
    lock_guard<mutex> l(mtx);
    string id = req.matches[1];
    json j = json::parse(req.body, nullptr, false);
    if (j.is_discarded()) return send(res, err("Invalid JSON"), 400);
    Plant p = j.get<Plant>(); p.id = id;
    if (auto e = validate(p, id); !e.empty()) return send(res, err(e), 400);
    for (auto& o : plants) if (o.id == id) { o = p; save(); return send(res, p); }
    send(res, err("Plant not found"), 404);
  });
  app.Delete(R"(/plants/([^/]+))", [&](const httplib::Request& req, auto& res) {
    lock_guard<mutex> l(mtx);
    string id = req.matches[1];
    auto before = plants.size();
    plants.erase(remove_if(plants.begin(), plants.end(), [&](auto& p) { return p.id == id; }), plants.end());
    if (plants.size() == before) return send(res, err("Plant not found"), 404);
    save(); send(res, {{"ok", true}});
  });
  app.Post(R"(/plants/([^/]+)/water)", [&](const httplib::Request& req, auto& res) {
    lock_guard<mutex> l(mtx);
    json r = water(req.matches[1]);
    if (r.is_null()) return send(res, err("Plant not found"), 404);
    send(res, r);
  });

  // Queue (FIFO)
  app.Get("/queue", [&](auto&, auto& res) {
    lock_guard<mutex> l(mtx);
    queue<Plant> q = buildQueue(); vector<Plant> order;
    while (!q.empty()) { order.push_back(q.front()); q.pop(); }
    send(res, {{"order", order}, {"front", order.empty() ? json(nullptr) : json(order[0])}});
  });
  app.Post("/queue/pop", [&](auto&, auto& res) {
    lock_guard<mutex> l(mtx);
    queue<Plant> q = buildQueue();
    if (q.empty()) return send(res, err("Queue is empty"), 400);
    send(res, water(q.front().id));  // front() then pop()
  });

  // Priority queue
  app.Get("/priority", [&](auto&, auto& res) {
    lock_guard<mutex> l(mtx);
    auto pq = buildPQ(); vector<Plant> order;
    while (!pq.empty()) { order.push_back(pq.top()); pq.pop(); }
    send(res, {{"order", order}, {"top", order.empty() ? json(nullptr) : json(order[0])}});
  });
  app.Post("/priority/pop", [&](auto&, auto& res) {
    lock_guard<mutex> l(mtx);
    auto pq = buildPQ();
    if (pq.empty()) return send(res, err("Priority queue is empty"), 400);
    send(res, water(pq.top().id));
  });

  // Stack (LIFO) — newest first
  app.Get("/history", [&](auto&, auto& res) {
    lock_guard<mutex> l(mtx);
    send(res, stackToVector());
  });

  int port = getenv("PORT") ? atoi(getenv("PORT")) : 8081;
  printf("C++ backend listening on port %d\n", port);
  app.listen("0.0.0.0", port);
}
