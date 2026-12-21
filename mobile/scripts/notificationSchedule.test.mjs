import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const {
  buildStrengthRestNotification,
  buildTimedNotificationSchedule,
} = require("../.test-build/notificationSchedule.js");
const {
  completeStrengthSet,
  getStrengthNextStep,
  startStrengthSession,
} = require("../.test-build/session.js");

test("timed alerts line up with every phase boundary including segments", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Mangos", duration_seconds: 60 },
    { kind: "work", label: "Round 1 · Sombra sin peso", duration_seconds: 120 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60 },
    { kind: "work", label: "Round 2 · Mangos", duration_seconds: 60 },
    { kind: "work", label: "Round 2 · Sombra sin peso", duration_seconds: 120 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 10_000);

  assert.deepEqual(alerts.map((alert) => alert.atMs), [70_000, 190_000, 250_000, 310_000, 430_000]);
  assert.deepEqual(alerts.map((alert) => alert.body), [
    "Round 1 · Sombra sin peso",
    "Descanso antes del Round 2",
    "Round 2 · Mangos",
    "Round 2 · Sombra sin peso",
    "Sesión completada.",
  ]);
});

test("circuit alerts fire on every station change and round rest", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Estación 1", duration_seconds: 45 },
    { kind: "work", label: "Round 1 · Estación 2", duration_seconds: 45 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60 },
    { kind: "work", label: "Round 2 · Estación 1", duration_seconds: 45 },
    { kind: "work", label: "Round 2 · Estación 2", duration_seconds: 45 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assert.equal(alerts.length, 5);
  assert.deepEqual(alerts.map((alert) => alert.atMs), [45_000, 90_000, 150_000, 195_000, 240_000]);
  assert.equal(alerts[2].body, "Round 2 · Estación 1");
  assert.equal(alerts[4].body, "Sesión completada.");
});

test("linear session alerts include 60 s transitions between blocks and completion", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Boxer Skip continuo", duration_seconds: 180 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60 },
    { kind: "work", label: "Round 2 · March Step", duration_seconds: 180 },
    { kind: "rest", label: "Transición · Preparar Double-End Bag", duration_seconds: 60 },
    { kind: "work", label: "Round 1 · Jab de distancia y slips", duration_seconds: 180 },
    { kind: "rest", label: "Transición · Preparar Sombra de alta frecuencia", duration_seconds: 60 },
    { kind: "work", label: "Round 1 · Entrar y salir", duration_seconds: 120 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assert.equal(alerts.length, 7);
  assert.deepEqual(alerts.map((alert) => alert.atMs), [
    180_000,
    240_000,
    420_000,
    480_000,
    660_000,
    720_000,
    840_000,
  ]);
  assert.deepEqual(alerts.map((alert) => alert.body), [
    "Descanso antes del Round 2",
    "Round 2 · March Step",
    "Transición · Preparar Double-End Bag",
    "Round 1 · Jab de distancia y slips",
    "Transición · Preparar Sombra de alta frecuencia",
    "Round 1 · Entrar y salir",
    "Sesión completada.",
  ]);
});

test("strength rest alert points to the next set or exercise", () => {
  const plan = {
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

  const started = startStrengthSession(plan);
  const firstRest = completeStrengthSet(started, 5_000);
  const firstAlert = buildStrengthRestNotification(
    firstRest.restStartedAtMs,
    firstRest.restDurationSeconds,
    getStrengthNextStep(firstRest),
  );

  assert.deepEqual(firstAlert, {
    atMs: 95_000,
    body: "Descanso terminado · Ejercicio A · serie 2 de 2.",
  });

  const secondSet = {
    ...firstRest,
    status: "working-set",
    completedSetsInExercise: 1,
  };
  const exerciseRest = completeStrengthSet(secondSet, 95_000);
  const secondAlert = buildStrengthRestNotification(
    exerciseRest.restStartedAtMs,
    exerciseRest.restDurationSeconds,
    getStrengthNextStep(exerciseRest),
  );

  assert.deepEqual(secondAlert, {
    atMs: 185_000,
    body: "Descanso terminado · Ejercicio B · serie 1 de 1.",
  });
});

test("notification planning rejects invalid rest durations", () => {
  assert.throws(
    () =>
      buildStrengthRestNotification(0, 0, {
        exerciseIndex: 0,
        exerciseName: "Ejercicio",
        setNumber: 1,
        setCount: 1,
      }),
    /duración positiva/,
  );
});
