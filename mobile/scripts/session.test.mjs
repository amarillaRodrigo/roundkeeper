import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const {
  advanceBoxingSession,
  advanceWeightsSession,
  completeWeightSet,
  endBoxingSession,
  endWeightsSession,
  getBoxingSessionProgress,
  getWeightsRestProgress,
  pauseBoxingSession,
  pauseWeightsSession,
  resumeBoxingSession,
  resumeWeightsSession,
  startBoxingSession,
  startWeightsSession,
} = require("../.test-build/session.js");

const boxingPhases = [
  { kind: "work", label: "Round 1", duration_seconds: 180, round_number: 1 },
  { kind: "rest", label: "Descanso 1", duration_seconds: 60, round_number: 1 },
  { kind: "work", label: "Round 2", duration_seconds: 180, round_number: 2 },
];

const weightsPlan = {
  exercise_name: "Press inclinado",
  set_count: 3,
  rest_duration_seconds: 90,
};

test("boxing pause and resume preserve remaining time", () => {
  const started = startBoxingSession(boxingPhases, 1_000);
  const paused = pauseBoxingSession(started, 226_000);
  const pausedProgress = getBoxingSessionProgress(paused, 300_000);

  assert.equal(paused.status, "paused");
  assert.equal(pausedProgress.phaseIndex, 1);
  assert.equal(pausedProgress.remainingSeconds, 15);

  const resumed = resumeBoxingSession(paused, 300_000);
  const resumedProgress = getBoxingSessionProgress(resumed, 300_000);

  assert.equal(resumed.status, "running");
  assert.equal(resumedProgress.phaseIndex, 1);
  assert.equal(resumedProgress.remainingSeconds, 15);
});

test("boxing session completes when its final phase expires", () => {
  const oneRound = [
    { kind: "work", label: "Round 1", duration_seconds: 10, round_number: 1 },
    { kind: "rest", label: "Descanso 1", duration_seconds: 5, round_number: 1 },
  ];
  const started = startBoxingSession(oneRound, 0);
  const complete = advanceBoxingSession(started, 15_000);

  assert.equal(complete.status, "complete");
  assert.equal(getBoxingSessionProgress(complete, 15_000).status, "complete");
});

test("boxing session can be ended", () => {
  const started = startBoxingSession(boxingPhases, 0);
  const ended = endBoxingSession(started);

  assert.equal(ended.status, "ended");
  assert.equal(getBoxingSessionProgress(ended, 10_000).status, "complete");
});

test("completing a weight set starts its configured rest", () => {
  const started = startWeightsSession(weightsPlan);
  const resting = completeWeightSet(started, 5_000);
  const progress = getWeightsRestProgress(resting, 45_000);

  assert.equal(resting.status, "resting");
  assert.equal(resting.completedSets, 1);
  assert.equal(progress?.remainingSeconds, 50);
});

test("weight rest pause and resume preserve remaining time", () => {
  const started = startWeightsSession(weightsPlan);
  const resting = completeWeightSet(started, 1_000);
  const paused = pauseWeightsSession(resting, 41_000);
  const resumed = resumeWeightsSession(paused, 100_000);
  const progress = getWeightsRestProgress(resumed, 100_000);

  assert.equal(paused.status, "paused");
  assert.equal(paused.resumeStatus, "resting");
  assert.equal(resumed.status, "resting");
  assert.equal(progress?.remainingSeconds, 50);
});

test("weight session advances after rest and completes after its final set", () => {
  const started = startWeightsSession(weightsPlan);
  const firstRest = completeWeightSet(started, 0);
  const secondSet = advanceWeightsSession(firstRest, 90_000);
  const secondRest = completeWeightSet(secondSet, 90_000);
  const thirdSet = advanceWeightsSession(secondRest, 180_000);
  const complete = completeWeightSet(thirdSet, 180_000);

  assert.equal(secondSet.status, "working-set");
  assert.equal(thirdSet.status, "working-set");
  assert.equal(complete.status, "complete");
  assert.equal(complete.completedSets, 3);
});

test("weight session can be ended before completion", () => {
  const started = startWeightsSession(weightsPlan);
  const ended = endWeightsSession(started);

  assert.equal(ended.status, "ended");
  assert.equal(ended.completedSets, 0);
});
