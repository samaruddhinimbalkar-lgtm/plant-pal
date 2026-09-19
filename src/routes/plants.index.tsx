import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/task-row";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  formatDate,
  formatTime,
  plantDateTime,
  statusFor,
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
        content: "Search, sort, edit, and manage saved plant records.",
      },
      {
        property: "og:title",
        content: "My Plants",
      },
      {
        property: "og:description",
        content: "A clear collection of saved plants and watering details.",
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

function PlantsPage() {
  const { plants, deletePlant } = usePlants();

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("nextAsc");
  const [pendingDelete, setPendingDelete] = useState<Plant | null>(null);

  const shown = useMemo(() => {
    return [...plants]
      .filter((p) =>
        `${p.name} ${p.type}`
          .toLowerCase()
          .includes(search.toLowerCase())
      )
      .sort((a, b) => {
        // Plant Name A-Z
        if (sort === "nameAsc") {
          return a.name.localeCompare(b.name);
        }

        // Plant Name Z-A
        if (sort === "nameDesc") {
          return b.name.localeCompare(a.name);
        }

        // Next Watering - Latest First
        if (sort === "nextDesc") {
          return (
            plantDateTime(b).getTime() -
            plantDateTime(a).getTime()
          );
        }

        // Next Watering - Earliest First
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
          {shown.map((plant) => (
            <article
              key={plant.id}
              className="glass-card p-5"
            >
              <div className="flex items-start justify-between">
                <div className="grid size-11 place-items-center rounded-xl bg-primary/15 text-xl text-primary">
                  ❧
                </div>

                <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground">
                  {statusFor(plant)}
                </span>
              </div>

              <h2 className="mt-4 font-display text-xl font-semibold">
                {plant.name}
              </h2>

              <p className="text-sm text-muted-foreground">
                {plant.type}
              </p>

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
                    Next watering
                  </dt>

                  <dd className="mt-1 font-medium">
                    {formatDate(plant.nextDate)} ·{" "}
                    {formatTime(plant.nextTime)}
                  </dd>
                </div>
              </dl>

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
                    <Pencil /> Edit
                  </Link>
                </Button>

                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => setPendingDelete(plant)}
                  aria-label={`Delete ${plant.name}`}
                >
                  <Trash2 />
                </Button>
              </div>
            </article>
          ))}
        </section>
      )}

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
