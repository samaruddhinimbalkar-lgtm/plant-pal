/*
 * ===========================================================================
 *  Plant Pal — Plant Watering Timer System (C++17 console version)
 *  Second-year CSE — Data Structures & Algorithms mini project
 * ===========================================================================
 *
 *  DSA concepts used (search this file for "DSA:"):
 *    1. Vector          -> std::vector<Plant> stores every plant
 *    2. Linear Search   -> searchByName()           O(n)
 *    3. Sorting         -> sortByName(), sortByNextWatering() using std::sort  O(n log n)
 *    4. Queue (FIFO)    -> std::queue<WateringTask> watering tasks
 *    5. Priority Queue  -> std::priority_queue + custom comparator (soonest first)
 *    6. Stack (LIFO)    -> std::stack<HistoryEntry> watering history
 *    7. Timer logic     -> deadline + remaining time using <ctime>
 *
 *  Compile:  g++ -std=c++17 -Wall -o plant_pal plant_pal.cpp
 *  Run:      ./plant_pal          (Windows: plant_pal.exe)
 *
 *  This program is separate from the website. It keeps its data in memory
 *  while it runs (no files, no database), so it is easy to explain in a viva.
 * ===========================================================================
 */

#include <algorithm>   // std::sort, std::transform
#include <cctype>      // std::tolower
#include <ctime>       // std::time, std::mktime, std::localtime
#include <iomanip>     // std::setw
#include <iostream>
#include <limits>
#include <queue>       // std::queue, std::priority_queue
#include <sstream>
#include <stack>       // std::stack
#include <string>
#include <vector>      // std::vector

using namespace std;

// ---------------------------------------------------------------------------
//  Data records
// ---------------------------------------------------------------------------
struct Plant {
    int id;
    string name;
    string type;
    int intervalDays;   // water every N days
    time_t nextWater;   // next watering deadline (seconds since 1970)
};

struct WateringTask {   // one entry in the FIFO queue
    int plantId;
    string plantName;
    time_t due;
};

struct HistoryEntry {   // one entry in the history stack
    string plantName;
    time_t wateredAt;
    time_t nextDeadline;
};

// ---------------------------------------------------------------------------
//  Global data structures
// ---------------------------------------------------------------------------
vector<Plant> plants;                 // DSA: VECTOR — dynamic array of plants
queue<WateringTask> taskQueue;        // DSA: QUEUE  — FIFO watering tasks
stack<HistoryEntry> history;          // DSA: STACK  — LIFO watering history
int nextId = 1;

// ---------------------------------------------------------------------------
//  Small helpers: input + date/time formatting
// ---------------------------------------------------------------------------
string toLower(string s) {
    transform(s.begin(), s.end(), s.begin(), [](unsigned char c) { return tolower(c); });
    return s;
}

string readLine(const string& prompt) {
    string s;
    while (true) {
        cout << prompt;
        if (!getline(cin, s)) exit(0);             // end of input
        size_t a = s.find_first_not_of(" \t"), b = s.find_last_not_of(" \t");
        s = (a == string::npos) ? "" : s.substr(a, b - a + 1);
        if (!s.empty()) return s;
        cout << "  Value cannot be empty.\n";
    }
}

int readInt(const string& prompt, int lo, int hi) {
    while (true) {
        string s = readLine(prompt);
        stringstream ss(s);
        int v; char extra;
        if (ss >> v && !(ss >> extra) && v >= lo && v <= hi) return v;
        cout << "  Please enter a whole number from " << lo << " to " << hi << ".\n";
    }
}

