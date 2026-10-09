// Client for the C++ backend (backend/main.cpp). Enabled when VITE_CPP_API_URL is set.
import type { HistoryRecord, Plant, PlantInput } from "./plants";

export const CPP_API_URL = (import.meta.env['VITE_CPP_API_URL'] as string | undefined)?.replace(/\/$/, "") ?? "";
export const cppEnabled = CPP_API_URL !== "";

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${CPP_API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json" },
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body?.error ?? `Request failed (${res.status})`);
  return body as T;
}

export const cppApi = {
  plants: () => call<Plant[]>("/plants"),
  history: () => call<HistoryRecord[]>("/history"),
  add: (p: PlantInput) => call<Plant>("/plants", { method: "POST", body: JSON.stringify(p) }),
  update: (id: string, p: PlantInput) => call<Plant>(`/plants/${id}`, { method: "PUT", body: JSON.stringify(p) }),
  remove: (id: string) => call(`/plants/${id}`, { method: "DELETE" }),
  water: (id: string) => call(`/plants/${id}/water`, { method: "POST" }),
};
