import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Pencil,
  Search,
  Trash2,
  Sprout,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/task-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatDate,
  formatTime,
  plantDateTime,
  usePlants,
  type Plant,
} from "@/lib/plants";

export const Route = createFileRoute("/plants/")({
  head: () => ({
    meta: [
      {
        title: "My Plants — Plant Watering Timer System",
      },
      {
        name: "description",
        content:
          "Search, sort, edit, and manage saved plant records.",
      },
      {
        property: "og:title",
        content: "My Plants",
      },
      {
        property: "og:description",
        content:
          "A clear collection of saved plants and watering details.",
      },
      {
        property: "og:type",
        content: "website",
      },
      {
        name: "twitter:card",
        content: "summary_large_image",
      },
    ],
  }),
  component: PlantsPage,
});

function getUrgency(plant: Plant) {
  const now = new Date();
  const due = plantDateTime(plant);

  const startToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const startTomorrow = new Date(startToday);
  startTomorrow.setDate(startTomorrow.getDate() + 1);

  const startDayAfterTomorrow = new Date(startToday);
  startDayAfterTomorrow.setDate(
    startDayAfterTomorrow.getDate() + 2
  );

  if (due < startToday) {
    return {
      label: "Overdue",
      icon: AlertTriangle,
      className:
        "bg-destructive/10 text-destructive ring-destructive/20",
    };
  }

  if (due < startTomorrow) {
    return {
      label: due <= now ? "Due now" : "Today",
      icon: Clock3,
      className:
        "bg-primary/10 text-primary ring-primary/20",
    };
  }

  if (due < startDayAfterTomorrow) {
    return {
      label: "Tomorrow",
      icon: CalendarDays,
      className:
        "bg-secondary text-secondary-foreground ring-border",
    };
  }

  return {
    label: "Upcoming",
    icon: CheckCircle2,
    className:
      "bg-muted text-muted-foreground ring-border",
  };
}

