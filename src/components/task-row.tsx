import { Droplets } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDate, formatTime, statusFor, type Plant } from "@/lib/plants";

export function TaskRow({ plant, onWater }: { plant: Plant; onWater?: () => void }) {
  const status = statusFor(plant);
  return <div className="flex flex-wrap items-center gap-3 rounded-xl bg-card/70 p-3 ring-1 ring-border">
    <div className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-primary"><Droplets className="size-4" /></div>
    <div className="min-w-40 flex-1"><p className="truncate text-sm font-semibold">{plant.name}</p><p className="text-xs text-muted-foreground">{formatDate(plant.nextDate)} · {formatTime(plant.nextTime)}</p></div>
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${status === "Scheduled" ? "bg-secondary text-secondary-foreground" : "bg-warning/15 text-warning"}`}>{status}</span>
    {onWater && <Button size="sm" variant="outline" className="rounded-lg" onClick={onWater}><Droplets /> Mark as Watered</Button>}
  </div>;
}

export function EmptyState({ title, message }: { title: string; message: string }) {
  return <div className="rounded-2xl border border-dashed border-border bg-card/35 px-6 py-14 text-center"><div className="mx-auto grid size-12 place-items-center rounded-full bg-primary/15 text-primary"><LeafIcon /></div><h2 className="mt-4 font-display text-xl font-semibold">{title}</h2><p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">{message}</p></div>;
}
function LeafIcon() { return <span className="text-xl" aria-hidden="true">❧</span>; }
