import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseSessionSnapshot, serializeSessionSnapshot } from "./sessionSnapshot";
import type { SessionSnapshot } from "./sessionSnapshot";
import type { StrengthSessionState, TimedSessionState } from "./session";

const ACTIVE_SESSION_KEY = "roundkeeper.active-session.v1";

export async function loadSessionSnapshot(): Promise<SessionSnapshot | null> {
  const serialized = await AsyncStorage.getItem(ACTIVE_SESSION_KEY);
  const snapshot = parseSessionSnapshot(serialized);

  if (serialized && !snapshot) {
    await AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
  }

  return snapshot;
}

export async function saveSessionSnapshot(
  timedSession: TimedSessionState | null,
  strengthSession: StrengthSessionState | null,
): Promise<void> {
  if (!timedSession && !strengthSession) {
    await AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
    return;
  }

  await AsyncStorage.setItem(
    ACTIVE_SESSION_KEY,
    serializeSessionSnapshot(timedSession, strengthSession),
  );
}
