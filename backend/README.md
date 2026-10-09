# C++ Backend — Plant Watering Timer System

All DSA logic is in `main.cpp` (C++17):

| Concept | Where | Complexity |
|---|---|---|
| `std::vector<Plant>` storage | `plants` | add O(1), delete O(n) |
| Linear search | `linearSearch()` → `GET /plants?q=` | O(n) |
| `std::sort` | `sortPlants()` → `GET /plants?sort=next|name|frequency` | O(n log n) |
| `std::queue` (FIFO) | `buildQueue()` → `GET /queue`, `POST /queue/pop` | push/pop O(1) |
| `std::priority_queue` | `buildPQ()` + `Urgency` comparator → `GET /priority`, `POST /priority/pop` | push/pop O(log n) |
| `std::stack` (LIFO) | `historyStack` → `GET /history` | push/top O(1) |

Marking a plant watered (`POST /plants/:id/water`) sets next date = today + frequency (same time) and pushes a record onto the stack. Data is saved to `data.json` and the stack is rebuilt from it on restart.

## Deploy for free on Render (browser only)
1. Push this project to GitHub (already connected).
2. On https://render.com → New → Web Service → pick your repo.
3. Root Directory: `backend`. Runtime: **Docker**. Instance: Free. Create.
4. Copy the URL (e.g. `https://plant-backend.onrender.com`) and open `/health` to check it says `"language":"C++17"`.
5. Give that URL to Lovable — it is set as `VITE_CPP_API_URL` in the website.

Note: Render's free tier sleeps after inactivity (first request is slow) and its disk resets on redeploy; add a Render Disk mounted at `/data` to keep data permanently.

## Run locally (optional)
```
cmake -B build && cmake --build build && ./build/server   # http://localhost:8081
```
