import type { StrengthNextStep } from "./session";
import type { TimerPhase } from "./timer";

export type AlertSound = "bell" | "ten_seconds" | "default";

export interface NotificationScheduleItem {
  atMs: number;
  body: string;
  sound: AlertSound;
}

const ROUND_WARNING_MS = 10_000;
const STARTUP_BELL_DELAY_MS = 1_000;

const SOUND_PRIORITY: Record<AlertSound, number> = {
  default: 1,
  bell: 2,
  ten_seconds: 3,
};

interface RoundGroup {
  key: string | null;
  startIndex: number;
  endAtMs: number;
  roundNumber: number | null;
  label: string;
}

function getRoundNumber(phase: TimerPhase): number | null {
  if (typeof phase.round_number === "number" && Number.isInteger(phase.round_number)) {
    return phase.round_number;
  }
  const match = /^Round\s+(\d+)/i.exec(phase.label.trim());
  return match ? Number(match[1]) : null;
}

function getRoundKey(phase: TimerPhase): string | null {
  const roundNumber = getRoundNumber(phase);
  return roundNumber === null ? null : `round:${roundNumber}`;
}

export function buildTimedNotificationSchedule(
  phases: TimerPhase[],
  startedAtMs: number,
): NotificationScheduleItem[] {
  if (!Number.isFinite(startedAtMs)) {
    throw new Error("La hora de inicio debe ser válida.");
  }

  const alertsByTime = new Map<number, NotificationScheduleItem>();
  const addAlert = (alert: NotificationScheduleItem) => {
    const existing = alertsByTime.get(alert.atMs);
    if (!existing || SOUND_PRIORITY[alert.sound] > SOUND_PRIORITY[existing.sound]) {
      alertsByTime.set(alert.atMs, alert);
    }
  };

  const phasesStartMs: number[] = [];
  const rounds: RoundGroup[] = [];
  const roundStartIndexes = new Set<number>();
  let currentRound: RoundGroup | null = null;
  let cursorMs = startedAtMs;

  phases.forEach((phase, index) => {
    if (!Number.isInteger(phase.duration_seconds) || phase.duration_seconds <= 0) {
      throw new Error(`La fase ${index + 1} debe tener una duración positiva.`);
    }
    phasesStartMs.push(cursorMs);
    cursorMs += phase.duration_seconds * 1_000;

    if (phase.kind !== "work") {
      currentRound = null;
      return;
    }

    const key = getRoundKey(phase);
    if (currentRound && key !== null && currentRound.key === key) {
      currentRound.endAtMs = cursorMs;
      return;
    }
    currentRound = {
      key,
      startIndex: index,
      endAtMs: cursorMs,
      roundNumber: getRoundNumber(phase),
      label: phase.label,
    };
    rounds.push(currentRound);
    roundStartIndexes.add(index);
  });

  const firstPhase = phases[0];
  if (firstPhase?.kind === "work") {
    addAlert({
      atMs: startedAtMs + STARTUP_BELL_DELAY_MS,
      body: firstPhase.label,
      sound: "bell",
    });
  }

  phases.forEach((phase, index) => {
    const atMs = phasesStartMs[index] + phase.duration_seconds * 1_000;
    const nextPhase = phases[index + 1];
    addAlert({
      atMs,
      body: nextPhase ? nextPhase.label : "Sesión completada.",
      sound: roundStartIndexes.has(index + 1) ? "bell" : "default",
    });
  });

  for (const round of rounds) {
    const durationMs = round.endAtMs - phasesStartMs[round.startIndex];
    if (durationMs <= ROUND_WARNING_MS) continue;
    addAlert({
      atMs: round.endAtMs - ROUND_WARNING_MS,
      body:
        round.roundNumber !== null
          ? `Quedan 10 segundos · Round ${round.roundNumber}`
          : "Quedan 10 segundos",
      sound: "ten_seconds",
    });
  }

  return [...alertsByTime.values()].sort((a, b) => a.atMs - b.atMs);
}

export function filterFutureNotifications(
  alerts: NotificationScheduleItem[],
  nowMs: number,
): NotificationScheduleItem[] {
  return alerts.filter((alert) => alert.atMs > nowMs);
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
    sound: "default",
  };
}
