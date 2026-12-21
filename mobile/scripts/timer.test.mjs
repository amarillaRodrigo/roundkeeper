import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { calculateProgress } = require("../.test-build/timer.js");

test("45 segundos fuera de la app dejan 15 segundos de descanso", () => {
  const phases = [
    { kind: "rest", label: "Descanso", duration_seconds: 60 },
  ];

  const progress = calculateProgress(phases, 1_000, 46_000);

  assert.equal(progress.status, "running");
  assert.equal(progress.remainingSeconds, 15);
  assert.equal(progress.phaseIndex, 0);
});

test("recupera la fase correcta después de cruzar varias transiciones", () => {
  const phases = [
    { kind: "work", label: "Round 1", duration_seconds: 10 },
    { kind: "rest", label: "Descanso 1", duration_seconds: 60 },
    { kind: "work", label: "Round 2", duration_seconds: 20 },
  ];

  const progress = calculateProgress(phases, 0, 75_000);

  assert.equal(progress.status, "running");
  assert.equal(progress.phaseIndex, 2);
  assert.equal(progress.phase.label, "Round 2");
  assert.equal(progress.remainingSeconds, 15);
});

test("en el límite exacto pasa a la fase siguiente", () => {
  const phases = [
    { kind: "work", label: "Round 1", duration_seconds: 10 },
    { kind: "rest", label: "Descanso 1", duration_seconds: 60 },
  ];

  const progress = calculateProgress(phases, 0, 10_000);

  assert.equal(progress.status, "running");
  assert.equal(progress.phaseIndex, 1);
  assert.equal(progress.remainingSeconds, 60);
});

test("marca la sesión completa cuando ya vencieron todas las fases", () => {
  const phases = [
    { kind: "work", label: "Round 1", duration_seconds: 10 },
    { kind: "rest", label: "Descanso 1", duration_seconds: 5 },
  ];

  const progress = calculateProgress(phases, 0, 20_000);

  assert.deepEqual(progress, {
    status: "complete",
    phaseIndex: null,
    phase: null,
    remainingSeconds: 0,
    phaseEndsAtMs: null,
  });
});

test("rechaza planes vacíos, duraciones no positivas y marcas inválidas", () => {
  assert.throws(() => calculateProgress([], 0, 0), /al menos una fase/);
  assert.throws(
    () => calculateProgress([{ kind: "rest", label: "Inválida", duration_seconds: 0 }], 0, 0),
    /duración positiva/,
  );
  assert.throws(
    () => calculateProgress([{ kind: "rest", label: "Descanso", duration_seconds: 60 }], Number.NaN, 0),
    /marcas de tiempo/,
  );
});
