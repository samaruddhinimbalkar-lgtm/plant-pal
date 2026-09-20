import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell,
  BellOff,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Droplets,
  Flame,
  Leaf,
  Lightbulb,
  ListChecks,
  Plus,
  Sparkles,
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
      { title: "Plant Pal — Plant Watering Timer" },
      {
        name: "description",
        content:
          "A simple and beautiful plant watering dashboard.",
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
    note: "Arranges plants by name or watering time.",
  },
  {
    name: "Queue",
    note: "Organizes watering tasks in order.",
  },
  {
    name: "Priority Queue",
    note: "Gives the earliest task highest priority.",
  },
  {
    name: "Stack",
    note: "Stores watering history with newest first.",
  },
];

function getLocalDateKey(date: Date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function getPreviousDateKey(date: Date) {
  const previous = new Date(date);
  previous.setDate(previous.getDate() - 1);
  return getLocalDateKey(previous);
}

function getWateringStreak(history: { date: string }[]) {
  if (!history.length) return 0;

  const uniqueDates = new Set(
    history.map((record) => record.date)
  );

  const today = new Date();
  let streak = 0;
  let currentDate = getLocalDateKey(today);

  while (uniqueDates.has(currentDate)) {
    streak += 1;

    const current = new Date(
      `${currentDate}T12:00:00`
    );

    currentDate = getPreviousDateKey(current);
  }

  return streak;
}

function Dashboard() {
  const {
    plants,
    history,
    remindersEnabled,
    voiceRemindersEnabled,
    enableReminders,
    setVoiceRemindersEnabled,
  } = usePlants();

  const queue = sortedPlants(plants);

  const todayPlants = queue.filter((plant) =>
    isToday(plant.nextDate)
  );

  const today = todayPlants.length;

  const now = new Date();

  const overdue = plants.filter(
    (plant) =>
      new Date(
        `${plant.nextDate}T${plant.nextTime}:00`
      ).getTime() < now.getTime()
  ).length;

  const completedWaterings = history.length;

  const wateringStreak = getWateringStreak(history);

  const next = queue[0];

  const handleEnableReminders = async () => {
    await enableReminders();
  };

  let gardenTip =
    "Add your first plant to start building your garden.";

  if (plants.length > 0 && overdue > 0) {
    gardenTip =
      "Some plants are overdue. Check your schedule and give them some care.";
  } else if (plants.length > 0 && today > 0) {
    gardenTip =
      "A few plants need attention today. Keep your watering routine consistent.";
  } else if (plants.length > 0 && wateringStreak >= 3) {
    gardenTip =
      "Amazing consistency! Your plants are loving your routine.";
  } else if (plants.length > 0) {
    gardenTip =
      "Everything looks good. Keep an eye on your upcoming watering tasks.";
  }

  const stats = [
    {
      label: "Plants",
      value: plants.length,
      note: "in your garden",
      icon: Leaf,
    },
    {
      label: "Due Today",
      value: today,
      note: today === 1 ? "plant needs care" : "plants need care",
      icon: Droplets,
    },
    {
      label: "Next Watering",
      value: next ? formatTime(next.nextTime) : "—",
      note: next?.name ?? "No task scheduled",
      icon: Clock3,
    },
    {
      label: "Upcoming",
      value: queue.length,
      note: "watering tasks",
      icon: CalendarDays,
    },
  ];

  return (
    <>
      {/* Small page header */}
      <PageHeader
        title=""
        description=""
      />

      {/* HERO */}
      <section className="relative mb-6 overflow-hidden rounded-[2rem] border border-primary/10 bg-gradient-to-br from-primary/10 via-card to-secondary/40 p-6 shadow-sm sm:p-8">
        <div className="absolute -right-16 -top-16 size-40 rounded-full bg-primary/10 blur-2xl" />
        <div className="absolute -bottom-20 left-1/3 size-40 rounded-full bg-primary/5 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-background/60 px-3 py-1.5 text-xs font-semibold text-primary backdrop-blur">
              <Sparkles className="size-3.5" />
              PLANT PAL
            </div>

            <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Your garden,
              <br />
              <span className="text-primary">
                your routine. 🌿
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
              Keep your plants happy, stay consistent, and
              never forget their next watering.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/plants/new"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <Plus className="size-4" />
                Add Plant
              </Link>

              <Link
                to="/plants"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-background/70 px-5 py-2.5 text-sm font-semibold transition-all hover:-translate-y-0.5 hover:bg-background"
              >
                <Leaf className="size-4 text-primary" />
                My Plants
              </Link>
            </div>
          </div>

          <div className="hidden lg:grid size-40 shrink-0 place-items-center rounded-full border border-primary/10 bg-background/60 shadow-inner">
            <div className="grid size-28 place-items-center rounded-full bg-primary/10">
              <span className="text-6xl">🪴</span>
            </div>
          </div>
        </div>
      </section>

      {/* TODAY'S CARE */}
      <section className="mb-6">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              Today's Care
            </p>

            <h2 className="mt-1 font-display text-2xl font-semibold">
              {today
                ? `${today} ${
                    today === 1 ? "plant" : "plants"
                  } need you`
                : "Everything is calm 🌱"}
            </h2>
          </div>

          <Link
            to="/schedule"
            className="hidden items-center gap-1 text-sm font-semibold text-primary sm:flex"
          >
            View schedule
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {todayPlants.length ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {todayPlants.slice(0, 3).map((plant) => (
              <div
                key={plant.id}
                className="group rounded-2xl border border-primary/10 bg-card p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-xl">
                    🌿
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate font-semibold">
                      {plant.name}
                    </h3>

                    <p className="text-xs text-muted-foreground">
                      {plant.type}
                    </p>
                  </div>

                  <div className="ml-auto rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                    {formatTime(plant.nextTime)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-primary/20 bg-primary/5 p-6 text-center">
            <div className="text-3xl">🌱</div>
            <p className="mt-2 text-sm font-medium">
              No plants need watering today.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Your garden is having a peaceful day.
            </p>
          </div>
        )}
      </section>

      {/* STATS */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(
          ({ label, value, note, icon: Icon }) => (
            <article
              key={label}
              className="glass-card group p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-5"
            >
              <div className="flex items-center justify-between">
                <div className="grid size-9 place-items-center rounded-xl bg-primary/10">
                  <Icon className="size-4 text-primary" />
                </div>

                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {label}
                </span>
              </div>

              <p className="mt-5 font-display text-2xl font-semibold sm:text-3xl">
                {value}
              </p>

              <p className="mt-1 truncate text-xs text-muted-foreground">
                {note}
              </p>
            </article>
          )
        )}
      </section>

      {/* INSIGHTS + STREAK */}
      <section className="mt-6 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <article className="glass-card p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary/10">
              <Leaf className="size-5 text-primary" />
            </div>

            <div>
              <h2 className="font-display text-xl font-semibold">
                Garden Insights
              </h2>

              <p className="text-xs text-muted-foreground">
                A quick look at your plant-care activity.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-secondary/50 p-4">
              <p className="text-xs text-muted-foreground">
                Plants
              </p>
              <p className="mt-1 text-2xl font-semibold">
                {plants.length}
              </p>
            </div>

            <div className="rounded-2xl bg-secondary/50 p-4">
              <p className="text-xs text-muted-foreground">
                Due today
              </p>
              <p className="mt-1 text-2xl font-semibold">
                {today}
              </p>
            </div>

            <div className="rounded-2xl bg-secondary/50 p-4">
              <p className="text-xs text-muted-foreground">
                Overdue
              </p>
              <p className="mt-1 text-2xl font-semibold">
                {overdue}
              </p>
            </div>

            <div className="rounded-2xl bg-secondary/50 p-4">
              <p className="text-xs text-muted-foreground">
                Watered
              </p>
              <p className="mt-1 text-2xl font-semibold">
                {completedWaterings}
              </p>
            </div>
          </div>
        </article>

        <article className="relative overflow-hidden rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/10 to-card p-5 sm:p-6">
          <div className="absolute -right-8 -top-8 size-28 rounded-full bg-primary/10 blur-xl" />

          <div className="relative">
            <div className="flex items-center gap-2">
              <Flame className="size-5 text-primary" />

              <h2 className="font-display text-xl font-semibold">
                Watering Streak
              </h2>
            </div>

            <div className="mt-6 flex items-end gap-3">
              <span className="font-display text-5xl font-semibold">
                {wateringStreak}
              </span>

              <span className="pb-1 text-sm text-muted-foreground">
                {wateringStreak === 1
                  ? "day"
                  : "days"}{" "}
                in a row
              </span>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
              Keep your routine going and take care of your
              plants every day.
            </p>
          </div>
        </article>
      </section>

      {/* GARDEN TIP */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-primary/10 bg-primary/5 p-5 sm:p-6">
        <div className="flex gap-4">
          <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10">
            <Lightbulb className="size-5 text-primary" />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Garden Tip
            </p>

            <p className="mt-1 text-sm leading-6 text-foreground/80">
              {gardenTip}
            </p>
          </div>
        </div>
      </section>

      {/* REMINDERS */}
      <section className="glass-card mt-6 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-primary/10">
                <Bell className="size-5 text-primary" />
              </div>

              <div>
                <h2 className="font-display text-xl font-semibold">
                  Watering Reminders
                </h2>

                <p className="text-xs text-muted-foreground">
                  Never miss your plant's watering time.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleEnableReminders}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-all hover:-translate-y-0.5 hover:shadow-md"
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
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold transition-all hover:bg-secondary"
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

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl bg-secondary/40 p-3 text-sm">
            {remindersEnabled ? (
              <Bell className="size-4 text-primary" />
            ) : (
              <BellOff className="size-4 text-muted-foreground" />
            )}

            <span>
              Browser reminders{" "}
              <strong>
                {remindersEnabled ? "ON" : "OFF"}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-secondary/40 p-3 text-sm">
            {voiceRemindersEnabled ? (
              <Volume2 className="size-4 text-primary" />
            ) : (
              <VolumeX className="size-4 text-muted-foreground" />
            )}

            <span>
              Voice reminders{" "}
              <strong>
                {voiceRemindersEnabled ? "ON" : "OFF"}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* UPCOMING */}
      <section className="glass-card mt-6 p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Your Schedule
            </p>

            <h2 className="mt-1 font-display text-xl font-semibold">
              Upcoming Watering
            </h2>
          </div>

          <Link
            to="/schedule"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View all
            <ChevronRight className="size-4" />
          </Link>
        </div>

        {queue.length ? (
          <div className="space-y-2">
            {queue.slice(0, 5).map((plant) => (
              <TaskRow
                key={plant.id}
                plant={plant}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            title="Your garden is ready 🌱"
            message="Add your first plant to start building a watering schedule."
          />
        )}
      </section>

      {/* FDS CONCEPTS */}
      <section className="mt-6 rounded-2xl border border-border/70 bg-card/50 p-5 sm:p-6">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Behind Plant Pal
          </p>

          <h2 className="mt-1 font-display text-xl font-semibold">
            FDS Concepts Used
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            The data structures powering this application.
          </p>
        </div>

        <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {concepts.map(({ name, note }) => (
            <div
              key={name}
              className="group rounded-2xl border border-border/60 bg-background/50 p-4 transition-all hover:border-primary/20 hover:bg-primary/5"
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
