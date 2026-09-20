import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { EmptyState, TaskRow } from "@/components/task-row";
import { isToday, isTomorrow, usePlants, wateringQueue } from "@/lib/plants";

export const Route = createFileRoute("/schedule")({
  head: () => ({
    meta: [
      { title: "Watering Schedule — Plant Watering Timer System" },
      { name: "description", content: "View chronological watering tasks and mark plants as watered." },
      { property: "og:title", content: "Watering Schedule" },
      { property: "og:description", content: "Today, tomorrow, and upcoming plant watering tasks." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SchedulePage,
});

function SchedulePage() {
  const { plants, markWatered } = usePlants();
  // Queue built from the plant records themselves, ordered by next watering date/time.
  const queue = wateringQueue(plants);

  const groups = [
    { title: "Today", items: queue.filter((p) => isToday(p.nextDate)) },
    { title: "Tomorrow", items: queue.filter((p) => isTomorrow(p.nextDate)) },
    { title: "Upcoming", items: queue.filter((p) => !isToday(p.nextDate) && !isTomorrow(p.nextDate)) },
  ];

  return (
    <>
      <PageHeader title="Watering Schedule" description="Tasks are arranged chronologically, earliest first." />

      <div className="mb-5 grid gap-3 sm:grid-cols-2">
        <p className="rounded-xl bg-card/70 p-4 text-sm text-muted-foreground ring-1 ring-border">
          <span className="font-semibold text-foreground">Queue:</span> watering tasks are processed according to their scheduled order.
        </p>
        <p className="rounded-xl bg-card/70 p-4 text-sm text-muted-foreground ring-1 ring-border">
          <span className="font-semibold text-foreground">Priority Queue:</span> the watering task with the earliest next watering date and time gets the highest priority.
        </p>
      </div>

      {!plants.length ? (
        <EmptyState title="No watering tasks" message="Add a plant and its next watering task will appear here." />
      ) : (
        <>
          <section className="glass-card mb-5 p-5">
            <h2 className="mb-4 font-display text-xl font-semibold">Priority order</h2>
            <ol className="space-y-2">
              {queue.map((plant, index) => (
                <li key={plant.id} className="flex items-center gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <TaskRow plant={plant} onWater={() => markWatered(plant.id)} />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <div className="space-y-5">
            {groups.map((group) => (
              <section key={group.title} className="glass-card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold">{group.title}</h2>
                  <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{group.items.length} tasks</span>
                </div>
                {group.items.length ? (
                  <div className="space-y-2">
                    {group.items.map((plant) => (
                      <TaskRow key={plant.id} plant={plant} onWater={() => markWatered(plant.id)} />
                    ))}
                  </div>
                ) : (
                  <p className="py-5 text-center text-sm text-muted-foreground">No tasks in this group.</p>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
