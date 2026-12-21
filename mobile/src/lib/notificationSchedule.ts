import type { StrengthNextStep } from "./session";
import type { TimerPhase } from "./timer";

export interface NotificationScheduleItem {
  atMs: number;
  body: string;
}

export function buildTimedNotificationSchedule(
  phases: TimerPhase[],
  startedAtMs: number,
): NotificationScheduleItem[] {
  if (!Number.isFinite(startedAtMs)) {
    throw new Error("La hora de inicio debe ser válida.");
  }

  let transitionAtMs = startedAtMs;
  return phases.map((phase, index) => {
    if (!Number.isInteger(phase.duration_seconds) || phase.duration_seconds <= 0) {
      throw new Error(`La fase ${index + 1} debe tener una duración positiva.`);
    }

    transitionAtMs += phase.duration_seconds * 1_000;
    const nextPhase = phases[index + 1];
    return {
      atMs: transitionAtMs,
      body: nextPhase ? nextPhase.label : "Sesión completada.",
    };
  });
}

export function buildStrengthRestNotification(
  restStartedAtMs: number,
  restDurationSeconds: number,
  nextStep: StrengthNextStep,
): NotificationScheduleItem {
  if (!Number.isFinite(restStartedAtMs)) {
    throw new Error("La hora de inicio del descanso debe ser válida.");
  }
  if (!Number.isInteger(restDurationSeconds) || restDurationSeconds <= 0) {
    throw new Error("El descanso debe tener una duración positiva.");
  }

  return {
    atMs: restStartedAtMs + restDurationSeconds * 1_000,
    body: `Descanso terminado · ${nextStep.exerciseName} · serie ${nextStep.setNumber} de ${nextStep.setCount}.`,
  };
}
