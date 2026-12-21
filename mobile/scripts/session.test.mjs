import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const {
  advanceStrengthSession,
  advanceTimedSession,
  completeStrengthSet,
  endStrengthSession,
  endTimedSession,
  findNextWorkPhase,
  getStrengthNextStep,
  getStrengthRestProgress,
  getTimedSessionProgress,
  pauseStrengthSession,
  pauseTimedSession,
  resumeStrengthSession,
  resumeTimedSession,
  startStrengthSession,
  startTimedSession,
} = require("../.test-build/session.js");

const timedPhases = [
  { kind: "work", label: "Round 1", duration_seconds: 180, round_number: 1 },
  { kind: "rest", label: "Descanso 1", duration_seconds: 60, round_number: 1 },
  { kind: "work", label: "Round 2", duration_seconds: 180, round_number: 2 },
];

const strengthPlan = {
  dayId: "monday",
  blockId: "monday-push",
  title: "Empuje y densidad",
  exercises: [
    {
      exercise_id: "a",
      name: "Ejercicio A",
      description: "Descripción A",
      set_count: 2,
      prescription: "2 × 8",
      target_reps: "8",
      tempo: "4010",
      rest_duration_seconds: 90,
    },
    {
      exercise_id: "b",
      name: "Ejercicio B",
      description: "Descripción B",
      set_count: 1,
      prescription: "1 × 10",
      target_reps: "10",
      tempo: null,
      rest_duration_seconds: 60,
    },
  ],
};

test("timed pause and resume preserve remaining time", () => {
  const started = startTimedSession("monday", "monday-double-end", "Double-End Bag", timedPhases, 1_000);
  const paused = pauseTimedSession(started, 226_000);
  const pausedProgress = getTimedSessionProgress(paused, 300_000);

  assert.equal(paused.status, "paused");
  assert.equal(pausedProgress.phaseIndex, 1);
  assert.equal(pausedProgress.remainingSeconds, 15);

  const resumed = resumeTimedSession(paused, 300_000);
  const resumedProgress = getTimedSessionProgress(resumed, 300_000);

  assert.equal(resumed.status, "running");
  assert.equal(resumedProgress.phaseIndex, 1);
  assert.equal(resumedProgress.remainingSeconds, 15);
});

test("timed session completes when its final phase expires", () => {
  const phases = [
    { kind: "work", label: "Round 1", duration_seconds: 10, round_number: 1 },
    { kind: "rest", label: "Descanso 1", duration_seconds: 5, round_number: 1 },
  ];
  const started = startTimedSession("monday", "block", "Bloque", phases, 0);
  const complete = advanceTimedSession(started, 15_000);

  assert.equal(complete.status, "complete");
  assert.equal(getTimedSessionProgress(complete, 15_000).status, "complete");
});

test("timed session can be ended and previews the next work phase", () => {
  const started = startTimedSession("monday", "block", "Bloque", timedPhases, 0);
  const ended = endTimedSession(started);

  assert.equal(ended.status, "ended");
  assert.equal(getTimedSessionProgress(ended, 10_000).status, "complete");
  assert.equal(findNextWorkPhase(timedPhases, 1)?.label, "Round 2");
  assert.equal(findNextWorkPhase(timedPhases, 2), null);
});

test("completing a strength set starts its configured rest and advances to the next set", () => {
  const started = startStrengthSession(strengthPlan);
  const resting = completeStrengthSet(started, 5_000);
  const progress = getStrengthRestProgress(resting, 45_000);

  assert.equal(started.status, "working-set");
  assert.equal(resting.status, "resting");
  assert.equal(resting.completedSetsInExercise, 1);
  assert.equal(resting.restDurationSeconds, 90);
  assert.equal(progress?.remainingSeconds, 50);
  assert.deepEqual(getStrengthNextStep(resting), {
    exerciseIndex: 0,
    exerciseName: "Ejercicio A",
    setNumber: 2,
    setCount: 2,
  });

  const secondSet = advanceStrengthSession(resting, 95_000);
  assert.equal(secondSet.status, "working-set");
  assert.equal(secondSet.exerciseIndex, 0);
  assert.equal(secondSet.completedSetsInExercise, 1);
});

test("finishing an exercise rests and advances to the next exercise", () => {
  const started = startStrengthSession(strengthPlan);
  const firstRest = completeStrengthSet(started, 0);
  const secondSet = advanceStrengthSession(firstRest, 90_000);
  const finishedExercise = completeStrengthSet(secondSet, 90_000);

  assert.equal(finishedExercise.status, "resting");
  assert.equal(finishedExercise.exerciseIndex, 0);
  assert.equal(finishedExercise.completedSetsInExercise, 2);
  assert.deepEqual(getStrengthNextStep(finishedExercise), {
    exerciseIndex: 1,
    exerciseName: "Ejercicio B",
    setNumber: 1,
    setCount: 1,
  });

  const nextExercise = advanceStrengthSession(finishedExercise, 180_000);
  assert.equal(nextExercise.status, "working-set");
  assert.equal(nextExercise.exerciseIndex, 1);
  assert.equal(nextExercise.completedSetsInExercise, 0);
});

test("the last set of the last exercise completes the session without rest", () => {
  const started = startStrengthSession(strengthPlan);
  const firstRest = completeStrengthSet(started, 0);
  const secondSet = advanceStrengthSession(firstRest, 90_000);
  const exerciseRest = completeStrengthSet(secondSet, 90_000);
  const lastExercise = advanceStrengthSession(exerciseRest, 180_000);
  const complete = completeStrengthSet(lastExercise, 180_000);

  assert.equal(complete.status, "complete");
  assert.equal(complete.completedSetsInExercise, 1);
  assert.equal(getStrengthRestProgress(complete, 300_000), null);
  assert.equal(getStrengthNextStep(complete), null);
});

test("strength rest pause and resume preserve remaining time", () => {
  const started = startStrengthSession(strengthPlan);
  const resting = completeStrengthSet(started, 1_000);
  const paused = pauseStrengthSession(resting, 31_000);
  const resumed = resumeStrengthSession(paused, 100_000);
  const progress = getStrengthRestProgress(resumed, 100_000);

  assert.equal(paused.status, "paused");
  assert.equal(paused.resumeStatus, "resting");
  assert.equal(paused.remainingRestMs, 60_000);
  assert.equal(resumed.status, "resting");
  assert.equal(resumed.restStartedAtMs, 70_000);
  assert.equal(progress?.remainingSeconds, 60);
});

test("strength working-set pause and resume return to the same set", () => {
  const started = startStrengthSession(strengthPlan);
  const paused = pauseStrengthSession(started, 10_000);
  const resumed = resumeStrengthSession(paused, 50_000);

  assert.equal(paused.status, "paused");
  assert.equal(paused.resumeStatus, "working-set");
  assert.equal(resumed.status, "working-set");
  assert.equal(resumed.exerciseIndex, 0);
  assert.equal(resumed.completedSetsInExercise, 0);
});

test("strength session can be ended before completion", () => {
  const started = startStrengthSession(strengthPlan);
  const ended = endStrengthSession(started);

  assert.equal(ended.status, "ended");
  assert.equal(ended.completedSetsInExercise, 0);
});
