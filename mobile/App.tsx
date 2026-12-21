import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  Button,
  PlatformColor,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { checkApi, getApiBaseUrl } from "./src/lib/api";
import type { ApiCheckResult } from "./src/lib/api";
import {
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
} from "./src/lib/session";
import type { BoxingSessionState, WeightsSessionState } from "./src/lib/session";
import { loadSessionSnapshot, saveSessionSnapshot } from "./src/lib/sessionStorage";
import {
  buildBoxingNotificationSchedule,
  buildWeightsRestNotification,
} from "./src/lib/notificationSchedule";
import {
  cancelWorkoutNotifications,
  getNotificationPermission,
  requestNotificationPermission,
  scheduleTestNotification,
  scheduleWorkoutNotifications,
} from "./src/lib/notifications";

type CheckState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; result: ApiCheckResult }
  | { status: "error"; message: string };

type StorageState = "loading" | "ready" | "error";

function formatSeconds(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

export default function App() {
  const [checkState, setCheckState] = useState<CheckState>({ status: "idle" });
  const [boxingSession, setBoxingSession] = useState<BoxingSessionState | null>(null);
  const [weightsSession, setWeightsSession] = useState<WeightsSessionState | null>(null);
  const [storageState, setStorageState] = useState<StorageState>("loading");
  const [notificationsAllowed, setNotificationsAllowed] = useState<boolean | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const boxingProgress = boxingSession
    ? getBoxingSessionProgress(boxingSession, nowMs)
    : null;
  const weightsRestProgress = weightsSession?.status === "resting"
    ? getWeightsRestProgress(weightsSession, nowMs)
    : null;
  const timerIsActive = boxingSession?.status === "running" || weightsSession?.status === "resting";

  useEffect(() => {
    let mounted = true;
    loadSessionSnapshot()
      .then((snapshot) => {
        if (!mounted) return;
        setBoxingSession(snapshot?.boxingSession ?? null);
        setWeightsSession(snapshot?.weightsSession ?? null);
        setStorageState("ready");
      })
      .catch((error: unknown) => {
        console.warn("No se pudo restaurar la sesión local:", error);
        if (mounted) setStorageState("error");
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    getNotificationPermission()
      .then(setNotificationsAllowed)
      .catch(() => setNotificationsAllowed(false));
  }, []);

  useEffect(() => {
    if (storageState !== "ready") return;
    saveSessionSnapshot(boxingSession, weightsSession).catch((error: unknown) => {
      console.warn("No se pudo guardar la sesión local:", error);
      setStorageState("error");
    });
  }, [boxingSession, storageState, weightsSession]);

  useEffect(() => {
    if (!timerIsActive) return;

    const intervalId = setInterval(() => setNowMs(Date.now()), 250);
    const appStateSubscription = AppState.addEventListener("change", (state) => {
      if (state === "active") setNowMs(Date.now());
    });

    return () => {
      clearInterval(intervalId);
      appStateSubscription.remove();
    };
  }, [timerIsActive]);

  useEffect(() => {
    if (boxingSession?.status !== "running" || boxingProgress?.status !== "complete") return;
    setBoxingSession((current) => current ? advanceBoxingSession(current, nowMs) : current);
  }, [boxingProgress, boxingSession, nowMs]);

  useEffect(() => {
    if (weightsSession?.status !== "resting" || weightsRestProgress?.status !== "complete") return;
    setWeightsSession((current) => current ? advanceWeightsSession(current, nowMs) : current);
  }, [nowMs, weightsRestProgress, weightsSession]);

  const ensureNotifications = async (): Promise<boolean> => {
    try {
      const allowed = await requestNotificationPermission();
      setNotificationsAllowed(allowed);
      if (!allowed) {
        Alert.alert(
          "Avisos desactivados",
          "La sesión seguirá funcionando en pantalla, pero iOS no podrá avisarte en segundo plano. Puedes habilitarlos en Ajustes.",
        );
      }
      return allowed;
    } catch (error) {
      console.warn("No se pudo consultar el permiso de notificaciones:", error);
      setNotificationsAllowed(false);
      Alert.alert("Avisos no disponibles", "No se pudo solicitar permiso para las notificaciones.");
      return false;
    }
  };

  const testLocalNotification = async () => {
    const allowed = await ensureNotifications();
    if (!allowed) return;

    try {
      await scheduleTestNotification();
      Alert.alert("Aviso programado", "El sonido de prueba debería llegar en 5 segundos.");
    } catch (error) {
      console.warn("No se pudo programar el aviso de prueba:", error);
      Alert.alert("No se pudo programar", "Revisa los permisos de notificaciones en iOS.");
    }
  };

  const runCheck = async () => {
    setCheckState({ status: "loading" });
    try {
      const result = await checkApi();
      setCheckState({ status: "success", result });
    } catch (error) {
      setCheckState({
        status: "error",
        message: error instanceof Error ? error.message : "Error desconocido.",
      });
    }
  };

  const showNotificationSchedulingError = (error: unknown) => {
    console.warn("No se pudo programar el aviso local:", error);
    Alert.alert("Aviso no programado", "El temporizador seguirá funcionando en pantalla.");
  };

  const startBoxing = async () => {
    if (checkState.status !== "success" || storageState !== "ready") return;
    const allowed = await ensureNotifications();
    const timestamp = Date.now();
    const session = startBoxingSession(checkState.result.boxing.phases, timestamp);
    setNowMs(timestamp);
    setWeightsSession(null);
    setBoxingSession(session);

    if (allowed) {
      try {
        await scheduleWorkoutNotifications(
          buildBoxingNotificationSchedule(session.phases, session.startedAtMs),
        );
      } catch (error) {
        showNotificationSchedulingError(error);
      }
    }
  };

  const startWeights = async () => {
    if (checkState.status !== "success" || storageState !== "ready") return;
    const allowed = await ensureNotifications();
    const session = startWeightsSession({
      exercise_name: checkState.result.weights.exercise_name,
      set_count: checkState.result.weights.set_count,
      rest_duration_seconds: checkState.result.weights.rest_duration_seconds,
    });
    setNowMs(Date.now());
    setBoxingSession(null);
    setWeightsSession(session);
    if (!allowed) await cancelWorkoutNotifications();
  };

  const pauseBoxing = () => {
    const timestamp = Date.now();
    setNowMs(timestamp);
    setBoxingSession((current) => current ? pauseBoxingSession(current, timestamp) : current);
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  const resumeBoxing = () => {
    if (!boxingSession || boxingSession.status !== "paused") return;
    const timestamp = Date.now();
    const session = resumeBoxingSession(boxingSession, timestamp);
    setNowMs(timestamp);
    setBoxingSession(session);
    if (notificationsAllowed) {
      scheduleWorkoutNotifications(buildBoxingNotificationSchedule(session.phases, session.startedAtMs))
        .catch(showNotificationSchedulingError);
    }
  };

  const completeSet = async () => {
    if (!weightsSession || weightsSession.status !== "working-set") return;
    const timestamp = Date.now();
    const session = completeWeightSet(weightsSession, timestamp);
    setNowMs(timestamp);
    setWeightsSession(session);

    if (session.status === "resting") {
      const allowed = notificationsAllowed ?? await ensureNotifications();
      if (!allowed) return;

      const alert = buildWeightsRestNotification(
        session.restStartedAtMs,
        session.plan.rest_duration_seconds,
        session.completedSets,
        session.plan.set_count,
      );
      try {
        await scheduleWorkoutNotifications([alert]);
      } catch (error) {
        showNotificationSchedulingError(error);
      }
    }
  };

  const pauseWeights = () => {
    const timestamp = Date.now();
    setNowMs(timestamp);
    setWeightsSession((current) => current ? pauseWeightsSession(current, timestamp) : current);
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  const resumeWeights = () => {
    if (!weightsSession || weightsSession.status !== "paused") return;
    const timestamp = Date.now();
    const session = resumeWeightsSession(weightsSession, timestamp);
    setNowMs(timestamp);
    setWeightsSession(session);
    if (notificationsAllowed && session.status === "resting") {
      const alert = buildWeightsRestNotification(
        session.restStartedAtMs,
        session.plan.rest_duration_seconds,
        session.completedSets,
        session.plan.set_count,
      );
      scheduleWorkoutNotifications([alert]).catch(showNotificationSchedulingError);
    }
  };

  const endBoxing = () => {
    setBoxingSession((current) => current ? endBoxingSession(current) : current);
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  const endWeights = () => {
    setWeightsSession((current) => current ? endWeightsSession(current) : current);
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Roundkeeper</Text>
        <Text style={styles.subtitle}>Prototipo de sesión y temporizador</Text>

        {storageState === "loading" && (
          <Text style={styles.secondary}>Restaurando sesión local…</Text>
        )}
        {storageState === "error" && (
          <Text style={styles.error}>No se pudo leer o guardar la sesión local.</Text>
        )}

        <View style={styles.section}>
          <Text style={styles.label}>API local</Text>
          <Text selectable style={styles.body}>
            {getApiBaseUrl() || "EXPO_PUBLIC_API_URL no configurada"}
          </Text>
          {checkState.status === "loading" ? (
            <ActivityIndicator accessibilityLabel="Consultando la API" />
          ) : (
            <Button title="Probar conexión" onPress={runCheck} />
          )}
          {checkState.status === "success" && (
            <Text style={styles.success}>Conexión correcta</Text>
          )}
          {checkState.status === "error" && (
            <Text selectable style={styles.error}>{checkState.message}</Text>
          )}
          <Button title="Probar aviso local (5 s)" onPress={testLocalNotification} />
        </View>

        {checkState.status === "success" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Planes piloto V5</Text>
            <Text style={styles.body}>
              Boxeo: {checkState.result.boxing.rounds} rounds ·{" "}
              {checkState.result.boxing.work_duration_seconds}s trabajo /{" "}
              {checkState.result.boxing.rest_duration_seconds}s descanso
            </Text>
            <Button
              title="Iniciar prueba de boxeo"
              onPress={startBoxing}
              disabled={boxingSession !== null || weightsSession !== null || storageState !== "ready"}
            />
            <Text style={styles.body}>
              Pesas: {checkState.result.weights.exercise_name} ·{" "}
              {checkState.result.weights.set_count} series · descanso{" "}
              {checkState.result.weights.rest_duration_seconds}s
            </Text>
            <Button
              title="Iniciar prueba de pesas"
              onPress={startWeights}
              disabled={boxingSession !== null || weightsSession !== null || storageState !== "ready"}
            />
          </View>
        )}

        {boxingSession && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sesión de boxeo</Text>
            {boxingSession.status === "running" && boxingProgress?.status === "running" && (
              <>
                <Text style={styles.timer}>{formatSeconds(boxingProgress.remainingSeconds)}</Text>
                <Text style={styles.body}>{boxingProgress.phase.label}</Text>
                <Button
                  title="Pausar"
                  onPress={pauseBoxing}
                />
              </>
            )}
            {boxingSession.status === "paused" && (
              <>
                <Text style={styles.body}>
                  Pausado · {boxingSession.pausedProgress.phase?.label ?? "Sesión"}
                </Text>
                <Text style={styles.timer}>{formatSeconds(boxingSession.pausedProgress.remainingSeconds)}</Text>
                <Button
                  title="Reanudar"
                  onPress={resumeBoxing}
                />
              </>
            )}
            {boxingSession.status === "complete" && (
              <Text style={styles.success}>Rounds completados</Text>
            )}
            {boxingSession.status === "ended" && (
              <Text style={styles.secondary}>Sesión finalizada</Text>
            )}
            {(boxingSession.status === "running" || boxingSession.status === "paused") ? (
              <Button
                title="Terminar sesión"
                color={PlatformColor("systemRed")}
                onPress={endBoxing}
              />
            ) : (
              <Button title="Volver a planes" onPress={() => setBoxingSession(null)} />
            )}
          </View>
        )}

        {weightsSession && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sesión de pesas</Text>
            {weightsSession.status === "working-set" && (
              <>
                <Text style={styles.body}>
                  Serie {weightsSession.completedSets + 1} de {weightsSession.plan.set_count}
                </Text>
                <Button
                  title="Marcar serie completada"
                  onPress={completeSet}
                />
              </>
            )}
            {weightsSession.status === "resting" && weightsRestProgress?.status === "running" && (
              <>
                <Text style={styles.body}>Descanso</Text>
                <Text style={styles.timer}>{formatSeconds(weightsRestProgress.remainingSeconds)}</Text>
                <Button
                  title="Pausar descanso"
                  onPress={pauseWeights}
                />
              </>
            )}
            {weightsSession.status === "paused" && (
              <>
                <Text style={styles.body}>
                  {weightsSession.resumeStatus === "resting" ? "Descanso pausado" : "Sesión pausada"}
                </Text>
                {weightsSession.resumeStatus === "resting" && (
                  <Text style={styles.timer}>{formatSeconds(Math.ceil(weightsSession.remainingRestMs / 1_000))}</Text>
                )}
                <Button
                  title="Reanudar"
                  onPress={resumeWeights}
                />
              </>
            )}
            {weightsSession.status === "complete" && (
              <Text style={styles.success}>Series completadas</Text>
            )}
            {weightsSession.status === "ended" && (
              <Text style={styles.secondary}>Sesión finalizada</Text>
            )}
            {(weightsSession.status === "working-set" || weightsSession.status === "resting" || weightsSession.status === "paused") ? (
              <Button
                title="Terminar sesión"
                color={PlatformColor("systemRed")}
                onPress={endWeights}
              />
            ) : (
              <Button title="Volver a planes" onPress={() => setWeightsSession(null)} />
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PlatformColor("systemBackground"),
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 28,
    gap: 20,
  },
  title: {
    color: PlatformColor("label"),
    fontSize: 34,
    fontWeight: "700",
  },
  subtitle: {
    color: PlatformColor("secondaryLabel"),
    fontSize: 17,
  },
  section: {
    gap: 12,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: PlatformColor("separator"),
  },
  sectionTitle: {
    color: PlatformColor("label"),
    fontSize: 20,
    fontWeight: "600",
  },
  label: {
    color: PlatformColor("secondaryLabel"),
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  body: {
    color: PlatformColor("label"),
    fontSize: 16,
    lineHeight: 23,
  },
  secondary: {
    color: PlatformColor("secondaryLabel"),
    fontSize: 14,
    lineHeight: 20,
  },
  timer: {
    color: PlatformColor("label"),
    fontSize: 48,
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
  },
  success: {
    color: PlatformColor("systemGreen"),
    fontSize: 17,
    fontWeight: "600",
  },
  error: {
    color: PlatformColor("systemRed"),
    fontSize: 15,
    lineHeight: 21,
  },
});
