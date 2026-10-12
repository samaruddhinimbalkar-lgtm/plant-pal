// PlantPal_Combined_DSA.cpp
// Plant Pal: Combined beginner-friendly C++17 DSA demonstration
//
// Concepts demonstrated:
// 1. vector       - stores plants
// 2. linear search - finds plants by name
// 3. std::sort    - sorts plants by name or watering interval
// 4. queue        - FIFO watering schedule
// 5. priority_queue - most urgent watering task first
// 6. stack        - watering history (latest event first)
// 7. delete plant - removes a plant from vector
// 8. timer        - calculates next watering deadline and remaining time
//
// Compile: g++ -std=c++17 PlantPal_Combined_DSA.cpp -o PlantPal
// Run:     ./PlantPal
// Windows: PlantPal.exe

#include <algorithm>
#include <ctime>
#include <iomanip>
#include <iostream>
#include <limits>
#include <queue>
#include <stack>
#include <string>
#include <vector>

using namespace std;

struct Plant {
    int id;
    string name;
    string type;
    int intervalHours;
    time_t nextWatering;
};

struct WateringEvent {
    string plantName;
    time_t wateredAt;
};

struct UrgentFirst {
    bool operator()(const Plant& a, const Plant& b) const {
        // priority_queue puts the plant with the earliest deadline at the top.
        return a.nextWatering > b.nextWatering;
    }
};

string formatTime(time_t value) {
    tm* local = localtime(&value);
    if (local == nullptr) return "Unknown time";
    char buffer[80];
    strftime(buffer, sizeof(buffer), "%Y-%m-%d %H:%M:%S", local);
    return buffer;
}

void clearInput() {
    cin.ignore(numeric_limits<streamsize>::max(), '\n');
}

int findPlantIndex(const vector<Plant>& plants, const string& name) {
    // Linear search: check each plant one by one.
    for (int i = 0; i < static_cast<int>(plants.size()); ++i) {
        if (plants[i].name == name) return i;
    }
    return -1;
}

void displayPlants(const vector<Plant>& plants) {
    if (plants.empty()) {
        cout << "\nNo plants added yet.\n";
        return;
    }

    cout << "\n--- Plant List (vector) ---\n";
    for (const Plant& p : plants) {
        cout << "ID: " << p.id
             << " | Name: " << p.name
             << " | Type: " << p.type
             << " | Water every: " << p.intervalHours << " hour(s)"
             << " | Next watering: " << formatTime(p.nextWatering) << '\n';
    }
}

void addPlant(vector<Plant>& plants, int& nextId) {
    Plant p{};
    p.id = nextId;

    cout << "Plant name: ";
    cin >> ws;
    getline(cin, p.name);

    cout << "Plant type: ";
    getline(cin, p.type);

    cout << "Watering interval in hours (must be > 0): ";
    if (!(cin >> p.intervalHours)) {
        cin.clear();
        clearInput();
        cout << "Invalid interval. Plant not added.\n";
        return;
    }
    clearInput();

    if (p.name.empty() || p.intervalHours <= 0) {
        cout << "Name cannot be empty and interval must be positive.\n";
        return;
    }

    p.nextWatering = time(nullptr) + static_cast<time_t>(p.intervalHours) * 3600;
    plants.push_back(p);
    ++nextId;
    cout << "Plant added successfully. Next watering: "
         << formatTime(p.nextWatering) << '\n';
}

void searchPlant(const vector<Plant>& plants) {
    string name;
    cout << "Enter exact plant name to search: ";
    cin >> ws;
    getline(cin, name);

    int index = findPlantIndex(plants, name);
    if (index == -1) {
        cout << "Plant not found.\n";
    } else {
        const Plant& p = plants[index];
        cout << "Plant found: ID " << p.id << ", " << p.name
             << ", type " << p.type << ", interval "
             << p.intervalHours << " hour(s), next watering "
             << formatTime(p.nextWatering) << '\n';
    }
    cout << "Linear search time complexity: O(n).\n";
}

