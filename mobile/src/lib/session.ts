import { calculateProgress, TimerPhase, TimerProgress } from "./timer";

export type TimedSessionState =
  | {
      kind: "timed";
      status: "running";
      dayId: string;
      blockId: string;
      title: string;
      phases: TimerPhase[];
      startedAtMs: number;
    }
  | {
      kind: "timed";
      status: "paused";
      dayId: string;
      blockId: string;
      title: string;
      phases: TimerPhase[];
      startedAtMs: number;
      pausedAtMs: number;
      pausedProgress: TimerProgress;
    }
  | {
      kind: "timed";
      status: "complete" | "ended";
      dayId: string;
      blockId: string;
      title: string;
      phases: TimerPhase[];
      startedAtMs: number;
    };

export interface StrengthExercisePlan {
  exercise_id: string;
  name: string;
  description: string;
  set_count: number;
  prescription: string;
  target_reps: string;
  tempo: string | null;
  rest_duration_seconds: number;
  rest_note?: string | null;
  note?: string | null;
}

export interface StrengthSessionPlan {
  dayId: string;
  blockId: string;
  title: string;
  exercises: StrengthExercisePlan[];
}

interface StrengthSessionBase {
  kind: "strength";
  plan: StrengthSessionPlan;
  exerciseIndex: number;
  completedSetsInExercise: number;
}

export type StrengthSessionState =
  | (StrengthSessionBase & { status: "working-set" })
  | (StrengthSessionBase & {
      status: "resting";
      restStartedAtMs: number;
      restDurationSeconds: number;
    })
  | (StrengthSessionBase & {
      status: "paused";
      pausedAtMs: number;
      resumeStatus: "working-set" | "resting";
      remainingRestMs: number;
      restDurationSeconds: number;
    })
  | (StrengthSessionBase & { status: "complete" | "ended" });

export interface StrengthNextStep {
  exerciseIndex: number;
  exerciseName: string;
  setNumber: number;
  setCount: number;
}

export function startTimedSession(
  dayId: string,
  blockId: string,
  title: string,
  phases: TimerPhase[],
  nowMs: number,
): TimedSessionState {
  const sessionPhases = [...phases];
  calculateProgress(sessionPhases, nowMs, nowMs);
  return {
    kind: "timed",
    status: "running",
    dayId,
    blockId,
    title,
    phases: sessionPhases,
    startedAtMs: nowMs,
  };
}

