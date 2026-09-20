import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { formatTime, plantDateTime, usePlants, type Plant } from "@/lib/plants";

type NotificationState = "unsupported" | "default" | "granted" | "denied";

type ReminderStore = {
  notificationState: NotificationState;
  enableNotifications: () => void;
  voiceEnabled: boolean;
  setVoiceEnabled: (value: boolean) => void;
  voiceSupported: boolean;
  lastReminder: string;
};

const ReminderContext = createContext<ReminderStore | undefined>(undefined);

const FIRED_KEY = "plant-timer-fired-reminders";
const VOICE_KEY = "plant-timer-voice";

// A reminder event is identified by plant id + its scheduled date/time,
// so each watering event can only ever speak / notify once.
const eventKey = (plant: Plant) => `${plant.id}@${plant.nextDate}T${plant.nextTime}`;

const spokenTime = (time: string) => {
  const label = formatTime(time); // e.g. "09:00 AM"
  const [clock = "", suffix = ""] = label.split(" ");
  const [h = "", m = "00"] = clock.split(":");
  const hour = Number(h);
  return m === "00" ? `${hour} ${suffix}` : `${hour}:${m} ${suffix}`;
};

export function ReminderProvider({ children }: { children: ReactNode }) {
  const { plants } = usePlants();
  const [notificationState, setNotificationState] = useState<NotificationState>("default");
  const [voiceEnabled, setVoice] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [lastReminder, setLastReminder] = useState("");
  const fired = useRef<Set<string>>(new Set());
  const plantsRef = useRef(plants);
  plantsRef.current = plants;
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;

  useEffect(() => {
    setNotificationState(typeof window !== "undefined" && "Notification" in window ? (Notification.permission as NotificationState) : "unsupported");
    setVoiceSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    const savedVoice = window.localStorage.getItem(VOICE_KEY);
    if (savedVoice === "on") setVoice(true);
    const savedFired = window.localStorage.getItem(FIRED_KEY);
    if (savedFired) fired.current = new Set(JSON.parse(savedFired) as string[]);
  }, []);

  const setVoiceEnabled = useCallback((value: boolean) => {
    setVoice(value);
    window.localStorage.setItem(VOICE_KEY, value ? "on" : "off");
    if (!value && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  const enableNotifications = useCallback(() => {
    if (!("Notification" in window)) { setNotificationState("unsupported"); return; }
    if (Notification.permission !== "default") { setNotificationState(Notification.permission as NotificationState); return; }
    void Notification.requestPermission().then((result) => setNotificationState(result as NotificationState));
  }, []);

  // Single timer checks the live plant list; edits, deletes and "watered"
  // changes are picked up automatically because reminders read current data.
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      let changed = false;
      for (const plant of plantsRef.current) {
        const due = plantDateTime(plant).getTime();
        if (Number.isNaN(due) || due > now || now - due > 60 * 60 * 1000) continue;
        const key = eventKey(plant);
        if (fired.current.has(key)) continue;
        fired.current.add(key);
        changed = true;
        const message = `Time to water your ${plant.name}! Scheduled for ${formatTime(plant.nextTime)}`;
        setLastReminder(message);
        if ("Notification" in window && Notification.permission === "granted") {
          try { new Notification(`🌱 Time to water your ${plant.name}!`, { body: `⏰ Scheduled for ${formatTime(plant.nextTime)}`, tag: key }); } catch { /* browser blocked it */ }
        }
        if (voiceRef.current && "speechSynthesis" in window) {
          try {
            const utterance = new SpeechSynthesisUtterance(`Your ${plant.name} plant needs to be watered. It is ${spokenTime(plant.nextTime)}.`);
            window.speechSynthesis.speak(utterance);
          } catch { /* speech blocked by the browser */ }
        }
      }
      if (changed) window.localStorage.setItem(FIRED_KEY, JSON.stringify([...fired.current].slice(-200)));
    };
    check();
    const id = window.setInterval(check, 20000);
    return () => window.clearInterval(id);
  }, []);

  const value = useMemo<ReminderStore>(() => ({
    notificationState, enableNotifications, voiceEnabled, setVoiceEnabled, voiceSupported, lastReminder,
  }), [notificationState, enableNotifications, voiceEnabled, setVoiceEnabled, voiceSupported, lastReminder]);

  return <ReminderContext.Provider value={value}>{children}</ReminderContext.Provider>;
}

export function useReminders() {
  const value = useContext(ReminderContext);
  if (!value) throw new Error("useReminders must be used within ReminderProvider");
  return value;
}
