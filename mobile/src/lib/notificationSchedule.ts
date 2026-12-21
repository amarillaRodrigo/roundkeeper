import type { TimerPhase } from "./timer";

export interface NotificationScheduleItem {
  atMs: number;
  body: string;
}

export function buildBoxingNotificationSchedule(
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
      body: nextPhase ? nextPhase.label : "Sesión de boxeo completada.",
    };
  });
}

export function buildWeightsRestNotification(
  restStartedAtMs: number,
  restDurationSeconds: number,
  completedSets: number,
  totalSets: number,
): NotificationScheduleItem {
  if (!Number.isFinite(restStartedAtMs)) {
    throw new Error("La hora de inicio del descanso debe ser válida.");
  }
  if (!Number.isInteger(restDurationSeconds) || restDurationSeconds <= 0) {
    throw new Error("El descanso debe tener una duración positiva.");
  }

  const nextSet = Math.min(completedSets + 1, totalSets);
  return {
    atMs: restStartedAtMs + restDurationSeconds * 1_000,
    body: `Descanso terminado · serie ${nextSet} de ${totalSets}.`,
  };
}
