// timer.cpp — watering timer: deadlines, remaining time, pause/resume/reset, due status.
#include "timer.h"

#include <cstdio>
#include <ctime>

long long toEpoch(const std::string& date, const std::string& time) {
  std::tm t{};
  int y = 0, mo = 0, d = 0, h = 0, mi = 0;
  std::sscanf(date.c_str(), "%d-%d-%d", &y, &mo, &d);
  std::sscanf(time.c_str(), "%d:%d", &h, &mi);
  t.tm_year = y - 1900; t.tm_mon = mo - 1; t.tm_mday = d;
  t.tm_hour = h; t.tm_min = mi; t.tm_isdst = -1;
  return static_cast<long long>(std::mktime(&t));
}

std::string epochDate(long long epoch) {
  std::time_t e = static_cast<std::time_t>(epoch);
  std::tm t = *std::localtime(&e);
  char buf[11]; std::strftime(buf, sizeof buf, "%Y-%m-%d", &t);
  return buf;
}

std::string epochTime(long long epoch) {
  std::time_t e = static_cast<std::time_t>(epoch);
  std::tm t = *std::localtime(&e);
  char buf[6]; std::strftime(buf, sizeof buf, "%H:%M", &t);
  return buf;
}

std::string addDays(const std::string& date, int days) {
  std::tm t{};
  int y = 0, mo = 0, d = 0;
  std::sscanf(date.c_str(), "%d-%d-%d", &y, &mo, &d);
  t.tm_year = y - 1900; t.tm_mon = mo - 1; t.tm_mday = d + days;
  t.tm_hour = 12; t.tm_isdst = -1;  // noon avoids daylight-saving edge cases
  std::mktime(&t);
  char buf[11]; std::strftime(buf, sizeof buf, "%Y-%m-%d", &t);
  return buf;
}

bool isValidDate(const std::string& date) {
  int y, mo, d; char extra;
  if (date.size() != 10 || std::sscanf(date.c_str(), "%4d-%2d-%2d%c", &y, &mo, &d, &extra) != 3) return false;
  if (y < 2000 || mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  return addDays(date, 0) == date;  // rejects e.g. 2026-02-31
}

bool isValidTime(const std::string& time) {
  int h, m; char extra;
  if (time.size() != 5 || std::sscanf(time.c_str(), "%2d:%2d%c", &h, &m, &extra) != 2) return false;
  return h >= 0 && h < 24 && m >= 0 && m < 60;
}

// [DSA:timer]
// Deadline = the user's next watering date + time, as epoch seconds.
long long deadlineOf(const Plant& p) { return toEpoch(p.nextDate, p.nextTime); }

// Remaining time and status. The frontend only displays this result.
TimerInfo timerStatus(const Plant& p, long long now) {
  TimerInfo info;
  info.deadline = deadlineOf(p);

  if (p.timerState == "paused") {
    info.status = "paused";
    info.remainingSeconds = p.pausedRemaining;   // frozen while paused
  } else {
    info.remainingSeconds = info.deadline - now;
    if (info.remainingSeconds > 0) info.status = "running";
    else if (-info.remainingSeconds < DUE_GRACE_SECONDS) info.status = "due";
    else info.status = "overdue";
  }

  // Calendar group used by the Watering Schedule page.
  std::string today = epochDate(now);
  if (info.status == "overdue" || p.nextDate < today) info.group = "overdue";
  else if (p.nextDate == today) info.group = "today";
  else if (p.nextDate == addDays(today, 1)) info.group = "tomorrow";
  else info.group = "upcoming";
  return info;
}

std::string pauseTimer(Plant& p, long long now) {
  if (p.timerState == "paused") return "Timer is already paused.";
  long long remaining = deadlineOf(p) - now;
  if (remaining <= 0) return "Watering is already due. Confirm watering instead of pausing.";
  p.timerState = "paused";
  p.pausedRemaining = remaining;
  return "";
}

std::string resumeTimer(Plant& p, long long now) {
  if (p.timerState != "paused") return "Timer is already running.";
  long long newDeadline = now + p.pausedRemaining;
  newDeadline = ((newDeadline + 59) / 60) * 60;  // round up to the next minute
  p.nextDate = epochDate(newDeadline);
  p.nextTime = epochTime(newDeadline);
  p.timerState = "running";
  p.pausedRemaining = 0;
  return "";
}

// Reset = restart a full watering interval from now.
std::string resetTimer(Plant& p, long long now) {
  long long newDeadline = now + static_cast<long long>(p.frequency) * 24 * 60 * 60;
  newDeadline = ((newDeadline + 59) / 60) * 60;
  p.nextDate = epochDate(newDeadline);
  p.nextTime = epochTime(newDeadline);
  p.timerState = "running";
  p.pausedRemaining = 0;
  return "";
}

// Watering confirmed by the user: next date = today + frequency, same time.
void confirmWatered(Plant& p, long long now) {
  p.nextDate = addDays(epochDate(now), p.frequency);
  p.timerState = "running";
  p.pausedRemaining = 0;
}
// [/DSA:timer]
