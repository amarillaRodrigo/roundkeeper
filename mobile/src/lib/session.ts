import { calculateProgress, TimerPhase, TimerProgress } from "./timer";

export type BoxingSessionState =
  | {
      kind: "boxing";
      status: "running";
      phases: TimerPhase[];
      startedAtMs: number;
    }
  | {
      kind: "boxing";
      status: "paused";
      phases: TimerPhase[];
      startedAtMs: number;
      pausedAtMs: number;
      pausedProgress: TimerProgress;
    }
  | {
      kind: "boxing";
      status: "complete" | "ended";
      phases: TimerPhase[];
      startedAtMs: number;
    };

export interface WeightsSessionPlan {
  exercise_name: string;
  set_count: number;
  rest_duration_seconds: number;
}

export type WeightsSessionState =
  | {
      kind: "weights";
      status: "working-set";
      plan: WeightsSessionPlan;
      completedSets: number;
    }
  | {
      kind: "weights";
      status: "resting";
      plan: WeightsSessionPlan;
      completedSets: number;
      restStartedAtMs: number;
    }
  | {
      kind: "weights";
      status: "paused";
      plan: WeightsSessionPlan;
      completedSets: number;
      pausedAtMs: number;
      resumeStatus: "working-set" | "resting";
      remainingRestMs: number;
    }
  | {
      kind: "weights";
      status: "complete" | "ended";
      plan: WeightsSessionPlan;
      completedSets: number;
    };

export function startBoxingSession(phases: TimerPhase[], nowMs: number): BoxingSessionState {
  const sessionPhases = [...phases];
  calculateProgress(sessionPhases, nowMs, nowMs);
  return {
    kind: "boxing",
    status: "running",
    phases: sessionPhases,
    startedAtMs: nowMs,
  };
}

export function getBoxingSessionProgress(
  session: BoxingSessionState,
  nowMs: number,
): TimerProgress {
  if (session.status === "paused") return session.pausedProgress;
  if (session.status === "complete" || session.status === "ended") {
    return {
      status: "complete",
      phaseIndex: null,
      phase: null,
      remainingSeconds: 0,
      phaseEndsAtMs: null,
    };
  }
  return calculateProgress(session.phases, session.startedAtMs, nowMs);
}

export function advanceBoxingSession(
  session: BoxingSessionState,
  nowMs: number,
): BoxingSessionState {
  if (session.status !== "running") return session;
  if (getBoxingSessionProgress(session, nowMs).status !== "complete") return session;
  return { ...session, status: "complete" };
}

export function pauseBoxingSession(
  session: BoxingSessionState,
  nowMs: number,
): BoxingSessionState {
  if (session.status !== "running") {
    throw new Error("Solo se puede pausar una sesión de boxeo en curso.");
  }

  const progress = calculateProgress(session.phases, session.startedAtMs, nowMs);
  if (progress.status === "complete") {
    return { ...session, status: "complete" };
  }

  return {
    ...session,
    status: "paused",
    pausedAtMs: nowMs,
    pausedProgress: progress,
  };
}

export function resumeBoxingSession(
  session: BoxingSessionState,
  nowMs: number,
): BoxingSessionState {
  if (session.status !== "paused") {
    throw new Error("Solo se puede reanudar una sesión de boxeo pausada.");
  }

  const pausedDurationMs = Math.max(0, nowMs - session.pausedAtMs);
  return {
    kind: "boxing",
    status: "running",
    phases: session.phases,
    startedAtMs: session.startedAtMs + pausedDurationMs,
  };
}

export function endBoxingSession(session: BoxingSessionState): BoxingSessionState {
  if (session.status === "complete" || session.status === "ended") return session;
  return { ...session, status: "ended" };
}

export function startWeightsSession(plan: WeightsSessionPlan): WeightsSessionState {
  if (!Number.isInteger(plan.set_count) || plan.set_count <= 0) {
    throw new Error("La sesión debe tener al menos una serie.");
  }
  if (!Number.isInteger(plan.rest_duration_seconds) || plan.rest_duration_seconds <= 0) {
    throw new Error("El descanso debe tener una duración positiva.");
  }

  return {
    kind: "weights",
    status: "working-set",
    plan: { ...plan },
    completedSets: 0,
  };
}

export function completeWeightSet(
  session: WeightsSessionState,
  nowMs: number,
): WeightsSessionState {
  if (session.status !== "working-set") {
    throw new Error("Solo se puede completar una serie durante el bloque de pesas.");
  }

  const completedSets = session.completedSets + 1;
  if (completedSets >= session.plan.set_count) {
    return { kind: "weights", status: "complete", plan: session.plan, completedSets };
  }

  return {
    kind: "weights",
    status: "resting",
    plan: session.plan,
    completedSets,
    restStartedAtMs: nowMs,
  };
}

export function getWeightsRestProgress(
  session: WeightsSessionState,
  nowMs: number,
): TimerProgress | null {
  if (session.status !== "resting") return null;
  return calculateProgress(
    [
      {
        kind: "rest",
        label: `Descanso · ${session.plan.exercise_name}`,
        duration_seconds: session.plan.rest_duration_seconds,
      },
    ],
    session.restStartedAtMs,
    nowMs,
  );
}

export function advanceWeightsSession(
  session: WeightsSessionState,
  nowMs: number,
): WeightsSessionState {
  const progress = getWeightsRestProgress(session, nowMs);
  if (session.status !== "resting" || progress?.status !== "complete") return session;

  return {
    kind: "weights",
    status: "working-set",
    plan: session.plan,
    completedSets: session.completedSets,
  };
}

export function pauseWeightsSession(
  session: WeightsSessionState,
  nowMs: number,
): WeightsSessionState {
  if (session.status === "working-set") {
    return {
      kind: "weights",
      status: "paused",
      plan: session.plan,
      completedSets: session.completedSets,
      pausedAtMs: nowMs,
      resumeStatus: "working-set",
      remainingRestMs: 0,
    };
  }
  if (session.status !== "resting") {
    throw new Error("Solo se puede pausar una sesión de pesas activa.");
  }

  const progress = getWeightsRestProgress(session, nowMs);
  if (!progress || progress.status === "complete") {
    return advanceWeightsSession(session, nowMs);
  }

  return {
    kind: "weights",
    status: "paused",
    plan: session.plan,
    completedSets: session.completedSets,
    pausedAtMs: nowMs,
    resumeStatus: "resting",
    remainingRestMs: Math.max(0, progress.phaseEndsAtMs - Math.max(nowMs, session.restStartedAtMs)),
  };
}

export function resumeWeightsSession(
  session: WeightsSessionState,
  nowMs: number,
): WeightsSessionState {
  if (session.status !== "paused") {
    throw new Error("Solo se puede reanudar una sesión de pesas pausada.");
  }
  if (session.resumeStatus === "working-set" || session.remainingRestMs <= 0) {
    return {
      kind: "weights",
      status: "working-set",
      plan: session.plan,
      completedSets: session.completedSets,
    };
  }

  const restDurationMs = session.plan.rest_duration_seconds * 1_000;
  const elapsedBeforePauseMs = restDurationMs - session.remainingRestMs;
  return {
    kind: "weights",
    status: "resting",
    plan: session.plan,
    completedSets: session.completedSets,
    restStartedAtMs: nowMs - elapsedBeforePauseMs,
  };
}

export function endWeightsSession(session: WeightsSessionState): WeightsSessionState {
  if (session.status === "complete" || session.status === "ended") return session;
  return {
    kind: "weights",
    status: "ended",
    plan: session.plan,
    completedSets: session.completedSets,
  };
}
