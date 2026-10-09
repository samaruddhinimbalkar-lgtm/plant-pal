import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { EmptyState, TaskRow } from "@/components/task-row";
import {
  isToday,
  isTomorrow,
  usePlants,
  wateringQueue,
} from "@/lib/plants";

export const Route = createFileRoute("/schedule")({
  head: () => ({
    meta: [
      { title: "Watering Schedule — Plant Watering Timer System" },
      {
        name: "description",
        content: "View chronological watering tasks and mark plants as watered.",
      },
      { property: "og:title", content: "Watering Schedule" },
      {
        property: "og:description",
        content: "Today, tomorrow, and upcoming plant watering tasks.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SchedulePage,
});

function isBeforeToday(dateString: string) {
  const [year = 0, month = 1, day = 1] = dateString.split("-").map(Number);

  const date = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  return date < today;
}

function SchedulePage() {
  const { plants, markWatered } = usePlants();

  const queue = wateringQueue(plants);

  const overdue = queue.filter((plant) =>
    isBeforeToday(plant.nextDate)
  );

  const today = queue.filter((plant) =>
    isToday(plant.nextDate)
  );

  const tomorrow = queue.filter((plant) =>
    isTomorrow(plant.nextDate)
  );

  const upcoming = queue.filter(
    (plant) =>
      !isBeforeToday(plant.nextDate) &&
      !isToday(plant.nextDate) &&
      !isTomorrow(plant.nextDate)
  );

  const groups = [
    {
      title: "⚠️ Overdue",
      items: overdue,
      description: "These watering tasks were missed.",
    },
    {
      title: "🌱 Today",
      items: today,
      description: "Plants that need watering today.",
    },
    {
      title: "🌤️ Tomorrow",
      items: tomorrow,
      description: "Plants scheduled for tomorrow.",
    },
    {
      title: "📅 Upcoming",
      items: upcoming,
      description: "Future watering tasks.",
    },
  ];

  return (
    <>
      <PageHeader
        title="Watering Schedule"
        description="Tasks are arranged chronologically using a priority queue."
      />

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <p className="rounded-xl bg-card/70 p-4 text-sm text-muted-foreground ring-1 ring-border">
          <span className="font-semibold text-foreground">
            Queue:
          </span>{" "}
          watering tasks are processed according to their scheduled order.
        </p>

        <p className="rounded-xl bg-card/70 p-4 text-sm text-muted-foreground ring-1 ring-border">
          <span className="font-semibold text-foreground">
            Priority Queue:
          </span>{" "}
          the task with the earliest watering date and time gets the
          highest priority.
        </p>
      </div>

      {!plants.length ? (
        <EmptyState
          title="No watering tasks"
          message="Add a plant and its next watering task will appear here."
        />
      ) : (
        <>
          <section className="glass-card mb-5 p-5">
            <h2 className="mb-4 font-display text-xl font-semibold">
              Priority Order
            </h2>

            <ol className="space-y-2">
              {queue.map((plant, index) => (
                <li
                  key={plant.id}
                  className="flex items-center gap-3"
                >
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <TaskRow
                      plant={plant}
                      onWater={() => markWatered(plant.id)}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="space-y-5">
            {groups.map((group) => (
              <section
                key={group.title}
                className="glass-card p-5"
              >
                <div className="mb-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-xl font-semibold">
                      {group.title}
                    </h2>

                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                      {group.items.length} tasks
                    </span>
                  </div>

                  <p className="mt-1 text-sm text-muted-foreground">
                    {group.description}
                  </p>
                </div>

                {group.items.length ? (
                  <div className="space-y-2">
                    {group.items.map((plant) => (
                      <TaskRow
                        key={plant.id}
                        plant={plant}
                        onWater={() => markWatered(plant.id)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="py-5 text-center text-sm text-muted-foreground">
                    No tasks in this group.
                  </p>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
