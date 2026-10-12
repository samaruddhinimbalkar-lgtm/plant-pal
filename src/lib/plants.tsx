import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { cppApi, cppEnabled } from "./cpp-api";

export type Plant = {
  id: string;
  name: string;
  type: string;
  frequency: number;
  nextDate: string;
  nextTime: string;
};

export type HistoryRecord = {
  id: string;
  plantName: string;
  plantType?: string;
  date: string;
  time: string;
  action: "Watered";
};

export type PlantInput = Omit<Plant, "id">;

type PlantStore = {
  plants: Plant[];
  history: HistoryRecord[];
  addPlant: (plant: PlantInput) => void;
  updatePlant: (id: string, plant: PlantInput) => void;
  deletePlant: (id: string) => void;
  markWatered: (id: string) => void;

  remindersEnabled: boolean;
  voiceRemindersEnabled: boolean;
  enableReminders: () => Promise<boolean>;
  setVoiceRemindersEnabled: (enabled: boolean) => void;
};

// Local calendar date as YYYY-MM-DD.
// We intentionally do NOT use toISOString() for calendar dates.
export const localDateKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate()
  ).padStart(2, "0")}`;

const dateKey = (offset: number) => {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return localDateKey(date);
};

const starterPlants: Plant[] = [
  {
    id: "monstera",
    name: "Monstera",
    type: "Tropical foliage",
    frequency: 7,
    nextDate: dateKey(0),
    nextTime: "09:00",
  },
  {
    id: "snake",
    name: "Snake Plant",
    type: "Succulent",
    frequency: 14,
    nextDate: dateKey(0),
    nextTime: "17:00",
  },
  {
    id: "pothos",
    name: "Golden Pothos",
    type: "Trailing vine",
    frequency: 5,
    nextDate: dateKey(1),
    nextTime: "08:30",
  },
  {
    id: "lily",
    name: "Peace Lily",
    type: "Flowering foliage",
    frequency: 4,
    nextDate: dateKey(3),
    nextTime: "10:15",
  },
];

const PlantContext = createContext<PlantStore | undefined>(undefined);

function reminderStorageKey(plant: Plant) {
  return `plant-reminder-${plant.id}-${plant.nextDate}-${plant.nextTime}`;
}

function speakReminder(plant: Plant) {
  if (
    typeof window === "undefined" ||
    !("speechSynthesis" in window)
  ) {
    return;
  }

  const [hour = "0", minute = "00"] = plant.nextTime.split(":");
  const hourNumber = Number(hour);
  const hour12 = hourNumber % 12 || 12;
  const suffix = hourNumber < 12 ? "AM" : "PM";

  const message = `Your ${plant.name} plant needs to be watered. It is ${hour12}:${minute} ${suffix}.`;

  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(message);
  utterance.rate = 0.9;
  utterance.pitch = 1;

  window.speechSynthesis.speak(utterance);
}

export function PlantProvider({ children }: { children: ReactNode }) {
  const [plants, setPlants] = useState<Plant[]>(starterPlants);
  const [history, setHistory] = useState<HistoryRecord[]>([]);
  const [ready, setReady] = useState(false);

  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [voiceRemindersEnabled, setVoiceRemindersEnabledState] =
    useState(false);

  // Reload plants + history from the C++ backend (when connected).
  const syncFromCpp = async () => {
    try {
      const [p, h] = await Promise.all([cppApi.plants(), cppApi.history()]);
      setPlants(p);
      setHistory(h);
    } catch (error) {
      toast.error(`C++ backend: ${(error as Error).message}`);
    }
  };
  const viaCpp = (action: Promise<unknown>) =>
    action.then(syncFromCpp).catch((error) => toast.error((error as Error).message));

  useEffect(() => {
    const savedPlants = window.localStorage.getItem("plant-timer-plants");
    // Clear old saved watering history once this updated file is deployed.
    // Plant and reminder storage are intentionally left untouched.
    window.localStorage.setItem("plant-timer-history", "[]");
    const savedReminders = window.localStorage.getItem("plant-timer-reminders");
    const savedVoice = window.localStorage.getItem("plant-timer-voice-reminders");

    if (cppEnabled) {
      void syncFromCpp();
    } else {
      if (savedPlants) setPlants(JSON.parse(savedPlants) as Plant[]);
      setHistory([]);
    }
    if (savedReminders === "true") setRemindersEnabled(true);
    if (savedVoice === "true") setVoiceRemindersEnabledState(true);

    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;

    window.localStorage.setItem(
      "plant-timer-plants",
      JSON.stringify(plants)
    );

    window.localStorage.setItem(
      "plant-timer-history",
      JSON.stringify(history)
    );

    window.localStorage.setItem(
      "plant-timer-reminders",
      String(remindersEnabled)
    );

    window.localStorage.setItem(
      "plant-timer-voice-reminders",
      String(voiceRemindersEnabled)
    );
  }, [
    plants,
    history,
    remindersEnabled,
    voiceRemindersEnabled,
    ready,
  ]);

  // Check watering reminders periodically.
  // Browser notifications/voice require the site to be open and permitted
  // by the browser/device.
  useEffect(() => {
    if (!ready || (!remindersEnabled && !voiceRemindersEnabled)) {
      return;
    }

    const checkReminders = () => {
      const now = new Date();
      const today = localDateKey(now);

      const currentHour = String(now.getHours()).padStart(2, "0");
      const currentMinute = String(now.getMinutes()).padStart(2, "0");
      const currentTime = `${currentHour}:${currentMinute}`;

      plants.forEach((plant) => {
        if (plant.nextDate !== today) return;
        if (plant.nextTime > currentTime) return;

        const key = reminderStorageKey(plant);
        const alreadyTriggered =
          window.localStorage.getItem(key) === "true";

        if (alreadyTriggered) return;

        if (
          remindersEnabled &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          new Notification(
            `🌱 Time to water your ${plant.name}!`,
            {
              body: `⏰ Scheduled for ${formatTime(plant.nextTime)}`,
            }
          );
        }

        if (voiceRemindersEnabled) {
          speakReminder(plant);
        }

        window.localStorage.setItem(key, "true");
      });
    };

    checkReminders();

    const interval = window.setInterval(
      checkReminders,
      15_000
    );

    return () => window.clearInterval(interval);
  }, [
    plants,
    remindersEnabled,
    voiceRemindersEnabled,
    ready,
  ]);

  const enableReminders = async () => {
    if (!("Notification" in window)) {
      setRemindersEnabled(false);
      return false;
    }

    if (Notification.permission === "granted") {
      setRemindersEnabled(true);
      return true;
    }

    if (Notification.permission === "denied") {
      setRemindersEnabled(false);
      return false;
    }

    const permission = await Notification.requestPermission();

    const enabled = permission === "granted";

    setRemindersEnabled(enabled);

    return enabled;
  };

  const setVoiceRemindersEnabled = (enabled: boolean) => {
    if (
      enabled &&
      typeof window !== "undefined" &&
      !("speechSynthesis" in window)
    ) {
      setVoiceRemindersEnabledState(false);
      return;
    }

    setVoiceRemindersEnabledState(enabled);

    if (enabled && typeof window !== "undefined") {
      const test = new SpeechSynthesisUtterance(
        "Voice reminders are now enabled."
      );

      test.volume = 0.7;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(test);
    }
  };

  const value = useMemo<PlantStore>(
    () => ({
      plants,
      history,

      addPlant: (plant) => {
        if (cppEnabled) return void viaCpp(cppApi.add(plant));
        setPlants((current) => [...current, { ...plant, id: crypto.randomUUID() }]);
      },

      updatePlant: (id, plant) => {
        if (cppEnabled) return void viaCpp(cppApi.update(id, plant));
        setPlants((current) => current.map((item) => (item.id === id ? { ...plant, id } : item)));
      },

      deletePlant: (id) => {
        if (cppEnabled) return void viaCpp(cppApi.remove(id));
        setPlants((current) => current.filter((item) => item.id !== id));
      },

      markWatered: (id) => {
        // C++ backend: updates schedule + pushes onto the C++ history stack.
        if (cppEnabled) return void viaCpp(cppApi.water(id));

        const plant = plants.find((item) => item.id === id);

        if (!plant) return;

        const now = new Date();

        const next = new Date();
        next.setHours(12, 0, 0, 0);
        next.setDate(next.getDate() + plant.frequency);

        setHistory((current) => [
          {
            id: crypto.randomUUID(),
            plantName: plant.name,
            plantType: plant.type,
            date: localDateKey(now),
            time: now.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            }),
            action: "Watered",
          },
          ...current,
        ]);

        setPlants((current) => {
          const remaining = current.filter(
            (item) => item.id !== id
          );

          const updated: Plant = {
            ...plant,
            nextDate: localDateKey(next),
          };

          return [...remaining, updated];
        });
      },

      remindersEnabled,
      voiceRemindersEnabled,
      enableReminders,
      setVoiceRemindersEnabled,
    }),
    [
      plants,
      history,
      remindersEnabled,
      voiceRemindersEnabled,
    ]
  );

  return (
    <PlantContext.Provider value={value}>
      {children}
    </PlantContext.Provider>
  );
}

export function usePlants() {
  const value = useContext(PlantContext);

  if (!value) {
    throw new Error(
      "usePlants must be used within PlantProvider"
    );
  }

  return value;
}

export const plantDateTime = (plant: Plant) =>
  new Date(`${plant.nextDate}T${plant.nextTime}:00`);

export const sortedPlants = (plants: Plant[]) =>
  [...plants].sort(
    (a, b) =>
      plantDateTime(a).getTime() -
      plantDateTime(b).getTime()
  );

// Priority queue:
// earliest watering date/time = highest priority.
export const wateringQueue = sortedPlants;

export const isToday = (date: string) =>
  date === dateKey(0);

export const isTomorrow = (date: string) =>
  date === dateKey(1);

export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00`));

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

  if (due.getTime() < now.getTime()) {
    return "Due now";
  }

  if (isToday(plant.nextDate)) {
    return "Due today";
  }

  return "Scheduled";
};
