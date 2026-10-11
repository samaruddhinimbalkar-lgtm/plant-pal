// dsa.cpp — vector, linear search, sorting, queue, priority queue and stack.
#include "dsa.h"

#include <algorithm>
#include <cctype>

#include "timer.h"

static std::string lower(std::string s) {
  std::transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return std::tolower(c); });
  return s;
}

// [DSA:search]
// Linear search: check every plant one by one — O(n).
SearchResult linearSearch(const std::vector<Plant>& plants, const std::string& query) {
  SearchResult result;
  std::string q = lower(query);
  for (const Plant& p : plants) {
    result.comparisons++;
    if (lower(p.name).find(q) != std::string::npos) result.matches.push_back(p);
  }
  return result;
}
// [/DSA:search]

// [DSA:sort]
// std::sort (introsort) — O(n log n). Ties are broken by name for a stable order.
std::vector<Plant> sortPlants(std::vector<Plant> plants, const std::string& by) {
  if (by == "name") {
    std::sort(plants.begin(), plants.end(),
              [](const Plant& a, const Plant& b) { return lower(a.name) < lower(b.name); });
  } else if (by == "frequency") {
    std::sort(plants.begin(), plants.end(), [](const Plant& a, const Plant& b) {
      if (a.frequency != b.frequency) return a.frequency < b.frequency;
      return lower(a.name) < lower(b.name);
    });
  } else {  // "next": earliest watering deadline first
    std::sort(plants.begin(), plants.end(), [](const Plant& a, const Plant& b) {
      long long da = deadlineOf(a), db = deadlineOf(b);
      if (da != db) return da < db;
      return lower(a.name) < lower(b.name);
    });
  }
  return plants;
}
// [/DSA:sort]

// [DSA:queue]
// Queue (FIFO): tasks are pushed in schedule order; front() is processed first.
std::queue<Plant> buildWateringQueue(const std::vector<Plant>& plants) {
  std::queue<Plant> q;
  for (const Plant& p : sortPlants(plants, "next")) q.push(p);  // push() at the back
  return q;
}

std::vector<Plant> queueToVector(std::queue<Plant> q) {
  std::vector<Plant> out;
  while (!q.empty()) {
    out.push_back(q.front());  // read the front
    q.pop();                   // pop() removes from the front
  }
  return out;
}
// [/DSA:queue]

// [DSA:priority]
// Urgency rules (highest priority first):
//   1. Overdue/due plants (deadline passed) beat plants not yet due.
//   2. Among passed deadlines: the one overdue the LONGEST comes first.
//   3. Among future deadlines: the SOONEST deadline comes first.
//   4. Paused timers come after running ones (they are on hold).
//   5. Ties: alphabetical by name.
// Comparator returns true when a has LOWER priority than b (std::priority_queue is a max-heap).
bool Urgency::operator()(const Plant& a, const Plant& b) const {
  bool pausedA = a.timerState == "paused", pausedB = b.timerState == "paused";
  if (pausedA != pausedB) return pausedA;
  long long da = deadlineOf(a), db = deadlineOf(b);
  bool passedA = da <= now, passedB = db <= now;
  if (passedA != passedB) return !passedA;
  if (da != db) return da > db;  // earlier deadline = more urgent in both cases
  return lower(a.name) > lower(b.name);
}

WateringPQ buildPriorityQueue(const std::vector<Plant>& plants, long long now) {
  WateringPQ pq(Urgency{now});
  for (const Plant& p : plants) pq.push(p);  // O(log n) each
  return pq;
}

std::vector<Plant> priorityToVector(WateringPQ pq) {
  std::vector<Plant> out;
  while (!pq.empty()) {
    out.push_back(pq.top());  // highest priority
    pq.pop();
  }
  return out;
}

std::string priorityReason(const Plant& p, long long now) {
  if (p.timerState == "paused") return "Timer paused — placed after active plants.";
  long long diff = deadlineOf(p) - now;
  long long hours = (diff < 0 ? -diff : diff) / 3600;
  if (diff <= 0) return "Deadline passed " + std::to_string(hours) + "h ago — overdue plants come first.";
  return "Due in " + std::to_string(hours) + "h — sooner deadlines rank higher.";
}
// [/DSA:priority]

// [DSA:stack]
// Stack (LIFO): the newest watering event is always on top.
void HistoryStack::push(const HistoryRecord& r) { data_.push(r); }
bool HistoryStack::empty() const { return data_.empty(); }
const HistoryRecord& HistoryStack::top() const { return data_.top(); }

std::vector<HistoryRecord> HistoryStack::newestFirst() const {
  std::vector<HistoryRecord> out;
  std::stack<HistoryRecord> copy = data_;
  while (!copy.empty()) {
    out.push_back(copy.top());  // top() = most recent
    copy.pop();
  }
  return out;
}

std::vector<HistoryRecord> HistoryStack::oldestFirst() const {
  std::vector<HistoryRecord> out = newestFirst();
  std::reverse(out.begin(), out.end());
  return out;
}
// [/DSA:stack]
