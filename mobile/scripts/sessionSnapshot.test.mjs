import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const { parseSessionSnapshot, serializeSessionSnapshot } = require("../.test-build/sessionSnapshot.js");

test("serializes and restores an active boxing session", () => {
  const session = {
    kind: "boxing",
    status: "running",
    phases: [{ kind: "rest", label: "Descanso", duration_seconds: 60 }],
    startedAtMs: 1_000,
  };

  const serialized = serializeSessionSnapshot(session, null);
  const restored = parseSessionSnapshot(serialized);

  assert.equal(restored?.version, 1);
  assert.deepEqual(restored?.boxingSession, session);
  assert.equal(restored?.weightsSession, null);
});

test("ignores missing, malformed, and unsupported snapshots", () => {
  assert.equal(parseSessionSnapshot(null), null);
  assert.equal(parseSessionSnapshot("not-json"), null);
  assert.equal(parseSessionSnapshot(JSON.stringify({ version: 99 })), null);
});
