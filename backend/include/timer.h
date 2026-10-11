// timer.h — watering timer logic (all time rules live in C++).
#pragma once
#include <string>
#include "plant.h"

// Grace period after the deadline before a plant counts as "overdue".
constexpr long long DUE_GRACE_SECONDS = 60 * 60;  // 1 hour

long long toEpoch(const std::string& date, const std::string& time);
std::string epochDate(long long epoch);
std::string epochTime(long long epoch);
std::string addDays(const std::string& date, int days);
bool isValidDate(const std::string& date);
bool isValidTime(const std::string& time);

long long deadlineOf(const Plant& p);
TimerInfo timerStatus(const Plant& p, long long now);

// Timer controls. Return "" on success or an error message.
std::string pauseTimer(Plant& p, long long now);
std::string resumeTimer(Plant& p, long long now);
std::string resetTimer(Plant& p, long long now);
// Confirm watering: next deadline = today + frequency days, same time of day.
void confirmWatered(Plant& p, long long now);
