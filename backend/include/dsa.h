// dsa.h — the data structures and algorithms used by the project.
#pragma once
#include <queue>
#include <stack>
#include <string>
#include <vector>
#include "plant.h"

// B. Linear search: result + number of comparisons made.
struct SearchResult {
  std::vector<Plant> matches;
  int comparisons = 0;
};
SearchResult linearSearch(const std::vector<Plant>& plants, const std::string& query);

// C. Sorting with std::sort. by = "next" | "name" | "frequency"
std::vector<Plant> sortPlants(std::vector<Plant> plants, const std::string& by);

// D. Queue (FIFO) of watering tasks, pushed in schedule order.
std::queue<Plant> buildWateringQueue(const std::vector<Plant>& plants);
std::vector<Plant> queueToVector(std::queue<Plant> q);

// E. Priority queue ordered by urgency (see Urgency in dsa.cpp).
struct Urgency {
  long long now;
  bool operator()(const Plant& a, const Plant& b) const;  // true = a has LOWER priority
};
using WateringPQ = std::priority_queue<Plant, std::vector<Plant>, Urgency>;
WateringPQ buildPriorityQueue(const std::vector<Plant>& plants, long long now);
std::vector<Plant> priorityToVector(WateringPQ pq);
std::string priorityReason(const Plant& p, long long now);

// F. Stack (LIFO) of watering history.
class HistoryStack {
 public:
  void push(const HistoryRecord& r);
  bool empty() const;
  const HistoryRecord& top() const;
  std::vector<HistoryRecord> newestFirst() const;  // top -> bottom
  std::vector<HistoryRecord> oldestFirst() const;  // for saving to disk
 private:
  std::stack<HistoryRecord> data_;
};
