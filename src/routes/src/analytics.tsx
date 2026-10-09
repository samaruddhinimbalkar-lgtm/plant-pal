import { createFileRoute } from "@tanstack/react-router";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Droplets,
  Flame,
  Leaf,
  ListOrdered,
  AlertTriangle,
} from "lucide-react";

import { PageHeader } from "@/components/app-shell";
import {
  formatDate,
  formatTime,
  isToday,
  statusFor,
  usePlants,
  wateringQueue,
} from "@/lib/plants";

export const Route = createFileRoute("/src/analytics")({
  head: () => ({
    meta: [
      {
        title: "Analytics — Plant Watering Timer System",
      },
      {
        name: "description",
        content:
          "View plant watering statistics, activity, consistency, and FDS concepts.",
      },
    ],
  }),
  component: AnalyticsPage,
});

function getTodayKey() {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function getLastSevenDays() {
  const days: {
    key: string;
    label: string;
    count: number;
  }[] = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();

    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - i);

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

    const label = new Intl.DateTimeFormat("en", {
      weekday: "short",
    }).format(date);

    days.push({
      key,
      label,
      count: 0,
    });
  }

  return days;
}

function AnalyticsPage() {
  const { plants, history } = usePlants();

  const todayKey = getTodayKey();

  const todayWaterings = history.filter(
    (record) => record.date === todayKey
  ).length;

  const overdueCount = plants.filter(
    (plant) => statusFor(plant) === "Due now"
  ).length;

  const dueTodayCount = plants.filter(
    (plant) => isToday(plant.nextDate)
  ).length;

  const wateredCount = history.length;

  const upcomingCount = plants.filter(
    (plant) => statusFor(plant) === "Scheduled"
  ).length;

  /*
   * Watering streak
   *
   * Counts consecutive calendar days with at least one
   * watering record, starting from today.
   */
  const wateringDates = new Set(
    history.map((record) => record.date)
  );

  let wateringStreak = 0;
  const streakDate = new Date();

  streakDate.setHours(12, 0, 0, 0);

  while (true) {
    const key = `${streakDate.getFullYear()}-${String(
      streakDate.getMonth() + 1
    ).padStart(2, "0")}-${String(
      streakDate.getDate()
    ).padStart(2, "0")}`;

    if (!wateringDates.has(key)) {
      break;
    }

    wateringStreak++;

    streakDate.setDate(streakDate.getDate() - 1);
  }

  /*
   * Last 7 days activity
   */
  const activity = getLastSevenDays();

  history.forEach((record) => {
    const day = activity.find(
      (item) => item.key === record.date
    );

    if (day) {
      day.count++;
    }
  });

  const maxActivity = Math.max(
    ...activity.map((day) => day.count),
    1
  );

  /*
   * Plant-wise watering statistics
   */
  const plantStats = plants.map((plant) => {
    const totalWatered = history.filter(
      (record) => record.plantName === plant.name
    ).length;

    return {
      plant,
      totalWatered,
    };
  });

  /*
   * Priority order
   *
   * Uses the existing wateringQueue function.
   */
  const priorityPlants = wateringQueue(plants);

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Understand your garden's watering activity and plant-care patterns."
      />

      {/* Overview */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnalyticsCard
          icon={<Leaf className="size-5" />}
          title="Total Plants"
          value={plants.length}
          description="Plants currently in your garden"
        />

        <AnalyticsCard
          icon={<Droplets className="size-5" />}
          title="Total Waterings"
          value={wateredCount}
          description="Recorded watering activities"
        />

        <AnalyticsCard
          icon={<CalendarDays className="size-5" />}
          title="Due Today"
          value={dueTodayCount}
          description="Plants scheduled for today"
        />

        <AnalyticsCard
          icon={<AlertTriangle className="size-5" />}
          title="Overdue"
          value={overdueCount}
          description="Plants that need attention"
        />

        <AnalyticsCard
          icon={<CheckCircle2 className="size-5" />}
          title="Watered Today"
          value={todayWaterings}
          description="Watering records created today"
        />

        <AnalyticsCard
          icon={<Flame className="size-5" />}
          title="Watering Streak"
          value={`${wateringStreak} day${
            wateringStreak === 1 ? "" : "s"
          }`}
          description="Consecutive days with watering"
        />
      </section>

      {/* Watering Activity */}
      <section className="glass-card mt-5 p-5">
        <div className="mb-5 flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <BarChart3 className="size-5" />
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold">
              Watering Activity
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Watering activity during the last 7 days.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-7 items-end gap-2">
          {activity.map((day) => {
            const height =
              day.count === 0
                ? 8
                : Math.max(
                    18,
                    (day.count / maxActivity) * 150
                  );

            return (
              <div
                key={day.key}
                className="flex min-w-0 flex-col items-center gap-2"
              >
                <span className="text-xs font-medium text-muted-foreground">
                  {day.count}
                </span>

                <div className="flex h-40 w-full items-end justify-center">
                  <div
                    className="w-full max-w-10 rounded-t-xl bg-primary/70 transition-all"
                    style={{
                      height: `${height}px`,
                    }}
                    title={`${day.count} watering${
                      day.count === 1 ? "" : "s"
                    }`}
                  />
                </div>

                <span className="text-xs text-muted-foreground">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Watering Status */}
      <section className="glass-card mt-5 p-5">
        <div className="mb-5 flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Clock3 className="size-5" />
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold">
              Watering Status
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Current status of your active plants.
            </p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <StatusCard
            label="Watered"
            value={wateredCount}
            icon={<CheckCircle2 className="size-4" />}
          />

          <StatusCard
            label="Due Today"
            value={dueTodayCount}
            icon={<CalendarDays className="size-4" />}
          />

          <StatusCard
            label="Upcoming"
            value={upcomingCount}
            icon={<Clock3 className="size-4" />}
          />

          <StatusCard
            label="Overdue"
            value={overdueCount}
            icon={<AlertTriangle className="size-4" />}
          />
        </div>
      </section>

      {/* Plant-wise Analytics */}
      <section className="glass-card mt-5 p-5">
        <div className="mb-5 flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Leaf className="size-5" />
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold">
              Plant-wise Analytics
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Watering information for each active plant.
            </p>
          </div>
        </div>

        {plantStats.length ? (
          <div className="space-y-3">
            {plantStats.map(
              ({ plant, totalWatered }) => (
                <div
                  key={plant.id}
                  className="rounded-2xl bg-card/70 p-4 ring-1 ring-border"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div className="min-w-0">
                      <h3 className="font-semibold">
                        {plant.name}
                      </h3>

                      <p className="text-sm text-muted-foreground">
                        {plant.type}
                      </p>
                    </div>

                    <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <p className="text-xs text-muted-foreground">
                          Total Watered
                        </p>

                        <p className="font-semibold">
                          {totalWatered}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Frequency
                        </p>

                        <p className="font-semibold">
                          Every {plant.frequency} days
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Next Watering
                        </p>

                        <p className="font-semibold">
                          {formatDate(plant.nextDate)}
                        </p>

                        <p className="text-xs text-muted-foreground">
                          {formatTime(plant.nextTime)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs text-muted-foreground">
                          Status
                        </p>

                        <p className="font-semibold">
                          {statusFor(plant)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            )}
          </div>
        ) : (
          <EmptyAnalyticsState message="Add a plant to see plant-wise analytics." />
        )}
      </section>

      {/* Watering Consistency */}
      <section className="glass-card mt-5 p-5">
        <div className="mb-5 flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <Flame className="size-5" />
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold">
              Watering Consistency
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Your watering activity is calculated from real
              history records.
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-card/70 p-5 ring-1 ring-border">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Current streak
              </p>

              <p className="mt-1 font-display text-3xl font-bold">
                🔥 {wateringStreak} day
                {wateringStreak === 1 ? "" : "s"}
              </p>
            </div>

            <p className="max-w-md text-sm text-muted-foreground">
              A day counts toward the streak when at least one
              watering record exists for that calendar day.
            </p>
          </div>
        </div>
      </section>

      {/* Priority Queue */}
      <section className="glass-card mt-5 p-5">
        <div className="mb-5 flex items-start gap-3">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
            <ListOrdered className="size-5" />
          </div>

          <div>
            <h2 className="font-display text-xl font-semibold">
              Watering Priority
            </h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Plants are ordered using the existing priority
              queue.
            </p>
          </div>
        </div>

        {priorityPlants.length ? (
          <ol className="space-y-2">
            {priorityPlants.map((plant, index) => (
              <li
                key={plant.id}
                className="flex items-center gap-3 rounded-xl bg-card/70 p-3 ring-1 ring-border"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                  {index + 1}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {plant.name}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {formatDate(plant.nextDate)} •{" "}
                    {formatTime(plant.nextTime)}
                  </p>
                </div>

                <span className="hidden text-xs text-muted-foreground sm:block">
                  {statusFor(plant)}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <EmptyAnalyticsState message="Add plants to see priority order." />
        )}
      </section>

      {/* FDS Concepts */}
      <section className="glass-card mt-5 p-5">
        <div className="mb-5">
          <h2 className="font-display text-xl font-semibold">
            FDS Concepts Used in Analytics
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            This page demonstrates how data structures and
            algorithms are used in the Plant Pal project.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <FdsCard
            title="Array / Vector"
            description="Stores plant and watering-history records."
          />

          <FdsCard
            title="Searching"
            description="Used to find and analyze specific plant records."
          />

          <FdsCard
            title="Sorting"
            description="Arranges plants and analytical information."
          />

          <FdsCard
            title="Queue"
            description="Manages watering tasks in scheduled order."
          />

          <FdsCard
            title="Priority Queue"
            description="Gives earlier watering tasks higher priority."
          />

          <FdsCard
            title="Stack"
            description="Watering history follows the LIFO concept."
          />
        </div>
      </section>
    </>
  );
}

/* ---------------- COMPONENTS ---------------- */

function AnalyticsCard({
  icon,
  title,
  value,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  description: string;
}) {
  return (
    <div className="glass-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">
            {title}
          </p>

          <p className="mt-2 font-display text-3xl font-bold">
            {value}
          </p>
        </div>

        <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
          {icon}
        </div>
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function StatusCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-card/70 p-4 ring-1 ring-border">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>

      <p className="mt-2 font-display text-2xl font-bold">
        {value}
      </p>
    </div>
  );
}

function FdsCard({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl bg-card/70 p-4 ring-1 ring-border">
      <h3 className="font-semibold">{title}</h3>

      <p className="mt-1 text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

function EmptyAnalyticsState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="rounded-2xl bg-card/70 p-6 text-center text-sm text-muted-foreground ring-1 ring-border">
      {message}
    </div>
  );
}
