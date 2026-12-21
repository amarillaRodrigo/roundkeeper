import type { StrengthSessionState, TimedSessionState } from "./session";

export interface SessionSnapshot {
  version: 2;
  timedSession: TimedSessionState | null;
  strengthSession: StrengthSessionState | null;
}

export function serializeSessionSnapshot(
  timedSession: TimedSessionState | null,
  strengthSession: StrengthSessionState | null,
): string {
  const snapshot: SessionSnapshot = {
    version: 2,
    timedSession,
    strengthSession,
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
      candidate.version !== 2 ||
      !("timedSession" in candidate) ||
      !("strengthSession" in candidate)
    ) {
      return null;
    }

    return candidate as unknown as SessionSnapshot;
  } catch {
    return null;
  }
}
