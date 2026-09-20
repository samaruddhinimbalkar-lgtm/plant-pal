import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Plant = { id: string; name: string; type: string; frequency: number; nextDate: string; nextTime: string };
export type HistoryRecord = { id: string; plantName: string; plantType?: string; date: string; time: string; action: "Watered" };
export type PlantInput = Omit<Plant, "id">;

type PlantStore = {
  plants: Plant[];
  history: HistoryRecord[];
  addPlant: (plant: PlantInput) => void;
  updatePlant: (id: string, plant: PlantInput) => void;
  deletePlant: (id: string) => void;
  markWatered: (id: string) => void;
};

// Local calendar date as YYYY-MM-DD (never converted to UTC, so a plant
// can't drift onto the wrong day).
export const localDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const dateKey = (offset: number) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return localDateKey(date);
};

const starterPlants: Plant[] = [
  { id: "monstera", name: "Monstera", type: "Tropical foliage", frequency: 7, nextDate: dateKey(0), nextTime: "09:00" },
  { id: "snake", name: "Snake Plant", type: "Succulent", frequency: 14, nextDate: dateKey(0), nextTime: "17:00" },
  { id: "pothos", name: "Golden Pothos", type: "Trailing vine", frequency: 5, nextDate: dateKey(1), nextTime: "08:30" },
  { id: "lily", name: "Peace Lily", type: "Flowering foliage", frequency: 4, nextDate: dateKey(3), nextTime: "10:15" },
];

const PlantContext = createContext<PlantStore | undefined>(undefined);

export function PlantProvider({ children }: { children: ReactNode }) {
  const [plants, setPlants] = useState<Plant[]>(starterPlants);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedPlants = window.localStorage.getItem("plant-timer-plants");
    const savedHistory = window.localStorage.getItem("plant-timer-history");
    if (savedPlants) setPlants(JSON.parse(savedPlants) as Plant[]);
    if (savedHistory) setHistory(JSON.parse(savedHistory) as HistoryRecord[]);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("plant-timer-plants", JSON.stringify(plants));
    window.localStorage.setItem("plant-timer-history", JSON.stringify(history));
  }, [plants, history, ready]);

  const value = useMemo<PlantStore>(() => ({
    plants,
    history,
    addPlant: (plant) => setPlants((current) => [...current, { ...plant, id: crypto.randomUUID() }]),
    updatePlant: (id, plant) => setPlants((current) => current.map((item) => item.id === id ? { ...plant, id } : item)),
    deletePlant: (id) => setPlants((current) => current.filter((item) => item.id !== id)),
    // Dequeue the completed task from the priority queue, then re-insert it
    // with a new priority (watered date + frequency), keeping its time.
    markWatered: (id) => {
      const plant = plants.find((item) => item.id === id);
      if (!plant) return;
      const now = new Date();
      const next = new Date();
      next.setHours(12, 0, 0, 0);
      next.setDate(next.getDate() + plant.frequency);
      setHistory((current) => [{
        id: crypto.randomUUID(), plantName: plant.name, plantType: plant.type,
        date: now.toISOString().slice(0, 10),
        time: now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }), action: "Watered",
      }, ...current]);
      setPlants((current) => {
        const remaining = current.filter((item) => item.id !== id);
        const updated = { ...plant, nextDate: next.toISOString().slice(0, 10) };
        return [...remaining, updated];
      });
    },
  }), [plants, history]);

  return <PlantContext.Provider value={value}>{children}</PlantContext.Provider>;
}

export function usePlants() {
  const value = useContext(PlantContext);
  if (!value) throw new Error("usePlants must be used within PlantProvider");
  return value;
}

export const plantDateTime = (plant: Plant) => new Date(`${plant.nextDate}T${plant.nextTime}:00`);
// Priority queue: plants are ordered so the earliest next watering
// date/time is always dequeued (displayed) first.
export const sortedPlants = (plants: Plant[]) => [...plants].sort((a, b) => plantDateTime(a).getTime() - plantDateTime(b).getTime());
export const wateringQueue = sortedPlants;
export const isToday = (date: string) => date === dateKey(0);
export const isTomorrow = (date: string) => date === dateKey(1);
export const formatDate = (date: string) => new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T12:00:00`));
export const formatTime = (time: string) => {
  const [h = "0", m = "00"] = time.split(":");
  const hour = Number(h);
  const suffix = hour < 12 ? "AM" : "PM";
  const hour12 = hour % 12 || 12;
  return `${String(hour12).padStart(2, "0")}:${m} ${suffix}`;
};
export const statusFor = (plant: Plant) => {
  const now = new Date();
  const due = plantDateTime(plant);
  if (due.getTime() < now.getTime()) return "Due now";
  if (isToday(plant.nextDate)) return "Due today";
  return "Scheduled";
};
