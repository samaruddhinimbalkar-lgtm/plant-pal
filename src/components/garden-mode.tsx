import { useMemo, useState } from "react";
import { Flower2, Leaf, Sparkles, X } from "lucide-react";
import {
  formatTime,
  isToday,
  usePlants,
} from "@/lib/plants";

export function GardenMode() {
  const { plants } = usePlants();

  const [enabled, setEnabled] = useState(false);

  const todayPlants = plants.filter((plant) =>
    isToday(plant.nextDate)
  );

  const gardenMessage = useMemo(() => {
    if (!plants.length) {
      return "Your garden is waiting for its first plant 🌱";
    }

    if (todayPlants.length > 0) {
      return `${todayPlants.length} plant${
        todayPlants.length === 1 ? "" : "s"
      } need watering today.`;
    }

    return "Your garden is looking calm and well scheduled 🌿";
  }, [plants.length, todayPlants.length]);

  return (
    <>
      {/* Garden Mode button */}
      <section className="glass-card mt-5 overflow-hidden p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid size-11 place-items-center rounded-2xl bg-primary/10">
              <Flower2 className="size-5 text-primary" />
            </div>

            <div>
              <h2 className="font-display text-xl font-semibold">
                Garden Mode
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Turn your dashboard into a visual garden.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEnabled(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Sparkles className="size-4" />
            Open Garden
          </button>
        </div>
      </section>

      {/* Full garden view */}
      {enabled && (
        <section className="fixed inset-0 z-50 overflow-y-auto bg-background/95 p-4 backdrop-blur-md sm:p-8">
          <div className="mx-auto max-w-6xl">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Leaf className="size-6 text-primary" />

                  <h1 className="font-display text-3xl font-semibold">
                    My Garden
                  </h1>
                </div>

                <p className="mt-1 text-sm text-muted-foreground">
                  {gardenMessage}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEnabled(false)}
                className="grid size-10 place-items-center rounded-xl border border-border bg-card hover:bg-secondary"
                aria-label="Close garden mode"
              >
                <X className="size-5" />
              </button>
            </div>

            {/* Garden summary */}
            <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl bg-card/80 p-4 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">
                  Plants
                </p>

                <p className="mt-1 text-2xl font-semibold">
                  {plants.length}
                </p>
              </div>

              <div className="rounded-2xl bg-card/80 p-4 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">
                  Today
                </p>

                <p className="mt-1 text-2xl font-semibold">
                  {todayPlants.length}
                </p>
              </div>

              <div className="rounded-2xl bg-card/80 p-4 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">
                  Scheduled
                </p>

                <p className="mt-1 text-2xl font-semibold">
                  {plants.length}
                </p>
              </div>

              <div className="rounded-2xl bg-card/80 p-4 ring-1 ring-border">
                <p className="text-xs text-muted-foreground">
                  Garden status
                </p>

                <p className="mt-1 text-sm font-semibold text-primary">
                  {todayPlants.length
                    ? "Needs attention"
                    : "On schedule"}
                </p>
              </div>
            </div>

            {/* Plant garden */}
            {plants.length ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {plants.map((plant, index) => {
                  const dueToday = isToday(
                    plant.nextDate
                  );

                  return (
                    <article
                      key={plant.id}
                      className="group relative overflow-hidden rounded-3xl bg-card/80 p-5 shadow-sm ring-1 ring-border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                    >
                      {/* Decorative leaves */}
                      <div className="pointer-events-none absolute -right-5 -top-5 opacity-10">
                        <Leaf className="size-28 rotate-12" />
                      </div>

                      <div className="relative">
                        {/* Plant icon */}
                        <div className="mb-4 flex items-center justify-between">
                          <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-3xl">
                            {index % 4 === 0
                              ? "🌱"
                              : index % 4 === 1
                              ? "🪴"
                              : index % 4 === 2
                              ? "🌿"
                              : "🌵"}
                          </div>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              dueToday
                                ? "bg-primary/15 text-primary"
                                : "bg-secondary text-muted-foreground"
                            }`}
                          >
                            {dueToday
                              ? "Due today"
                              : "Scheduled"}
                          </span>
                        </div>

                        <h3 className="font-display text-xl font-semibold">
                          {plant.name}
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                          {plant.type}
                        </p>

                        <div className="mt-4 rounded-xl bg-background/60 p-3">
                          <p className="text-xs text-muted-foreground">
                            Next watering
                          </p>

                          <p className="mt-1 font-semibold">
                            {formatTime(
                              plant.nextTime
                            )}
                          </p>

                          <p className="mt-1 text-xs text-muted-foreground">
                            {plant.nextDate}
                          </p>
                        </div>

                        <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                          <Leaf className="size-3.5 text-primary" />

                          <span>
                            Every {plant.frequency} days
                          </span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl bg-card/80 p-10 text-center ring-1 ring-border">
                <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-primary/10">
                  <Leaf className="size-8 text-primary" />
                </div>

                <h2 className="mt-4 font-display text-xl font-semibold">
                  Your garden is empty
                </h2>

                <p className="mt-2 text-sm text-muted-foreground">
                  Add a plant to see it appear in Garden Mode.
                </p>
              </div>
            )}

            {/* Bottom message */}
            <div className="mt-6 rounded-2xl bg-primary/10 p-5 text-center">
              <p className="font-display text-lg font-semibold">
                🌿 Every plant has its own schedule.
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Plant Pal keeps your watering tasks organized
                in one place.
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
