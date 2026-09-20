import { Bell, BellOff, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useReminders } from "@/lib/reminders";

export function ReminderControls() {
  const { notificationState, enableNotifications, voiceEnabled, setVoiceEnabled, voiceSupported, lastReminder } = useReminders();

  const notificationLabel = {
    granted: "🔔 Reminders ON",
    denied: "Reminders blocked",
    unsupported: "Reminders unsupported",
    default: "Enable Reminders",
  }[notificationState];

  const note = {
    granted: "Your browser will show a reminder at each watering time while this app is open.",
    denied: "Notifications are blocked for this site in your browser settings, so pop-up reminders cannot appear. The schedule below still works.",
    unsupported: "This browser does not support notifications. The schedule below still works.",
    default: "Turn on browser reminders to get a pop-up at each watering time.",
  }[notificationState];

  return (
    <section className="glass-card p-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="font-display text-xl font-semibold">Watering Reminders</h2>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            type="button"
            variant={notificationState === "granted" ? "secondary" : "outline"}
            size="sm"
            className="rounded-lg"
            disabled={notificationState !== "default"}
            onClick={enableNotifications}
          >
            {notificationState === "granted" ? <Bell /> : <BellOff />} {notificationLabel}
          </Button>
          <Button
            type="button"
            variant={voiceEnabled ? "secondary" : "outline"}
            size="sm"
            className="rounded-lg"
            disabled={!voiceSupported}
            onClick={() => setVoiceEnabled(!voiceEnabled)}
            aria-pressed={voiceEnabled}
          >
            {voiceEnabled ? <Volume2 /> : <VolumeX />} 🔊 Voice Reminders {voiceEnabled ? "ON" : "OFF"}
          </Button>
        </div>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{note}</p>
      {!voiceSupported && <p className="mt-1 text-sm text-muted-foreground">Spoken reminders are not available in this browser.</p>}
      {voiceSupported && voiceEnabled && <p className="mt-1 text-sm text-muted-foreground">A spoken reminder plays once per watering time; some browsers may block sound until you interact with the page.</p>}
      {lastReminder && <p className="mt-3 rounded-lg bg-primary/10 px-3 py-2 text-sm text-primary">🌱 {lastReminder}</p>}
    </section>
  );
}
