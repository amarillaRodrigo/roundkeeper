import AsyncStorage from "@react-native-async-storage/async-storage";

import { parseSessionSnapshot, serializeSessionSnapshot } from "./sessionSnapshot";
import type { SessionSnapshot } from "./sessionSnapshot";
import type { BoxingSessionState, WeightsSessionState } from "./session";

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
  boxingSession: BoxingSessionState | null,
  weightsSession: WeightsSessionState | null,
): Promise<void> {
  if (!boxingSession && !weightsSession) {
    await AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
    return;
  }

  await AsyncStorage.setItem(
    ACTIVE_SESSION_KEY,
    serializeSessionSnapshot(boxingSession, weightsSession),
  );
}
