import type { BoxingSessionState, WeightsSessionState } from "./session";

export interface SessionSnapshot {
  version: 1;
  boxingSession: BoxingSessionState | null;
  weightsSession: WeightsSessionState | null;
}

export function serializeSessionSnapshot(
  boxingSession: BoxingSessionState | null,
  weightsSession: WeightsSessionState | null,
): string {
  const snapshot: SessionSnapshot = {
    version: 1,
    boxingSession,
    weightsSession,
  };
  return JSON.stringify(snapshot);
}

export function parseSessionSnapshot(value: string | null): SessionSnapshot | null {
  if (!value) return null;

  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== "object" || parsed === null) return null;

    const candidate = parsed as Record<string, unknown>;
    if (
      candidate.version !== 1 ||
      !("boxingSession" in candidate) ||
      !("weightsSession" in candidate)
    ) {
      return null;
    }

    return candidate as unknown as SessionSnapshot;
  } catch {
    return null;
  }
}