export function getTimedSessionProgress(
  session: TimedSessionState,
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

export function advanceTimedSession(
  session: TimedSessionState,
  nowMs: number,
): TimedSessionState {
  if (session.status !== "running") return session;
  if (getTimedSessionProgress(session, nowMs).status !== "complete") return session;
  return { ...session, status: "complete" };
}

export function pauseTimedSession(
  session: TimedSessionState,
  nowMs: number,
): TimedSessionState {
  if (session.status !== "running") {
    throw new Error("Solo se puede pausar una sesión cronometrada en curso.");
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

export function resumeTimedSession(
  session: TimedSessionState,
  nowMs: number,
): TimedSessionState {
  if (session.status !== "paused") {
    throw new Error("Solo se puede reanudar una sesión cronometrada pausada.");
  }

  const pausedDurationMs = Math.max(0, nowMs - session.pausedAtMs);
  return {
    kind: "timed",
    status: "running",
    dayId: session.dayId,
    blockId: session.blockId,
    title: session.title,
    phases: session.phases,
    startedAtMs: session.startedAtMs + pausedDurationMs,
  };
}

export function endTimedSession(session: TimedSessionState): TimedSessionState {
  if (session.status === "complete" || session.status === "ended") return session;
  return { ...session, status: "ended" };
}

export function findNextWorkPhase(
  phases: TimerPhase[],
  afterPhaseIndex: number,
): TimerPhase | null {
  for (let index = afterPhaseIndex + 1; index < phases.length; index += 1) {
    if (phases[index].kind === "work") return phases[index];
  }
  return null;
}

export function startStrengthSession(plan: StrengthSessionPlan): StrengthSessionState {
  if (plan.exercises.length === 0) {
    throw new Error("La sesión debe tener al menos un ejercicio.");
  }
  for (const exercise of plan.exercises) {
    if (!Number.isInteger(exercise.set_count) || exercise.set_count <= 0) {
      throw new Error("Cada ejercicio debe tener al menos una serie.");
    }
    if (!Number.isInteger(exercise.rest_duration_seconds) || exercise.rest_duration_seconds <= 0) {
      throw new Error("El descanso debe tener una duración positiva.");
    }
  }

  return {
    kind: "strength",
    status: "working-set",
    plan: {
      ...plan,
      exercises: plan.exercises.map((exercise) => ({ ...exercise })),
    },
    exerciseIndex: 0,
    completedSetsInExercise: 0,
  };
}

export function completeStrengthSet(
  session: StrengthSessionState,
  nowMs: number,
): StrengthSessionState {
  if (session.status !== "working-set") {
    throw new Error("Solo se puede completar una serie durante el trabajo.");
  }

  const exercise = session.plan.exercises[session.exerciseIndex];
  if (!exercise) {
    throw new Error("El ejercicio actual no existe en el plan.");
  }

  const completedSetsInExercise = session.completedSetsInExercise + 1;
  const finishedExercise = completedSetsInExercise >= exercise.set_count;
  const isLastExercise = session.exerciseIndex >= session.plan.exercises.length - 1;

  if (finishedExercise && isLastExercise) {
    return {
      kind: "strength",
      status: "complete",
      plan: session.plan,
      exerciseIndex: session.exerciseIndex,
      completedSetsInExercise,
    };
  }

  return {
    kind: "strength",
    status: "resting",
    plan: session.plan,
    exerciseIndex: session.exerciseIndex,
    completedSetsInExercise,
    restStartedAtMs: nowMs,
    restDurationSeconds: exercise.rest_duration_seconds,
  };
}

export function getStrengthRestProgress(
  session: StrengthSessionState,
  nowMs: number,
): TimerProgress | null {
  if (session.status !== "resting") return null;
  const exercise = session.plan.exercises[session.exerciseIndex];
  return calculateProgress(
    [
      {
        kind: "rest",
        label: `Descanso · ${exercise?.name ?? "ejercicio"}`,
        duration_seconds: session.restDurationSeconds,
      },
    ],
    session.restStartedAtMs,
    nowMs,
  );
}

export function getStrengthNextStep(session: StrengthSessionState): StrengthNextStep | null {
  if (session.status === "complete" || session.status === "ended") return null;

  const current = session.plan.exercises[session.exerciseIndex];
  if (!current) return null;

  if (session.completedSetsInExercise < current.set_count) {
    return {
      exerciseIndex: session.exerciseIndex,
      exerciseName: current.name,
      setNumber: session.completedSetsInExercise + 1,
      setCount: current.set_count,
    };
  }

  const nextIndex = session.exerciseIndex + 1;
  const next = session.plan.exercises[nextIndex];
  if (!next) return null;

  return {
    exerciseIndex: nextIndex,
    exerciseName: next.name,
    setNumber: 1,
    setCount: next.set_count,
  };
}

export function advanceStrengthSession(
  session: StrengthSessionState,
  nowMs: number,
): StrengthSessionState {
  const progress = getStrengthRestProgress(session, nowMs);
  if (session.status !== "resting" || progress?.status !== "complete") return session;

  const exercise = session.plan.exercises[session.exerciseIndex];
  if (exercise && session.completedSetsInExercise >= exercise.set_count) {
    const nextIndex = session.exerciseIndex + 1;
    if (nextIndex >= session.plan.exercises.length) {
      return {
        kind: "strength",
        status: "complete",
        plan: session.plan,
        exerciseIndex: session.exerciseIndex,
        completedSetsInExercise: session.completedSetsInExercise,
      };
    }
    return {
      kind: "strength",
      status: "working-set",
      plan: session.plan,
      exerciseIndex: nextIndex,
      completedSetsInExercise: 0,
    };
  }

  return {
    kind: "strength",
    status: "working-set",
    plan: session.plan,
    exerciseIndex: session.exerciseIndex,
    completedSetsInExercise: session.completedSetsInExercise,
  };
}

export function pauseStrengthSession(
  session: StrengthSessionState,
  nowMs: number,
): StrengthSessionState {
  if (session.status === "working-set") {
    const exercise = session.plan.exercises[session.exerciseIndex];
    return {
      kind: "strength",
      status: "paused",
      plan: session.plan,
      exerciseIndex: session.exerciseIndex,
      completedSetsInExercise: session.completedSetsInExercise,
      pausedAtMs: nowMs,
      resumeStatus: "working-set",
      remainingRestMs: 0,
      restDurationSeconds: exercise?.rest_duration_seconds ?? 1,
    };
  }
  if (session.status !== "resting") {
    throw new Error("Solo se puede pausar una sesión de fuerza activa.");
  }

  const progress = getStrengthRestProgress(session, nowMs);
  if (!progress || progress.status === "complete") {
    return advanceStrengthSession(session, nowMs);
  }

  return {
    kind: "strength",
    status: "paused",
    plan: session.plan,
    exerciseIndex: session.exerciseIndex,
    completedSetsInExercise: session.completedSetsInExercise,
    pausedAtMs: nowMs,
    resumeStatus: "resting",
    remainingRestMs: Math.max(
      0,
      progress.phaseEndsAtMs - Math.max(nowMs, session.restStartedAtMs),
    ),
    restDurationSeconds: session.restDurationSeconds,
  };
}

export function resumeStrengthSession(
  session: StrengthSessionState,
  nowMs: number,
): StrengthSessionState {
  if (session.status !== "paused") {
    throw new Error("Solo se puede reanudar una sesión de fuerza pausada.");
  }
  if (session.resumeStatus === "working-set" || session.remainingRestMs <= 0) {
    return {
      kind: "strength",
      status: "working-set",
      plan: session.plan,
      exerciseIndex: session.exerciseIndex,
      completedSetsInExercise: session.completedSetsInExercise,
    };
  }

  const restDurationMs = session.restDurationSeconds * 1_000;
  const elapsedBeforePauseMs = restDurationMs - session.remainingRestMs;
  return {
    kind: "strength",
    status: "resting",
    plan: session.plan,
    exerciseIndex: session.exerciseIndex,
    completedSetsInExercise: session.completedSetsInExercise,
    restStartedAtMs: nowMs - elapsedBeforePauseMs,
    restDurationSeconds: session.restDurationSeconds,
  };
}

export function endStrengthSession(session: StrengthSessionState): StrengthSessionState {
  if (session.status === "complete" || session.status === "ended") return session;
  return {
    kind: "strength",
    status: "ended",
    plan: session.plan,
    exerciseIndex: session.exerciseIndex,
    completedSetsInExercise: session.completedSetsInExercise,
  };
}
