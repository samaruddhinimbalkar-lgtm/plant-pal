import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlantInput } from "@/lib/plants";

const frequencies = [1, 2, 3, 5, 7, 14];
const hours = Array.from({ length: 12 }, (_, i) => i + 1);
const minutes = Array.from({ length: 60 }, (_, i) => i);
const empty: PlantInput = { name: "", type: "", frequency: 7, nextDate: "", nextTime: "" };

const selectClass = "h-9 rounded-md border border-input bg-transparent px-2 text-sm shadow-xs";

export function PlantForm({ initial = empty, onSave, submitLabel = "Save Plant" }: { initial?: PlantInput; onSave: (plant: PlantInput) => void; submitLabel?: string }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const update = (key: keyof PlantInput, value: string | number) => setForm((v) => ({ ...v, [key]: value }));
  const cancel = () => navigate({ to: "/plants" });

  return (
    <form className="glass-card mx-auto max-w-2xl p-5 sm:p-7" onSubmit={(event) => {
      event.preventDefault();
      if (!form.name.trim() || !form.type.trim() || !form.frequency || !form.nextDate || !form.nextTime) {
        setError("Please complete every field before saving.");
        return;
      }
      onSave({ ...form, name: form.name.trim(), type: form.type.trim() });
      navigate({ to: "/plants" });
    }}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Plant Name" htmlFor="plant-name">
          <Input id="plant-name" value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="e.g. Monstera" />
        </Field>
        <Field label="Plant Type" htmlFor="plant-type">
          <Input id="plant-type" value={form.type} onChange={(e) => update("type", e.target.value)} placeholder="e.g. Tropical foliage" />
        </Field>
        <Field label="Watering Frequency" htmlFor="plant-frequency">
          <select id="plant-frequency" className={`${selectClass} w-full px-3`} value={form.frequency} onChange={(e) => update("frequency", Number(e.target.value))}>
            {frequencies.map((days) => <option key={days} value={days}>Every {days} {days === 1 ? "day" : "days"}</option>)}
          </select>
        </Field>
        <Field label="Next Watering Date" htmlFor="plant-date">
          <Input id="plant-date" type="date" value={form.nextDate} onChange={(e) => update("nextDate", e.target.value)} />
        </Field>
        <Field label="Next Watering Time" htmlFor="plant-time-hour">
          <TimePicker value={form.nextTime} onChange={(time) => update("nextTime", time)} />
        </Field>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="mt-7 flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={cancel}>Cancel</Button>
        <Button type="submit" className="rounded-xl"><Save /> {submitLabel}</Button>
      </div>
    </form>
  );
}

function TimePicker({ value, onChange }: { value: string; onChange: (time: string) => void }) {
  const [h = "", m = ""] = value.split(":");
  const hour24 = h === "" ? null : Number(h);
  const hour12 = hour24 === null ? "" : hour24 % 12 || 12;
  const minute = m === "" ? "" : Number(m);
  const period = hour24 === null ? "" : hour24 < 12 ? "AM" : "PM";

  const emit = (nextHour12: number | "", nextMinute: number | "", nextPeriod: string) => {
    if (nextHour12 === "" || nextMinute === "" || !nextPeriod) return;
    const base = nextHour12 % 12;
    const hour24Next = nextPeriod === "PM" ? base + 12 : base;
    onChange(`${String(hour24Next).padStart(2, "0")}:${String(nextMinute).padStart(2, "0")}`);
  };

  return (
    <div className="flex items-center gap-2">
      <select id="plant-time-hour" aria-label="Hour" className={selectClass} value={hour12} onChange={(e) => emit(Number(e.target.value), minute === "" ? 0 : minute, period || "AM")}>
        <option value="" disabled>HH</option>
        {hours.map((hour) => <option key={hour} value={hour}>{String(hour).padStart(2, "0")}</option>)}
      </select>
      <span className="text-muted-foreground">:</span>
      <select aria-label="Minutes" className={selectClass} value={minute} onChange={(e) => emit(hour12 === "" ? 9 : hour12, Number(e.target.value), period || "AM")}>
        <option value="" disabled>MM</option>
        {minutes.map((min) => <option key={min} value={min}>{String(min).padStart(2, "0")}</option>)}
      </select>
      <select aria-label="AM or PM" className={selectClass} value={period} onChange={(e) => emit(hour12 === "" ? 9 : hour12, minute === "" ? 0 : minute, e.target.value)}>
        <option value="" disabled>AM/PM</option>
        <option value="AM">AM</option>
        <option value="PM">PM</option>
      </select>
    </div>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return <div className="space-y-2 text-sm font-medium"><label htmlFor={htmlFor}>{label}</label>{children}</div>;
}
