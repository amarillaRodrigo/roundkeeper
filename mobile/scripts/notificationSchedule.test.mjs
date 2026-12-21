import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const {
  buildBoxingNotificationSchedule,
  buildWeightsRestNotification,
} = require("../.test-build/notificationSchedule.js");

test("boxing alerts line up with each V5 phase boundary", () => {
  const phases = [
    { kind: "work", label: "Round 1 · trabajo", duration_seconds: 180 },
    { kind: "rest", label: "Round 1 · descanso", duration_seconds: 60 },
    { kind: "work", label: "Round 2 · trabajo", duration_seconds: 180 },
  ];

  const alerts = buildBoxingNotificationSchedule(phases, 10_000);

  assert.deepEqual(alerts.map((alert) => alert.atMs), [190_000, 250_000, 430_000]);
  assert.deepEqual(alerts.map((alert) => alert.body), [
    "Round 1 · descanso",
    "Round 2 · trabajo",
    "Sesión de boxeo completada.",
  ]);
});

test("weight rest alert uses the configured rest duration", () => {
  const alert = buildWeightsRestNotification(5_000, 90, 1, 3);

  assert.deepEqual(alert, {
    atMs: 95_000,
    body: "Descanso terminado · serie 2 de 3.",
  });
});

test("notification planning rejects invalid rest durations", () => {
  assert.throws(
    () => buildWeightsRestNotification(0, 0, 1, 3),
    /duración positiva/,
  );
});