void sortPlants(vector<Plant>& plants) {
    if (plants.empty()) {
        cout << "No plants to sort.\n";
        return;
    }

    int choice;
    cout << "Sort by: 1. Name (A-Z)  2. Earliest watering deadline\nChoice: ";
    if (!(cin >> choice)) {
        cin.clear();
        clearInput();
        cout << "Invalid choice.\n";
        return;
    }
    clearInput();

    if (choice == 1) {
        sort(plants.begin(), plants.end(),
             [](const Plant& a, const Plant& b) { return a.name < b.name; });
    } else if (choice == 2) {
        sort(plants.begin(), plants.end(),
             [](const Plant& a, const Plant& b) { return a.nextWatering < b.nextWatering; });
    } else {
        cout << "Invalid choice.\n";
        return;
    }

    cout << "Plants sorted using std::sort.\n";
    displayPlants(plants);
}

void editPlant(vector<Plant>& plants) {
    int id;
    cout << "Enter plant ID to edit: ";
    if (!(cin >> id)) {
        cin.clear();
        clearInput();
        cout << "Invalid ID.\n";
        return;
    }
    clearInput();

    for (Plant& p : plants) {
        if (p.id == id) {
            cout << "New plant name: ";
            cin >> ws;
            getline(cin, p.name);
            cout << "New plant type: ";
            getline(cin, p.type);
            cout << "New watering interval in hours: ";
            if (!(cin >> p.intervalHours) || p.intervalHours <= 0) {
                cin.clear();
                clearInput();
                cout << "Invalid interval; plant was not updated correctly. Please edit it again.\n";
                return;
            }
            clearInput();
            // Editing the interval resets the deadline from the current time.
            p.nextWatering = time(nullptr) + static_cast<time_t>(p.intervalHours) * 3600;
            cout << "Plant updated. New deadline: " << formatTime(p.nextWatering) << '\n';
            return;
        }
    }
    cout << "Plant ID not found.\n";
}

void deletePlant(vector<Plant>& plants) {
    int id;
    cout << "Enter plant ID to delete: ";
    if (!(cin >> id)) {
        cin.clear();
        clearInput();
        cout << "Invalid ID.\n";
        return;
    }
    clearInput();

    for (auto it = plants.begin(); it != plants.end(); ++it) {
        if (it->id == id) {
            cout << "Deleted plant: " << it->name << '\n';
            plants.erase(it);
            return;
        }
    }
    cout << "Plant ID not found.\n";
}

void showWateringQueue(const vector<Plant>& plants) {
    queue<Plant> wateringQueue;
    // Queue tasks in the current vector order (FIFO).
    for (const Plant& p : plants) wateringQueue.push(p);

    cout << "\n--- Watering Queue (FIFO) ---\n";
    if (wateringQueue.empty()) {
        cout << "No watering tasks.\n";
        return;
    }
    while (!wateringQueue.empty()) {
        Plant p = wateringQueue.front();
        wateringQueue.pop();
        cout << p.name << " | next watering: " << formatTime(p.nextWatering) << '\n';
    }
    cout << "Queue follows FIFO: first inserted, first removed.\n";
}

void showPriorityQueue(const vector<Plant>& plants) {
    priority_queue<Plant, vector<Plant>, UrgentFirst> urgent;
    for (const Plant& p : plants) urgent.push(p);

    cout << "\n--- Priority Queue (earliest deadline first) ---\n";
    if (urgent.empty()) {
        cout << "No watering tasks.\n";
        return;
    }
    while (!urgent.empty()) {
        Plant p = urgent.top();
        urgent.pop();
        cout << p.name << " | deadline: " << formatTime(p.nextWatering) << '\n';
    }
    cout << "The plant with the earliest next-watering time is shown first.\n";
}

