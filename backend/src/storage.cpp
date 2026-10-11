// storage.cpp — saves everything to a JSON file and rebuilds the stack on startup.
#include "storage.h"

#include <cstdio>
#include <fstream>

#include "json.hpp"

using json = nlohmann::json;

static json plantToJson(const Plant& p) {
  return {{"id", p.id}, {"name", p.name}, {"type", p.type}, {"frequency", p.frequency},
          {"nextDate", p.nextDate}, {"nextTime", p.nextTime},
          {"timerState", p.timerState}, {"pausedRemaining", p.pausedRemaining}};
}

static json recordToJson(const HistoryRecord& h) {
  return {{"id", h.id}, {"plantId", h.plantId}, {"plantName", h.plantName}, {"plantType", h.plantType},
          {"date", h.date}, {"time", h.time}, {"action", h.action},
          {"nextDate", h.nextDate}, {"nextTime", h.nextTime}};
}

bool loadStore(const std::string& file, Store& store) {
  std::ifstream in(file);
  if (!in) return false;
  json j = json::parse(in, nullptr, false);
  if (j.is_discarded()) return false;
  for (const auto& x : j.value("plants", json::array())) {
    Plant p;
    p.id = x.value("id", ""); p.name = x.value("name", ""); p.type = x.value("type", "");
    p.frequency = x.value("frequency", 1); p.nextDate = x.value("nextDate", ""); p.nextTime = x.value("nextTime", "");
    p.timerState = x.value("timerState", "running"); p.pausedRemaining = x.value("pausedRemaining", 0LL);
    store.plants.push_back(p);
  }
  // Saved oldest-first, so pushing in order rebuilds the same stack.
  for (const auto& x : j.value("history", json::array())) {
    HistoryRecord h;
    h.id = x.value("id", ""); h.plantId = x.value("plantId", ""); h.plantName = x.value("plantName", "");
    h.plantType = x.value("plantType", ""); h.date = x.value("date", ""); h.time = x.value("time", "");
    h.action = x.value("action", "Watered"); h.nextDate = x.value("nextDate", ""); h.nextTime = x.value("nextTime", "");
    store.history.push(h);
  }
  for (const auto& r : j.value("processedRequests", json::array())) store.processedRequests.insert(r.get<std::string>());
  return true;
}

void saveStore(const std::string& file, const Store& store) {
  json plants = json::array(), history = json::array();
  for (const Plant& p : store.plants) plants.push_back(plantToJson(p));
  for (const HistoryRecord& h : store.history.oldestFirst()) history.push_back(recordToJson(h));
  json j = {{"plants", plants}, {"history", history}, {"processedRequests", store.processedRequests}};
  std::string tmp = file + ".tmp";
  { std::ofstream(tmp) << j.dump(2); }
  std::rename(tmp.c_str(), file.c_str());  // atomic replace so a crash never corrupts data
}
