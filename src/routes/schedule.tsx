import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/app-shell";
import { EmptyState, TaskRow } from "@/components/task-row";
import { isToday, isTomorrow, sortedPlants, usePlants } from "@/lib/plants";

export const Route = createFileRoute("/schedule")({
  head: () => ({ meta: [
    { title: "Watering Schedule — Plant Watering Timer System" }, { name: "description", content: "View chronological watering tasks and mark plants as watered." },
    { property: "og:title", content: "Watering Schedule" }, { property: "og:description", content: "Today, tomorrow, and upcoming plant watering tasks." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ]}), component: SchedulePage,
});
function SchedulePage(){ const {plants,markWatered}=usePlants(); const sorted=sortedPlants(plants); const groups=[{title:"Today",items:sorted.filter(p=>isToday(p.nextDate))},{title:"Tomorrow",items:sorted.filter(p=>isTomorrow(p.nextDate))},{title:"Upcoming",items:sorted.filter(p=>!isToday(p.nextDate)&&!isTomorrow(p.nextDate))}]; return <><PageHeader title="Watering Schedule" description="Tasks are arranged chronologically, like a priority queue."/>{!plants.length?<EmptyState title="No watering tasks" message="Add a plant and its next watering task will appear here."/>:<div className="space-y-5">{groups.map(group=><section key={group.title} className="glass-card p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-display text-xl font-semibold">{group.title}</h2><span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">{group.items.length} tasks</span></div>{group.items.length?<div className="space-y-2">{group.items.map(plant=><TaskRow key={plant.id} plant={plant} onWater={()=>markWatered(plant.id)}/>)}</div>:<p className="py-5 text-center text-sm text-muted-foreground">No tasks in this group.</p>}</section>)}</div>}</> }
