import { Link, useRouterState } from "@tanstack/react-router";
import { CalendarClock, Droplets, History, LayoutDashboard, Leaf, Menu, Plus, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const links = [
  { to: "/" as const, label: "Dashboard", icon: LayoutDashboard },
  { to: "/plants" as const, label: "My Plants", icon: Leaf },
  { to: "/schedule" as const, label: "Watering Schedule", icon: CalendarClock },
  { to: "/history" as const, label: "Watering History", icon: History },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const path = useRouterState({ select: (state) => state.location.pathname });
  return (
    <div className="min-h-screen bg-background font-body text-foreground">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true"><div className="ambient-left" /><div className="ambient-right" /></div>
      <div className="relative mx-auto flex min-h-screen max-w-[1440px]">
        <aside className={`${open ? "flex" : "hidden"} fixed inset-0 z-40 w-full flex-col bg-background p-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:bg-transparent`}>
          <div className="mb-7 flex items-center gap-3 px-2">
            <div className="grid size-10 place-items-center rounded-xl bg-primary/15 text-primary"><Droplets className="size-5" /></div>
            <div><p className="font-display text-base font-semibold leading-tight">Plant Timer</p><p className="text-xs text-muted-foreground">Watering system</p></div>
            <Button variant="ghost" size="icon" className="ml-auto lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X /></Button>
          </div>
          <Button asChild className="w-full justify-center rounded-xl"><Link to="/plants/new" onClick={() => setOpen(false)}><Plus /> Add Plant</Link></Button>
          <nav className="mt-5 flex flex-col gap-1" aria-label="Main navigation">
            {links.map(({ to, label, icon: Icon }) => <Link key={to} to={to} onClick={() => setOpen(false)} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${path === to ? "bg-card/80 text-primary shadow-xs ring-1 ring-border" : "text-muted-foreground hover:bg-card/60 hover:text-foreground"}`}><Icon className="size-4" />{label}</Link>)}
          </nav>
          <div className="mt-auto rounded-xl bg-card/60 p-4 ring-1 ring-border"><p className="text-xs font-medium">FDS · DSA project</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Array, search, sort, queue, priority queue and stack.</p></div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="flex h-16 items-center justify-between border-b border-border/70 px-5 lg:hidden"><Button variant="ghost" size="icon" onClick={() => setOpen(true)} aria-label="Open menu"><Menu /></Button><span className="font-display font-semibold">Plant Timer</span><Button asChild size="icon"><Link to="/plants/new" aria-label="Add plant"><Plus /></Link></Button></header>
          <main className="p-5 sm:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, action = true }: { title: string; description: string; action?: boolean }) {
  return <header className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">Plant Watering Timer</p><h1 className="font-display text-3xl font-semibold">{title}</h1><p className="mt-1 text-sm text-muted-foreground">{description}</p></div>{action && <Button asChild className="rounded-xl"><Link to="/plants/new"><Plus /> Add Plant</Link></Button>}</header>;
}
