// test_dsa.cpp — unit tests for timer and DSA logic. Run: ./build/tests
#include <cassert>
#include <cstdio>
#include <string>
#include <vector>

#include "dsa.h"
#include "timer.h"

static int passed = 0;
#define CHECK(cond) do { assert(cond); ++passed; } while (0)

static Plant make(const std::string& id, const std::string& name, int freq, const std::string& date, const std::string& time) {
  Plant p; p.id = id; p.name = name; p.type = "Test"; p.frequency = freq; p.nextDate = date; p.nextTime = time;
  return p;
}

int main() {
  long long now = toEpoch("2026-10-10", "12:00");
  std::vector<Plant> v = {
      make("1", "Rose", 3, "2026-10-12", "09:00"),     // future
      make("2", "Basil", 1, "2026-10-08", "08:00"),    // overdue 2 days
      make("3", "Aloe", 14, "2026-10-10", "11:30"),    // due 30 min ago
      make("4", "Cactus", 7, "2026-10-11", "09:00"),   // tomorrow
  };

  // Timer
  CHECK(timerStatus(v[0], now).status == "running");
  CHECK(timerStatus(v[0], now).remainingSeconds == 45 * 3600);
  CHECK(timerStatus(v[2], now).status == "due");
  CHECK(timerStatus(v[1], now).status == "overdue");
  CHECK(timerStatus(v[3], now).group == "tomorrow");
  Plant t = v[0];
  CHECK(pauseTimer(t, now).empty());
  CHECK(timerStatus(t, now + 3600).remainingSeconds == 45 * 3600);  // frozen while paused
  CHECK(!pauseTimer(t, now).empty());
  CHECK(resumeTimer(t, now + 3600).empty());
  CHECK(t.nextDate == "2026-10-12" && t.nextTime == "10:00");       // deadline shifted by pause
  CHECK(resetTimer(t, now).empty() && t.nextDate == "2026-10-13" && t.nextTime == "12:00");
  CHECK(!pauseTimer(v[2], now).empty());  // cannot pause a due plant
  Plant w = v[1]; confirmWatered(w, now);
  CHECK(w.nextDate == "2026-10-11" && w.nextTime == "08:00");
  CHECK(isValidDate("2026-02-28") && !isValidDate("2026-02-31") && !isValidTime("25:00"));

  // Search
  SearchResult s = linearSearch(v, "ro");
  CHECK(s.matches.size() == 1 && s.matches[0].name == "Rose" && s.comparisons == 4);

  // Sort
  auto byName = sortPlants(v, "name");
  CHECK(byName[0].name == "Aloe" && byName[3].name == "Rose");
  auto byNext = sortPlants(v, "next");
  CHECK(byNext[0].name == "Basil" && byNext[3].name == "Rose");
  auto byFreq = sortPlants(v, "frequency");
  CHECK(byFreq[0].frequency == 1 && byFreq[3].frequency == 14);

  // Queue (FIFO)
  auto q = buildWateringQueue(v);
  CHECK(q.front().name == "Basil");
  q.pop();
  CHECK(q.front().name == "Aloe" && q.size() == 3);

  // Priority queue: overdue first, paused last
  v[0].timerState = "paused";
  auto order = priorityToVector(buildPriorityQueue(v, now));
  CHECK(order[0].name == "Basil" && order[1].name == "Aloe" && order[2].name == "Cactus" && order[3].name == "Rose");

  // Stack (LIFO)
  HistoryStack h;
  HistoryRecord a; a.id = "a"; HistoryRecord b; b.id = "b";
  h.push(a); h.push(b);
  CHECK(h.top().id == "b" && h.newestFirst()[0].id == "b" && h.oldestFirst()[0].id == "a");

  std::printf("All %d checks passed\n", passed);
  return 0;
}
