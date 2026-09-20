import { createFileRoute } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, CalendarDays, Clock3 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/task-row";
import { formatTime, usePlants } from "@/lib/plants";

export const Route = createFileRoute("/calendar")({
  head: () => ({
    meta: [
      {
        title: "Calendar — Plant Watering Timer System",
      },
      {
        name: "description",
        content:
          "View plant watering tasks on a monthly calendar.",
      },
    ],
  }),
  component: CalendarPage,
});

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function CalendarPage() {
  const { plants } = usePlants();

  const [currentMonth, setCurrentMonth] = useState(() => {
    const today = new Date();

    return new Date(
      today.getFullYear(),
      today.getMonth(),
      1
    );
  });

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();

    return dateKey(today);
  });

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();

  const monthName = currentMonth.toLocaleDateString(
    "en-US",
    {
      month: "long",
      year: "numeric",
    }
  );

  const firstDay = new Date(year, month, 1).getDay();

  const daysInMonth = new Date(
    year,
    month + 1,
    0
  ).getDate();

  const calendarDays = useMemo(() => {
    const days: (Date | null)[] = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  }, [year, month, firstDay, daysInMonth]);

  const selectedPlants = plants
    .filter((plant) => plant.nextDate === selectedDate)
    .sort((a, b) =>
      a.nextTime.localeCompare(b.nextTime)
    );

  const goPreviousMonth = () => {
    setCurrentMonth(
      new Date(year, month - 1, 1)
    );
  };

  const goNextMonth = () => {
    setCurrentMonth(
      new Date(year, month + 1, 1)
    );
  };

  const goToday = () => {
    const today = new Date();

    setCurrentMonth(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1
      )
    );

    setSelectedDate(dateKey(today));
  };

  return (
    <>
      <PageHeader
        title="Watering Calendar"
        description="See your plant watering schedule visually by date."
      />

      <section className="glass-card p-4 sm:p-5">
        {/* Calendar header */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-5 text-primary" />

            <h2 className="font-display text-xl font-semibold">
              {monthName}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPreviousMonth}
              className="grid size-9 place-items-center rounded-lg border border-border bg-card hover:bg-secondary"
              aria-label="Previous month"
            >
              <ChevronLeft className="size-4" />
            </button>

            <button
              type="button"
              onClick={goToday}
              className="rounded-lg border border-border bg-card px-3 py-2 text-xs font-semibold hover:bg-secondary"
            >
              Today
            </button>

            <button
              type="button"
              onClick={goNextMonth}
              className="grid size-9 place-items-center rounded-lg border border-border bg-card hover:bg-secondary"
              aria-label="Next month"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>

        {/* Week days */}
        <div className="grid grid-cols-7 border-b border-border">
          {[
            "Sun",
            "Mon",
            "Tue",
            "Wed",
            "Thu",
            "Fri",
            "Sat",
          ].map((day) => (
            <div
              key={day}
              className="p-2 text-center text-xs font-semibold text-muted-foreground"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7">
          {calendarDays.map((date, index) => {
            if (!date) {
              return (
                <div
                  key={`empty-${index}`}
                  className="min-h-24 border-b border-r border-border bg-muted/20 sm:min-h-28"
                />
              );
            }

            const currentKey = dateKey(date);

            const dayPlants = plants
              .filter(
                (plant) =>
                  plant.nextDate === currentKey
              )
              .sort((a, b) =>
                a.nextTime.localeCompare(
                  b.nextTime
                )
              );

            const isToday =
              currentKey === dateKey(new Date());

            const isSelected =
              currentKey === selectedDate;

            return (
              <button
                key={currentKey}
                type="button"
                onClick={() =>
                  setSelectedDate(currentKey)
                }
                className={`min-h-24 border-b border-r border-border p-2 text-left transition-colors sm:min-h-28 ${
                  isSelected
                    ? "bg-primary/10"
                    : "hover:bg-secondary/60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`grid size-7 place-items-center rounded-full text-xs font-semibold ${
                      isToday
                        ? "bg-primary text-primary-foreground"
                        : ""
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  {dayPlants.length > 0 && (
                    <span className="rounded-full bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                      {dayPlants.length}
                    </span>
                  )}
                </div>

                <div className="mt-2 space-y-1">
                  {dayPlants.slice(0, 2).map((plant) => (
                    <div
                      key={plant.id}
                      className="truncate rounded-md bg-primary/10 px-1.5 py-1 text-[10px] font-medium text-primary"
                    >
                      🌱 {plant.name}
                    </div>
                  ))}

                  {dayPlants.length > 2 && (
                    <p className="text-[10px] text-muted-foreground">
                      +{dayPlants.length - 2} more
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Selected date */}
      <section className="glass-card mt-5 p-5">
        <div className="mb-4">
          <h2 className="font-display text-xl font-semibold">
            Watering on{" "}
            {new Date(
              `${selectedDate}T12:00:00`
            ).toLocaleDateString("en-US", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Plants scheduled for this date.
          </p>
        </div>

        {selectedPlants.length ? (
          <div className="space-y-2">
            {selectedPlants.map((plant) => (
              <div
                key={plant.id}
                className="flex items-center gap-3 rounded-xl bg-card/70 p-4 ring-1 ring-border"
              >
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10">
                  <Clock3 className="size-5 text-primary" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-semibold">
                    {plant.name}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {plant.type}
                  </p>
                </div>

                <span className="text-sm font-semibold text-primary">
                  {formatTime(plant.nextTime)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No watering tasks"
            message="There are no plants scheduled for this date."
          />
        )}
      </section>

      {/* FDS explanation */}
      <section className="glass-card mt-5 p-5">
        <h2 className="font-display text-lg font-semibold">
          FDS Concept
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          The calendar reads the existing plant records and
          organizes them by date. It does not create a second
          data structure or duplicate plant information.
          Each plant is displayed according to its scheduled
          watering date and time.
        </p>
      </section>
    </>
  );
}
