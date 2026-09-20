import { createFileRoute } from "@tanstack/react-router";
import { Check, History } from "lucide-react";
import { PageHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/task-row";
import { formatDate, formatTime, usePlants } from "@/lib/plants";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Watering History — Plant Watering Timer System" },
      { name: "description", content: "Review previous plant watering activity, newest first." },
      { property: "og:title", content: "Watering History" },
      { property: "og:description", content: "A newest-first record of completed plant watering activities." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  const { history } = usePlants();

  return (
    <>
      <PageHeader title="Watering History" description="Your latest watering activity appears first (LIFO)." />

      <p className="mb-5 rounded-xl bg-card/70 p-4 text-sm text-muted-foreground ring-1 ring-border">
        <span className="font-semibold text-foreground">Stack:</span> the most recently recorded watering event appears first.
      </p>

      {!history.length ? (
        <EmptyState title="No watering history yet" message="When you mark a scheduled plant as watered, the activity will be recorded here." />
      ) : (
        <section className="glass-card p-5">
          <div className="space-y-2">
            {history.map((record) => (
              <article key={record.id} className="flex items-center gap-3 rounded-xl bg-card/70 p-4 ring-1 ring-border">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                  <Check className="size-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold">{record.plantName}</h2>
                  {record.plantType && <p className="text-xs text-muted-foreground">{record.plantType}</p>}
                  <p className="text-xs text-muted-foreground">
                    {formatDate(record.date)} · {formatTime(record.time)}
                  </p>
                </div>
                <span className="flex shrink-0 items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                  <History className="size-3" />
                  {record.action}
                </span>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
