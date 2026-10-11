// storage.h — persistent JSON storage for plants, timer state and history.
#pragma once
#include <set>
#include <string>
#include <vector>
#include "dsa.h"
#include "plant.h"

struct Store {
  std::vector<Plant> plants;              // A. Vector: dynamic plant storage
  HistoryStack history;                   // F. Stack: watering history
  std::set<std::string> processedRequests;  // prevents duplicate confirmations
};

bool loadStore(const std::string& file, Store& store);
void saveStore(const std::string& file, const Store& store);