// Reads "YYYY-MM-DD HH:MM" (24-hour) and converts it to time_t.
time_t readDateTime(const string& prompt) {
    while (true) {
        string s = readLine(prompt);
        tm t{};
        int y, mo, d, h, mi; char c1, c2, c3;
        stringstream ss(s);
        if (ss >> y >> c1 >> mo >> c2 >> d >> h >> c3 >> mi && c1 == '-' && c2 == '-' && c3 == ':' &&
            mo >= 1 && mo <= 12 && d >= 1 && d <= 31 && h >= 0 && h < 24 && mi >= 0 && mi < 60) {
            t.tm_year = y - 1900; t.tm_mon = mo - 1; t.tm_mday = d;
            t.tm_hour = h; t.tm_min = mi; t.tm_isdst = -1;
            time_t result = mktime(&t);
            if (t.tm_mday == d) return result;     // rejects dates like 2026-02-31
        }
        cout << "  Use the format YYYY-MM-DD HH:MM, e.g. 2026-10-15 18:30\n";
    }
}

string formatTime(time_t t) {                    // e.g. "15 Oct 2026, 06:30 PM"
    char buf[40];
    strftime(buf, sizeof buf, "%d %b %Y, %I:%M %p", localtime(&t));
    return buf;
}

// ===========================================================================
//  DSA: TIMER LOGIC
//  - Remaining time = deadline - current time (in seconds).
//  - Next deadline after watering = now + intervalDays * 24 hours.
// ===========================================================================
string remainingTime(time_t deadline) {
    long long diff = (long long)difftime(deadline, time(nullptr));
    if (diff <= 0) return "DUE NOW (overdue by " + to_string(-diff / 3600) + "h " + to_string((-diff % 3600) / 60) + "m)";
    long long days = diff / 86400, hours = (diff % 86400) / 3600, mins = (diff % 3600) / 60;
    return to_string(days) + "d " + to_string(hours) + "h " + to_string(mins) + "m left";
}

time_t nextDeadline(int intervalDays) {
    return time(nullptr) + (time_t)intervalDays * 24 * 60 * 60;
}

void printPlant(const Plant& p) {
    cout << "  [" << p.id << "] " << left << setw(14) << p.name << setw(14) << p.type
         << "every " << p.intervalDays << " day(s) | next: " << formatTime(p.nextWater)
         << " | " << remainingTime(p.nextWater) << "\n";
}

// ===========================================================================
//  DSA: VECTOR operations — add, display, edit, delete
// ===========================================================================
// Add: push_back() puts the plant at the end — amortised O(1).
void addPlant() {
    Plant p;
    p.id = nextId++;
    p.name = readLine("Plant name: ");
    p.type = readLine("Plant type: ");
    p.intervalDays = readInt("Watering interval (days, 1-365): ", 1, 365);
    p.nextWater = readDateTime("Next watering (YYYY-MM-DD HH:MM): ");
    plants.push_back(p);
    cout << "  Added \"" << p.name << "\". Vector size is now " << plants.size() << ".\n";
}

// Display: traverse the vector from index 0 to size-1 — O(n).
void displayPlants() {
    if (plants.empty()) { cout << "  No plants yet.\n"; return; }
    for (const Plant& p : plants) printPlant(p);
}

// Find the index of a plant by id (helper used by edit/delete/water).
int indexOfId(int id) {
    for (size_t i = 0; i < plants.size(); ++i)
        if (plants[i].id == id) return (int)i;
    return -1;
}

void editPlant() {
    if (plants.empty()) { cout << "  No plants to edit.\n"; return; }
    displayPlants();
    int idx = indexOfId(readInt("Enter plant ID to edit: ", 1, 1000000));
    if (idx == -1) { cout << "  No plant with that ID.\n"; return; }
    Plant& p = plants[idx];                       // direct access by index — O(1)
    p.name = readLine("New name: ");
    p.type = readLine("New type: ");
    p.intervalDays = readInt("New interval (days): ", 1, 365);
    p.nextWater = readDateTime("New next watering (YYYY-MM-DD HH:MM): ");
    cout << "  Plant updated.\n";
}