void markWatered(vector<Plant>& plants, stack<WateringEvent>& history) {
    string name;
    cout << "Enter plant name marked as watered: ";
    cin >> ws;
    getline(cin, name);

    int index = findPlantIndex(plants, name);
    if (index == -1) {
        cout << "Plant not found. No changes made.\n";
        return;
    }

    time_t now = time(nullptr);
    history.push({plants[index].name, now});
    plants[index].nextWatering =
        now + static_cast<time_t>(plants[index].intervalHours) * 3600;

    cout << plants[index].name << " marked as watered at " << formatTime(now) << ".\n";
    cout << "Next watering deadline: " << formatTime(plants[index].nextWatering) << '\n';
}

void showHistory(const stack<WateringEvent>& history) {
    if (history.empty()) {
        cout << "No watering history recorded yet.\n";
        return;
    }

    stack<WateringEvent> copy = history;
    cout << "\n--- Watering History (latest first; stack/LIFO) ---\n";
    while (!copy.empty()) {
        WateringEvent event = copy.top();
        copy.pop();
        cout << event.plantName << " | watered at "
             << formatTime(event.wateredAt) << '\n';
    }
}

void showTimer(const vector<Plant>& plants) {
    string name;
    cout << "Enter plant name to check timer: ";
    cin >> ws;
    getline(cin, name);

    int index = findPlantIndex(plants, name);
    if (index == -1) {
        cout << "Plant not found.\n";
        return;
    }

    const Plant& p = plants[index];
    time_t now = time(nullptr);
    long long secondsLeft = static_cast<long long>(p.nextWatering) -
                            static_cast<long long>(now);

    cout << "\nPlant: " << p.name << '\n';
    cout << "Next watering deadline: " << formatTime(p.nextWatering) << '\n';

    if (secondsLeft <= 0) {
        cout << "Status: DUE NOW / OVERDUE\n";
    } else {
        long long hours = secondsLeft / 3600;
        long long minutes = (secondsLeft % 3600) / 60;
        long long seconds = secondsLeft % 60;
        cout << "Status: UPCOMING\n";
        cout << "Time remaining: " << hours << " hour(s), "
             << minutes << " minute(s), " << seconds << " second(s).\n";
    }
    cout << "This menu calculates remaining time when selected; it is not a background live countdown.\n";
}

int main() {
    vector<Plant> plants;
    stack<WateringEvent> history;
    int nextId = 1;
    int choice;

    do {
        cout << "\n========== PLANT PAL: C++ DSA ==========\n"
             << "1. Add plant (vector)\n"
             << "2. Display all plants\n"
             << "3. Search plant (linear search)\n"
             << "4. Sort plants (std::sort)\n"
             << "5. Edit plant\n"
             << "6. Delete plant\n"
             << "7. Show watering queue (FIFO)\n"
             << "8. Show priority queue (most urgent first)\n"
             << "9. Mark plant as watered (updates timer + stack)\n"
             << "10. Show watering history (stack)\n"
             << "11. Check timer / remaining time\n"
             << "0. Exit\n"
             << "Enter choice: ";

        if (!(cin >> choice)) {
            cin.clear();
            clearInput();
            cout << "Please enter a number from the menu.\n";
            continue;
        }
        clearInput();

        switch (choice) {
            case 1: addPlant(plants, nextId); break;
            case 2: displayPlants(plants); break;
            case 3: searchPlant(plants); break;
            case 4: sortPlants(plants); break;
            case 5: editPlant(plants); break;
            case 6: deletePlant(plants); break;
            case 7: showWateringQueue(plants); break;
            case 8: showPriorityQueue(plants); break;
            case 9: markWatered(plants, history); break;
            case 10: showHistory(history); break;
            case 11: showTimer(plants); break;
            case 0: cout << "Plant Pal DSA program closed.\n"; break;
            default: cout << "Invalid choice. Try again.\n";
        }
    } while (choice != 0);

    return 0;
}
