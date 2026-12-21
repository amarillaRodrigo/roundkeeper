import { getApiBaseUrl, getJson } from "./api";
import type { CatalogDay, DaySummary } from "./workoutTypes";

function ensureConfigured(): void {
  if (!getApiBaseUrl()) {
    throw new Error("Falta configurar EXPO_PUBLIC_API_URL en mobile/.env.local.");
  }
}

export async function fetchCatalog(): Promise<DaySummary[]> {
  ensureConfigured();
  return getJson<DaySummary[]>("/workouts/catalog");
}

export async function fetchCatalogDay(dayId: string): Promise<CatalogDay> {
  ensureConfigured();
  return getJson<CatalogDay>(`/workouts/catalog/${encodeURIComponent(dayId)}`);
}