// Delete: erase() shifts later elements left — O(n).
void deletePlant() {
    if (plants.empty()) { cout << "  No plants to delete.\n"; return; }
    displayPlants();
    int idx = indexOfId(readInt("Enter plant ID to delete: ", 1, 1000000));
    if (idx == -1) { cout << "  No plant with that ID.\n"; return; }
    cout << "  Deleted \"" << plants[idx].name << "\".\n";
    plants.erase(plants.begin() + idx);
}

// ===========================================================================
//  DSA: LINEAR SEARCH — check every element one by one.
//  Best case O(1), worst case O(n). Works on unsorted data.
// ===========================================================================
void searchByName() {
    if (plants.empty()) { cout << "  No plants to search.\n"; return; }
    string key = toLower(readLine("Enter plant name to search: "));
    int comparisons = 0;
    bool found = false;
    for (const Plant& p : plants) {
        comparisons++;
        if (toLower(p.name).find(key) != string::npos) { printPlant(p); found = true; }
    }
    if (!found) cout << "  No plant matches \"" << key << "\".\n";
    cout << "  Linear search made " << comparisons << " comparison(s) on " << plants.size() << " plant(s).\n";
}

// ===========================================================================
//  DSA: SORTING — std::sort (introsort) with a comparison function.
//  Time complexity O(n log n).
// ===========================================================================
bool compareByName(const Plant& a, const Plant& b) { return toLower(a.name) < toLower(b.name); }
bool compareByNextWatering(const Plant& a, const Plant& b) { return a.nextWater < b.nextWater; }

void sortPlants() {
    if (plants.empty()) { cout << "  No plants to sort.\n"; return; }
    cout << "  1. Sort by name (A-Z)\n  2. Sort by next watering time (earliest first)\n";
    int c = readInt("Choice: ", 1, 2);
    if (c == 1) sort(plants.begin(), plants.end(), compareByName);
    else        sort(plants.begin(), plants.end(), compareByNextWatering);
    cout << "  Sorted list:\n";
    displayPlants();
}

// ===========================================================================
//  DSA: STACK — push a history entry when a plant is watered.
//  Top of the stack = latest event (LIFO). push/top/pop are O(1).
// ===========================================================================
void waterPlantAt(int idx) {
    Plant& p = plants[idx];
    HistoryEntry e;
    e.plantName = p.name;
    e.wateredAt = time(nullptr);
    p.nextWater = nextDeadline(p.intervalDays);    // TIMER: schedule next deadline
    e.nextDeadline = p.nextWater;
    history.push(e);                               // STACK push()
    cout << "  \"" << p.name << "\" watered. Next watering: " << formatTime(p.nextWater) << "\n";
}

void markWatered() {
    if (plants.empty()) { cout << "  No plants yet.\n"; return; }
    displayPlants();
    int idx = indexOfId(readInt("Enter plant ID you watered: ", 1, 1000000));
    if (idx == -1) { cout << "  No plant with that ID.\n"; return; }
    waterPlantAt(idx);
}

void showHistory() {
    if (history.empty()) { cout << "  History is empty.\n"; return; }
    stack<HistoryEntry> copy = history;            // copy so the real stack is not destroyed
    int n = 1;
    cout << "  Latest first (top of stack):\n";
    while (!copy.empty()) {
        const HistoryEntry& e = copy.top();        // STACK top()
        cout << "  " << n++ << ". " << e.plantName << " watered at " << formatTime(e.wateredAt)
             << " -> next " << formatTime(e.nextDeadline) << "\n";
        copy.pop();                                // STACK pop()
    }
}

// ===========================================================================
//  DSA: QUEUE (FIFO) — First In, First Out.
//  Tasks are push()ed at the back; front() is served first; pop() removes it.
// ===========================================================================
void buildQueue() {
    while (!taskQueue.empty()) taskQueue.pop();    // clear old tasks
    vector<Plant> ordered = plants;
    sort(ordered.begin(), ordered.end(), compareByNextWatering);  // schedule order
    for (const Plant& p : ordered) taskQueue.push({p.id, p.name, p.nextWater});  // QUEUE push()
    cout << "  Queue built with " << taskQueue.size() << " task(s).\n";
}

