const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "") ?? "";
const REQUEST_TIMEOUT_MS = 8_000;

interface HealthResponse {
  status: string;
}

interface BoxingPhase {
  kind: "work" | "rest";
  label: string;
  duration_seconds: number;
  round_number: number;
}

interface BoxingPlan {
  kind: "boxing";
  rounds: number;
  work_duration_seconds: number;
  rest_duration_seconds: number;
  phases: BoxingPhase[];
}

interface WeightsPlan {
  kind: "weights";
  exercise_name: string;
  set_count: number;
  rest_duration_seconds: number;
  rest_phase: {
    kind: "rest";
    duration_seconds: number;
  };
}

export interface ApiCheckResult {
  health: HealthResponse;
  boxing: BoxingPlan;
  weights: WeightsPlan;
}

export async function getJson<T>(path: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`${path} respondió HTTP ${response.status}`);
    }
    return (await response.json()) as T;
  } catch (error) {
    if (controller.signal.aborted) {
      throw new Error(`Tiempo de espera agotado al consultar ${API_BASE_URL}${path}.`);
    }
    if (error instanceof Error && error.message.includes("HTTP ")) {
      throw error;
    }
    throw new Error(
      `No se pudo conectar a ${API_BASE_URL}. Comprueba Docker y el acceso a la red local.`,
    );
  } finally {
    clearTimeout(timeoutId);
  }
}

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

export async function checkApi(): Promise<ApiCheckResult> {
  if (!API_BASE_URL) {
    throw new Error("Falta configurar EXPO_PUBLIC_API_URL en mobile/.env.local.");
  }

  const [health, boxing, weights] = await Promise.all([
    getJson<HealthResponse>("/health"),
    getJson<BoxingPlan>("/workouts/pilot/v5-monday-double-end"),
    getJson<WeightsPlan>("/workouts/pilot/v5-monday-incline-press"),
  ]);

  if (health.status !== "ok") {
    throw new Error("La API respondió, pero su estado no es correcto.");
  }

  return { health, boxing, weights };
}
