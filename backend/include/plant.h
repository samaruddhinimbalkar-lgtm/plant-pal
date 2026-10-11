// plant.h — core records shared by every module.
#pragma once
#include <string>

struct Plant {
  std::string id;
  std::string name;
  std::string type;
  int frequency = 1;          // watering interval in days
  std::string nextDate;       // YYYY-MM-DD (local date)
  std::string nextTime;       // HH:MM (24-hour, local time)
  std::string timerState = "running";  // "running" or "paused"
  long long pausedRemaining = 0;       // seconds left when paused
};

struct HistoryRecord {
  std::string id;
  std::string plantId;
  std::string plantName;
  std::string plantType;
  std::string date;   // YYYY-MM-DD
  std::string time;   // HH:MM
  std::string action = "Watered";
  std::string nextDate;  // the new deadline calculated by C++
  std::string nextTime;
};

// Timer status computed by C++ (see timer.cpp).
struct TimerInfo {
  std::string status;    // "running" | "paused" | "due" | "overdue"
  std::string group;     // "overdue" | "today" | "tomorrow" | "upcoming"
  long long remainingSeconds = 0;  // negative = time since deadline
  long long deadline = 0;          // epoch seconds
};
