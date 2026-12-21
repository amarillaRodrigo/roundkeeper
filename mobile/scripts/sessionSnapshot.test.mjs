import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { parseSessionSnapshot, serializeSessionSnapshot } = require("../.test-build/sessionSnapshot.js");

test("serializes and restores an active timed session", () => {
  const session = {
    kind: "timed",
    status: "running",
    dayId: "monday",
    blockId: "monday-double-end",
    title: "Double-End Bag",
    phases: [{ kind: "rest", label: "Descanso", duration_seconds: 60, guide: null }],
    startedAtMs: 1_000,
  };

  const serialized = serializeSessionSnapshot(session, null);
  const restored = parseSessionSnapshot(serialized);

  assert.equal(restored?.version, 2);
  assert.deepEqual(restored?.timedSession, session);
  assert.equal(restored?.strengthSession, null);
});

test("serializes and restores an active strength session", () => {
  const session = {
    kind: "strength",
    status: "working-set",
    plan: {
      dayId: "monday",
      blockId: "monday-push",
      title: "Empuje y densidad",
      exercises: [
        {
          exercise_id: "a",
          name: "Ejercicio A",
          description: "Descripción",
          set_count: 2,
          prescription: "2 × 8",
          target_reps: "8",
          tempo: "4010",
          rest_duration_seconds: 90,
        },
      ],
    },
    exerciseIndex: 0,
    completedSetsInExercise: 0,
  };

  const serialized = serializeSessionSnapshot(null, session);
  const restored = parseSessionSnapshot(serialized);

  assert.equal(restored?.version, 2);
  assert.equal(restored?.timedSession, null);
  assert.deepEqual(restored?.strengthSession, session);
});

test("ignores missing, malformed, unsupported, and v1 pilot snapshots", () => {
  assert.equal(parseSessionSnapshot(null), null);
  assert.equal(parseSessionSnapshot("not-json"), null);
  assert.equal(parseSessionSnapshot(JSON.stringify({ version: 99 })), null);
  assert.equal(
    parseSessionSnapshot(
      JSON.stringify({
        version: 1,
        boxingSession: { kind: "boxing", status: "running" },
        weightsSession: null,
      }),
    ),
    null,
  );
});