void showQueue() {
    if (taskQueue.empty()) { cout << "  Queue is empty. Build it first (option 9).\n"; return; }
    queue<WateringTask> copy = taskQueue;
    int pos = 1;
    while (!copy.empty()) {
        cout << "  " << pos++ << ". " << copy.front().plantName << " — " << formatTime(copy.front().due)
             << (pos == 2 ? "   <- FRONT" : "") << "\n";
        copy.pop();
    }
}

void processQueue() {
    if (taskQueue.empty()) { cout << "  Queue is empty — nothing to process.\n"; return; }
    WateringTask t = taskQueue.front();            // QUEUE front()
    taskQueue.pop();                               // QUEUE pop()
    cout << "  Processing front task: " << t.plantName << "\n";
    int idx = indexOfId(t.plantId);
    if (idx == -1) cout << "  (Plant was deleted — task skipped.)\n";
    else waterPlantAt(idx);
    cout << "  Tasks left in queue: " << taskQueue.size() << "\n";
}

// ===========================================================================
//  DSA: PRIORITY QUEUE — the most urgent plant is always on top.
//  std::priority_queue is a MAX-heap, so the comparator returns true when
//  'a' should come AFTER 'b'. Later deadline = lower priority.
//  Ties (same deadline) are broken alphabetically by name.
//  push/pop O(log n), top O(1).
// ===========================================================================
struct SoonestFirst {
    bool operator()(const Plant& a, const Plant& b) const {
        if (a.nextWater != b.nextWater) return a.nextWater > b.nextWater;
        return toLower(a.name) > toLower(b.name);
    }
};

void showPriorityQueue() {
    if (plants.empty()) { cout << "  No plants yet.\n"; return; }
    priority_queue<Plant, vector<Plant>, SoonestFirst> pq;
    for (const Plant& p : plants) pq.push(p);      // PQ push()
    cout << "  Most urgent plant (top): " << pq.top().name << " — " << remainingTime(pq.top().nextWater) << "\n";
    cout << "  Full priority order:\n";
    int rank = 1;
    while (!pq.empty()) {
        cout << "  " << rank++ << ". " << pq.top().name << " — " << formatTime(pq.top().nextWater) << "\n";
        pq.pop();                                  // PQ pop()
    }
}

// ===========================================================================
//  Menu
// ===========================================================================
int main() {
    cout << "=========================================\n"
         << "   Plant Pal — Watering Timer (C++17)\n"
         << "=========================================\n";
    while (true) {
        cout << "\n--- MENU ---\n"
             << " 1. Add plant              (vector push_back)\n"
             << " 2. Display plants + timer (vector traversal)\n"
             << " 3. Search plant by name   (linear search)\n"
             << " 4. Sort plants            (std::sort)\n"
             << " 5. Edit plant\n"
             << " 6. Delete plant           (vector erase)\n"
             << " 7. Mark plant as watered  (timer + stack push)\n"
             << " 8. Show watering history  (stack, latest first)\n"
             << " 9. Build watering queue   (queue push)\n"
             << "10. Show queue             (FIFO order)\n"
             << "11. Process next task      (queue front + pop)\n"
             << "12. Most urgent plant      (priority queue)\n"
             << " 0. Exit\n";
        int choice = readInt("Enter choice: ", 0, 12);
        switch (choice) {
            case 1: addPlant(); break;
            case 2: displayPlants(); break;
            case 3: searchByName(); break;
            case 4: sortPlants(); break;
            case 5: editPlant(); break;
            case 6: deletePlant(); break;
            case 7: markWatered(); break;
            case 8: showHistory(); break;
            case 9: buildQueue(); break;
            case 10: showQueue(); break;
            case 11: processQueue(); break;
            case 12: showPriorityQueue(); break;
            case 0: cout << "Goodbye! Keep your plants happy.\n"; return 0;
        }
    }
}
