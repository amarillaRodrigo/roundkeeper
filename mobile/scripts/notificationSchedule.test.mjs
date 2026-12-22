import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const {
  buildStrengthRestNotification,
  buildTimedNotificationSchedule,
  filterFutureNotifications,
} = require("../.test-build/notificationSchedule.js");
const {
  completeStrengthSet,
  getStrengthNextStep,
  startStrengthSession,
} = require("../.test-build/session.js");

function assertStrictlyIncreasing(alerts) {
  const times = alerts.map((alert) => alert.atMs);
  const sortedUnique = [...new Set(times)].sort((a, b) => a - b);
  assert.deepEqual(times, sortedUnique, "los avisos deben estar ordenados y sin duplicados");
}

test("timed alerts include startup bell, round bells, segment changes and 10 s warnings", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Mangos", duration_seconds: 60, round_number: 1 },
    { kind: "work", label: "Round 1 · Sombra sin peso", duration_seconds: 120, round_number: 1 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60, round_number: 1 },
    { kind: "work", label: "Round 2 · Mangos", duration_seconds: 60, round_number: 2 },
    { kind: "work", label: "Round 2 · Sombra sin peso", duration_seconds: 120, round_number: 2 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 10_000);

  assertStrictlyIncreasing(alerts);
  assert.deepEqual(
    alerts.map((alert) => ({ atMs: alert.atMs, sound: alert.sound, body: alert.body })),
    [
      { atMs: 11_000, sound: "bell", body: "Round 1 · Mangos" },
      { atMs: 70_000, sound: "default", body: "Round 1 · Sombra sin peso" },
      { atMs: 180_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 1" },
      { atMs: 190_000, sound: "default", body: "Descanso antes del Round 2" },
      { atMs: 250_000, sound: "bell", body: "Round 2 · Mangos" },
      { atMs: 310_000, sound: "default", body: "Round 2 · Sombra sin peso" },
      { atMs: 420_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 2" },
      { atMs: 430_000, sound: "default", body: "Sesión completada." },
    ],
  );
});

test("circuit rounds warn once before the last station and ring the bell on round starts", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Estación 1", duration_seconds: 45, round_number: 1 },
    { kind: "work", label: "Round 1 · Estación 2", duration_seconds: 45, round_number: 1 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60, round_number: 1 },
    { kind: "work", label: "Round 2 · Estación 1", duration_seconds: 45, round_number: 2 },
    { kind: "work", label: "Round 2 · Estación 2", duration_seconds: 45, round_number: 2 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assertStrictlyIncreasing(alerts);
  assert.deepEqual(
    alerts.map((alert) => ({ atMs: alert.atMs, sound: alert.sound, body: alert.body })),
    [
      { atMs: 1_000, sound: "bell", body: "Round 1 · Estación 1" },
      { atMs: 45_000, sound: "default", body: "Round 1 · Estación 2" },
      { atMs: 80_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 1" },
      { atMs: 90_000, sound: "default", body: "Descanso antes del Round 2" },
      { atMs: 150_000, sound: "bell", body: "Round 2 · Estación 1" },
      { atMs: 195_000, sound: "default", body: "Round 2 · Estación 2" },
      { atMs: 230_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 2" },
      { atMs: 240_000, sound: "default", body: "Sesión completada." },
    ],
  );
});

test("linear session preparation delays the first bell until Round 1 starts", () => {
  const phases = [
    { kind: "rest", label: "Preparación · Preparar Double-End Bag", duration_seconds: 60 },
    { kind: "work", label: "Round 1 · Calibración y distancia", duration_seconds: 180, round_number: 1 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60, round_number: 1 },
    { kind: "work", label: "Round 2 · Ritmo y slip exterior", duration_seconds: 180, round_number: 2 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assertStrictlyIncreasing(alerts);
  assert.deepEqual(
    alerts.map((alert) => ({ atMs: alert.atMs, sound: alert.sound, body: alert.body })),
    [
      { atMs: 60_000, sound: "bell", body: "Round 1 · Calibración y distancia" },
      { atMs: 230_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 1" },
      { atMs: 240_000, sound: "default", body: "Descanso antes del Round 2" },
      { atMs: 300_000, sound: "bell", body: "Round 2 · Ritmo y slip exterior" },
      { atMs: 470_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 2" },
      { atMs: 480_000, sound: "default", body: "Sesión completada." },
    ],
  );
});

test("linear session transitions ring the bell and multi-segment rounds warn once", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Boxer Skip continuo", duration_seconds: 180, round_number: 1 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60, round_number: 1 },
    { kind: "work", label: "Round 2 · March Step", duration_seconds: 180, round_number: 2 },
    { kind: "rest", label: "Transición · Preparar Double-End Bag", duration_seconds: 60, round_number: null },
    { kind: "work", label: "Round 1 · Jab de distancia y slips", duration_seconds: 180, round_number: 1 },
    { kind: "rest", label: "Transición · Preparar Sombra de alta frecuencia", duration_seconds: 60, round_number: null },
    { kind: "work", label: "Round 1 · Entrar y salir", duration_seconds: 120, round_number: 1 },
    { kind: "work", label: "Round 1 · Iso-Stiffening", duration_seconds: 45, round_number: 1 },
    { kind: "work", label: "Round 1 · Directos", duration_seconds: 15, round_number: 1 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assertStrictlyIncreasing(alerts);
  assert.deepEqual(
    alerts.map((alert) => ({ atMs: alert.atMs, sound: alert.sound, body: alert.body })),
    [
      { atMs: 1_000, sound: "bell", body: "Round 1 · Boxer Skip continuo" },
      { atMs: 170_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 1" },
      { atMs: 180_000, sound: "default", body: "Descanso antes del Round 2" },
      { atMs: 240_000, sound: "bell", body: "Round 2 · March Step" },
      { atMs: 410_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 2" },
      { atMs: 420_000, sound: "default", body: "Transición · Preparar Double-End Bag" },
      { atMs: 480_000, sound: "bell", body: "Round 1 · Jab de distancia y slips" },
      { atMs: 650_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 1" },
      { atMs: 660_000, sound: "default", body: "Transición · Preparar Sombra de alta frecuencia" },
      { atMs: 720_000, sound: "bell", body: "Round 1 · Entrar y salir" },
      { atMs: 840_000, sound: "default", body: "Round 1 · Iso-Stiffening" },
      { atMs: 885_000, sound: "default", body: "Round 1 · Directos" },
      { atMs: 890_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 1" },
      { atMs: 900_000, sound: "default", body: "Sesión completada." },
    ],
  );
});

test("10-second warning replaces a phase boundary at the same instant", () => {
  const phases = [
    { kind: "work", label: "Round 3 · Suaves 6/6", duration_seconds: 20, round_number: 3 },
    { kind: "work", label: "Round 3 · Máxima velocidad 6/6", duration_seconds: 10, round_number: 3 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assertStrictlyIncreasing(alerts);
  assert.deepEqual(
    alerts.map((alert) => ({ atMs: alert.atMs, sound: alert.sound, body: alert.body })),
    [
      { atMs: 1_000, sound: "bell", body: "Round 3 · Suaves 6/6" },
      { atMs: 20_000, sound: "ten_seconds", body: "Quedan 10 segundos · Round 3" },
      { atMs: 30_000, sound: "default", body: "Sesión completada." },
    ],
  );
});

test("rounds of 10 seconds or less do not schedule a 10-second warning", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Corto", duration_seconds: 10, round_number: 1 },
    { kind: "rest", label: "Descanso", duration_seconds: 30 },
    { kind: "work", label: "Round 2 · Cortísimo", duration_seconds: 8, round_number: 2 },
  ];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assertStrictlyIncreasing(alerts);
  assert.deepEqual(
    alerts.map((alert) => ({ atMs: alert.atMs, sound: alert.sound, body: alert.body })),
    [
      { atMs: 1_000, sound: "bell", body: "Round 1 · Corto" },
      { atMs: 10_000, sound: "default", body: "Descanso" },
      { atMs: 40_000, sound: "bell", body: "Round 2 · Cortísimo" },
      { atMs: 48_000, sound: "default", body: "Sesión completada." },
    ],
  );
});

test("round without a number uses the generic 10-second warning text", () => {
  const phases = [{ kind: "work", label: "Trabajo", duration_seconds: 30 }];

  const alerts = buildTimedNotificationSchedule(phases, 0);

  assert.deepEqual(
    alerts.map((alert) => ({ atMs: alert.atMs, sound: alert.sound, body: alert.body })),
    [
      { atMs: 1_000, sound: "bell", body: "Trabajo" },
      { atMs: 20_000, sound: "ten_seconds", body: "Quedan 10 segundos" },
      { atMs: 30_000, sound: "default", body: "Sesión completada." },
    ],
  );
});

test("future filter keeps or drops the 10-second warning after pause and resume", () => {
  const phases = [
    { kind: "work", label: "Round 1 · Mangos", duration_seconds: 60, round_number: 1 },
    { kind: "work", label: "Round 1 · Sombra sin peso", duration_seconds: 120, round_number: 1 },
    { kind: "rest", label: "Descanso antes del Round 2", duration_seconds: 60, round_number: 1 },
    { kind: "work", label: "Round 2 · Mangos", duration_seconds: 60, round_number: 2 },
    { kind: "work", label: "Round 2 · Sombra sin peso", duration_seconds: 120, round_number: 2 },
  ];
  const alerts = buildTimedNotificationSchedule(phases, 0);

  const stillPending = filterFutureNotifications(alerts, 405_000);
  assert.deepEqual(
    stillPending.map((alert) => ({ atMs: alert.atMs, sound: alert.sound })),
    [
      { atMs: 410_000, sound: "ten_seconds" },
      { atMs: 420_000, sound: "default" },
    ],
  );

  const warningPassed = filterFutureNotifications(alerts, 415_000);
  assert.deepEqual(
    warningPassed.map((alert) => ({ atMs: alert.atMs, sound: alert.sound })),
    [{ atMs: 420_000, sound: "default" }],
  );
});

test("timed notification planning rejects invalid durations", () => {
  assert.throws(
    () =>
      buildTimedNotificationSchedule(
        [{ kind: "work", label: "Round 1 · Inválido", duration_seconds: 0, round_number: 1 }],
        0,
      ),
    /duración positiva/,
  );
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
    sound: "default",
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
    sound: "default",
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
