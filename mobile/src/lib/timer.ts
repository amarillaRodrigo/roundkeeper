import type { PhaseGuide } from "./workoutTypes";

export interface TimerPhase {
  kind: "work" | "rest";
  label: string;
  duration_seconds: number;
  round_number?: number | null;
  guide?: PhaseGuide | null;
}

export type TimerProgress =
  | {
      status: "running";
      phaseIndex: number;
      phase: TimerPhase;
      remainingSeconds: number;
      phaseEndsAtMs: number;
    }
  | {
      status: "complete";
      phaseIndex: null;
      phase: null;
      remainingSeconds: 0;
      phaseEndsAtMs: null;
    };

export function calculateProgress(
  phases: TimerPhase[],
  startedAtMs: number,
  nowMs: number,
): TimerProgress {
  if (phases.length === 0) {
    throw new Error("La sesión debe contener al menos una fase.");
  }
  if (!Number.isFinite(startedAtMs) || !Number.isFinite(nowMs)) {
    throw new Error("Las marcas de tiempo deben ser números finitos.");
  }

  const effectiveNow = Math.max(nowMs, startedAtMs);
  let phaseStartedAtMs = startedAtMs;

  for (const [phaseIndex, phase] of phases.entries()) {
    if (!Number.isInteger(phase.duration_seconds) || phase.duration_seconds <= 0) {
      throw new Error(`La fase ${phaseIndex + 1} debe tener una duración positiva.`);
    }

    const phaseEndsAtMs = phaseStartedAtMs + phase.duration_seconds * 1_000;
    if (effectiveNow < phaseEndsAtMs) {
      return {
        status: "running",
        phaseIndex,
        phase,
        remainingSeconds: Math.ceil((phaseEndsAtMs - effectiveNow) / 1_000),
        phaseEndsAtMs,
      };
    }

    phaseStartedAtMs = phaseEndsAtMs;
  }

  return {
    status: "complete",
    phaseIndex: null,
    phase: null,
    remainingSeconds: 0,
    phaseEndsAtMs: null,
  };
}
