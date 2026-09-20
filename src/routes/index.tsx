import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  BellOff,
  CalendarDays,
  Check,
  Clock3,
  Leaf,
  ListChecks,
  Volume2,
  VolumeX,
} from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { EmptyState, TaskRow } from "@/components/task-row";
import {
  formatTime,
  isToday,
  sortedPlants,
  usePlants,
} from "@/lib/plants";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — Plant Watering Timer System" },
      {
        name: "description",
        content:
          "See plants, watering tasks, and the next scheduled watering at a glance.",
      },
      {
        property: "og:title",
        content: "Plant Watering Dashboard",
      },
      {
        property: "og:description",
        content:
          "Manage plant watering tasks from a clear, beginner-friendly dashboard.",
      },
      { property: "og:type", content: "website" },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
  }),
  component: Dashboard,
});

const concepts = [
  {
    name: "Array / Vector",
    note: "Stores all plant records.",
  },
  {
    name: "Searching",
    note: "Finds plants by name or type.",
  },
  {
    name: "Sorting",
    note: "Arranges plants by name or next watering time.",
  },
  {
    name: "Queue",
    note: "Organizes watering tasks in scheduled order.",
  },
  {
    name: "Priority Queue",
    note: "Gives the earliest watering task the highest priority.",
  },
  {
    name: "Stack",
    note: "Stores watering history with the newest event first.",
  },
];

function Dashboard() {
  const {
    plants,
    remindersEnabled,
    voiceRemindersEnabled,
    enableReminders,
    setVoiceRemindersEnabled,
  } = usePlants();

  const queue = sortedPlants(plants);

  const today = plants.filter((plant) =>
    isToday(plant.nextDate)
  ).length;

  const next = queue[0];

  const stats = [
    {
      label: "Total plants",
      value: plants.length,
      note: "saved plant records",
      icon: Leaf,
    },
    {
      label: "Need watering today",
      value: today,
      note:
        today === 1
          ? "task due today"
          : "tasks due today",
      icon: ListChecks,
    },
    {
      label: "Next watering",
      value: next
        ? formatTime(next.nextTime)
        : "—",
      note: next?.name ?? "No task scheduled",
      icon: Clock3,
    },
    {
      label: "Upcoming tasks",
      value: queue.length,
      note: "in priority order",
      icon: CalendarDays,
    },
  ];

  const handleEnableReminders = async () => {
    await enableReminders();
  };

  return (
    <>
      <PageHeader
        title="Good morning, garden"
        description={
          today
            ? `${today} ${
                today === 1 ? "plant needs" : "plants need"
              } your attention today.`
            : "Everything is on schedule."
        }
      />

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {stats.map(
          ({ label, value, note, icon: Icon }) => (
            <article
              key={label}
              className="glass-card snap-in p-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  {label}
                </p>

                <Icon className="size-4 text-primary" />
              </div>

              <p className="mt-3 font-display text-3xl font-semibold leading-none">
                {value}
              </p>

              <p className="mt-2 truncate text-xs text-muted-foreground">
                {note}
              </p>
            </article>
          )
        )}
      </section>

      {/* Reminder controls */}
      <section className="glass-card mt-5 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="size-5 text-primary" />

              <h2 className="font-display text-xl font-semibold">
                Watering Reminders
              </h2>
            </div>

            <p className="mt-1 text-sm text-muted-foreground">
              Get a browser notification and optional voice
              reminder when a plant is due.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleEnableReminders}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              {remindersEnabled ? (
                <>
                  <Check className="size-4" />
                  Reminders ON
                </>
              ) : (
                <>
                  <Bell className="size-4" />
                  Enable Reminders
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                setVoiceRemindersEnabled(
                  !voiceRemindersEnabled
                )
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2 text-sm font-semibold transition-colors hover:bg-secondary"
            >
              {voiceRemindersEnabled ? (
                <>
                  <Volume2 className="size-4 text-primary" />
                  Voice ON
                </>
              ) : (
                <>
                  <VolumeX className="size-4" />
                  Voice OFF
                </>
              )}
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="flex items-center gap-2 rounded-xl bg-card/70 p-3 text-sm ring-1 ring-border">
            {remindersEnabled ? (
              <Bell className="size-4 text-primary" />
            ) : (
              <BellOff className="size-4 text-muted-foreground" />
            )}

            <span>
              Browser reminders:{" "}
              <strong>
                {remindersEnabled ? "ON" : "OFF"}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-xl bg-card/70 p-3 text-sm ring-1 ring-border">
            {voiceRemindersEnabled ? (
              <Volume2 className="size-4 text-primary" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" />
            )}

            <span>
              Voice reminders:{" "}
              <strong>
                {voiceRemindersEnabled ? "ON" : "OFF"}
              </strong>
            </span>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Example: if Rose is scheduled for 9:00 AM,
          the reminder can say: “Your Rose plant needs to
          be watered. It is 9:00 AM.”
        </p>
      </section>

      <section className="glass-card mt-5 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold">
            Upcoming Watering
          </h2>

          <Link
            to="/schedule"
            className="text-xs font-semibold text-primary hover:underline"
          >
            View schedule
          </Link>
        </div>

        {queue.length ? (
          <div className="space-y-2">
            {queue
              .slice(0, 5)
              .map((plant) => (
                <TaskRow
                  key={plant.id}
                  plant={plant}
                />
              ))}
          </div>
        ) : (
          <EmptyState
            title="Your garden is ready"
            message="Add your first plant to start building a watering schedule."
          />
        )}
      </section>

      <section className="glass-card mt-5 p-5">
        <h2 className="font-display text-xl font-semibold">
          FDS Concepts Used
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          How this app uses core data structures.
        </p>

        <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {concepts.map(({ name, note }) => (
            <div
              key={name}
              className="rounded-xl bg-card/70 p-4 ring-1 ring-border"
            >
              <dt className="text-sm font-semibold text-primary">
                {name}
              </dt>

              <dd className="mt-1 text-xs leading-relaxed text-muted-foreground">
                {note}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
