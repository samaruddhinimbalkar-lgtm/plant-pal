import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PlantInput } from "@/lib/plants";

const frequencies = [1, 2, 3, 5, 7, 14];
const empty: PlantInput = { name: "", type: "", frequency: 7, nextDate: "", nextTime: "" };

export function PlantForm({ initial = empty, onSave }: { initial?: PlantInput; onSave: (plant: PlantInput) => void }) {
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
          <select id="plant-frequency" className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-xs" value={form.frequency} onChange={(e) => update("frequency", Number(e.target.value))}>
            {frequencies.map((days) => <option key={days} value={days}>Every {days} {days === 1 ? "day" : "days"}</option>)}
          </select>
        </Field>
        <Field label="Next Watering Date" htmlFor="plant-date">
          <Input id="plant-date" type="date" value={form.nextDate} onChange={(e) => update("nextDate", e.target.value)} />
        </Field>
        <Field label="Next Watering Time" htmlFor="plant-time">
          <Input id="plant-time" type="time" value={form.nextTime} onChange={(e) => update("nextTime", e.target.value)} />
        </Field>
      </div>
      {error && <p role="alert" className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
      <div className="mt-7 flex justify-end gap-3">
        <Button type="button" variant="ghost" onClick={cancel}>Cancel</Button>
        <Button type="submit" className="rounded-xl"><Save /> Save Plant</Button>
      </div>
    </form>
  );
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: React.ReactNode }) {
  return <div className="space-y-2 text-sm font-medium"><label htmlFor={htmlFor}>{label}</label>{children}</div>;
}