function getCountdown(plant: Plant, now: Date) {
  const due = plantDateTime(plant);
  const difference = due.getTime() - now.getTime();

  if (difference <= 0) {
    return "Watering due";
  }

  const totalMinutes = Math.floor(
    difference / (1000 * 60)
  );

  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor(
    (totalMinutes % (60 * 24)) / 60
  );
  const minutes = totalMinutes % 60;

  if (days > 0) {
    return `${days}d ${hours}h remaining`;
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m remaining`;
  }

  return `${minutes}m remaining`;
}

/*
 * Simple schedule-based Plant Health Score.
 *
 * This is NOT an AI or biological diagnosis.
 * It only represents how close the plant is to its
 * scheduled watering time.
 */
function getHealthScore(plant: Plant, now: Date) {
  const due = plantDateTime(plant);
  const difference = due.getTime() - now.getTime();

  const oneDay = 24 * 60 * 60 * 1000;

  // Future watering
  if (difference > oneDay) {
    return {
      score: 95,
      label: "Healthy",
      className: "text-primary",
      barClassName: "bg-primary",
    };
  }

  // Tomorrow / less than one day away
  if (difference > 0) {
    return {
      score: 85,
      label: "Healthy",
      className: "text-primary",
      barClassName: "bg-primary",
    };
  }

  // Due now
  if (difference >= -60 * 60 * 1000) {
    return {
      score: 75,
      label: "Needs Attention",
      className: "text-amber-600",
      barClassName: "bg-amber-500",
    };
  }

  // Overdue
  const overdueDays = Math.floor(
    Math.abs(difference) / oneDay
  );

  const score = Math.max(
    35,
    70 - overdueDays * 10
  );

  return {
    score,
    label: score >= 60 ? "Needs Attention" : "At Risk",
    className:
      score >= 60
        ? "text-amber-600"
        : "text-destructive",
    barClassName:
      score >= 60
        ? "bg-amber-500"
        : "bg-destructive",
  };
}

function PlantsPage() {
  const { plants, deletePlant } = usePlants();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("nextAsc");
  const [pendingDelete, setPendingDelete] =
    useState<Plant | null>(null);

  const [now, setNow] = useState(() => new Date());

  // Refresh countdown and health score every minute.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 60_000);

    return () => window.clearInterval(timer);
  }, []);

  const shown = useMemo(() => {
    return [...plants]
      .filter((p) =>
        `${p.name} ${p.type}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .sort((a, b) => {
        if (sort === "nameAsc") {
          return a.name.localeCompare(b.name);
        }

        if (sort === "nameDesc") {
          return b.name.localeCompare(a.name);
        }

        if (sort === "nextDesc") {
          return (
            plantDateTime(b).getTime() -
            plantDateTime(a).getTime()
          );
        }

        return (
          plantDateTime(a).getTime() -
          plantDateTime(b).getTime()
        );
      });
  }, [plants, search, sort]);

  return (
    <>
      <PageHeader
        title="My Plants"
        description="Search, sort and manage every plant in your collection."
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <label
          htmlFor="plant-search"
          className="relative flex-1"
        >
          <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />

          <Input
            id="plant-search"
            className="h-10 rounded-xl bg-card pl-9"
            placeholder="Search plants"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <select
          aria-label="Sort plants"
          className="h-10 rounded-xl border border-input bg-card px-3 text-sm"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="nameAsc">
            Plant Name A–Z
          </option>

          <option value="nameDesc">
            Plant Name Z–A
          </option>

          <option value="nextAsc">
            Next Watering — Earliest First
          </option>

          <option value="nextDesc">
            Next Watering — Latest First
          </option>
        </select>
      </div>

      {!shown.length ? (
        <EmptyState
          title={
            plants.length
              ? "No plants found"
              : "No plants yet"
          }
          message={
            plants.length
              ? "Try a different search term."
              : "Add your first plant to begin tracking its watering schedule."
          }
        />
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((plant) => {
            const urgency = getUrgency(plant);
            const UrgencyIcon = urgency.icon;
            const health = getHealthScore(plant, now);

            return (
              <article
                key={plant.id}
                className="glass-card group p-5 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* Top section */}
                <div className="flex items-start justify-between gap-3">
                  <div className="grid size-12 place-items-center rounded-2xl bg-primary/15 text-2xl text-primary">
                    🌿
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${urgency.className}`}
                  >
                    <UrgencyIcon className="size-3.5" />
                    {urgency.label}
                  </span>
                </div>

                {/* Plant information */}
                <div className="mt-4">
                  <h2 className="font-display text-xl font-semibold">
                    {plant.name}
                  </h2>

                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {plant.type}
                  </p>
                </div>

                {/* Watering countdown */}
                <div className="mt-4 rounded-xl bg-primary/5 p-3 ring-1 ring-primary/10">
                  <div className="flex items-center gap-2">
                    <Clock3 className="size-4 text-primary" />

                    <span className="text-xs font-medium text-muted-foreground">
                      Next watering
                    </span>
                  </div>

                  <p className="mt-1 text-sm font-semibold">
                    {getCountdown(plant, now)}
                  </p>
                </div>

                {/* Plant health score */}
                <div className="mt-3 rounded-xl bg-card/70 p-3 ring-1 ring-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sprout className="size-4 text-primary" />

                      <span className="text-xs font-medium text-muted-foreground">
                        Plant Health
                      </span>
                    </div>

                    <span
                      className={`text-sm font-bold ${health.className}`}
                    >
                      {health.score}%
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${health.barClassName}`}
                      style={{
                        width: `${health.score}%`,
                      }}
                    />
                  </div>

                  <p
                    className={`mt-2 text-xs font-medium ${health.className}`}
                  >
                    {health.label}
                  </p>
                </div>

                {/* Plant details */}
                <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4 text-xs">
                  <div>
                    <dt className="text-muted-foreground">
                      Frequency
                    </dt>

                    <dd className="mt-1 font-medium">
                      Every {plant.frequency} days
                    </dd>
                  </div>

                  <div>
                    <dt className="text-muted-foreground">
                      Scheduled
                    </dt>

                    <dd className="mt-1 font-medium">
                      {formatTime(plant.nextTime)}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3 rounded-lg bg-card/70 px-3 py-2 text-xs text-muted-foreground ring-1 ring-border">
                  📅 {formatDate(plant.nextDate)}
                </div>

                {/* Actions */}
                <div className="mt-4 flex gap-2">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="flex-1 rounded-lg"
                  >
                    <Link
                      to="/plants/$plantId/edit"
                      params={{ plantId: plant.id }}
                    >
                      <Pencil />
                      Edit
                    </Link>
                  </Button>

                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive"
                    onClick={() =>
                      setPendingDelete(plant)
                    }
                    aria-label={`Delete ${plant.name}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Delete confirmation */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-foreground/20 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="glass-card w-full max-w-sm p-6">
            <h2
              id="delete-title"
              className="font-display text-xl font-semibold"
            >
              Delete {pendingDelete.name}?
            </h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to delete this plant? Its
              upcoming watering task will be removed, but your
              watering history will be kept.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="ghost"
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </Button>

              <Button
                variant="destructive"
                className="rounded-xl"
                onClick={() => {
                  deletePlant(pendingDelete.id);
                  setPendingDelete(null);
                }}
              >
                <Trash2 /> Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
