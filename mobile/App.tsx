import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, AppState, Button, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { CatalogScreen } from "./src/components/CatalogScreen";
import type { CatalogState } from "./src/components/CatalogScreen";
import { DayScreen } from "./src/components/DayScreen";
import { StrengthSessionScreen } from "./src/components/StrengthSessionScreen";
import { TimedSessionScreen } from "./src/components/TimedSessionScreen";
import { colors, sharedStyles } from "./src/components/theme";
import { getApiBaseUrl } from "./src/lib/api";
import { fetchCatalog, fetchCatalogDay } from "./src/lib/catalog";
import {
  buildStrengthRestNotification,
  buildTimedNotificationSchedule,
} from "./src/lib/notificationSchedule";
import type { AlertSound } from "./src/lib/notificationSchedule";
import {
  cancelWorkoutNotifications,
  getNotificationPermission,
  requestNotificationPermission,
  scheduleTestNotification,
  scheduleWorkoutNotifications,
} from "./src/lib/notifications";
import { installNotificationSounds } from "./src/lib/notificationSounds";
import {
  advanceStrengthSession,
  advanceTimedSession,
  completeStrengthSet,
  endStrengthSession,
  endTimedSession,
  getStrengthNextStep,
  getStrengthRestProgress,
  getTimedSessionProgress,
  pauseStrengthSession,
  pauseTimedSession,
  resumeStrengthSession,
  resumeTimedSession,
  startStrengthSession,
  startTimedSession,
} from "./src/lib/session";
import type { StrengthSessionState, TimedSessionState } from "./src/lib/session";
import { loadSessionSnapshot, saveSessionSnapshot } from "./src/lib/sessionStorage";
import type {
  CatalogDay,
  LinearSession,
  StrengthBlock,
} from "./src/lib/workoutTypes";

type StorageState = "loading" | "ready" | "error";

type DayViewState =
  | { status: "catalog" }
  | { status: "loading"; dayId: string }
  | { status: "loaded"; day: CatalogDay }
  | { status: "error"; dayId: string; message: string };

export default function App() {
  const [catalogState, setCatalogState] = useState<CatalogState>({ status: "loading" });
  const [dayView, setDayView] = useState<DayViewState>({ status: "catalog" });
  const [timedSession, setTimedSession] = useState<TimedSessionState | null>(null);
  const [strengthSession, setStrengthSession] = useState<StrengthSessionState | null>(null);
  const [storageState, setStorageState] = useState<StorageState>("loading");
  const [notificationsAllowed, setNotificationsAllowed] = useState<boolean | null>(null);
  const [customSoundsAvailable, setCustomSoundsAvailable] = useState<boolean | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const timedProgress = timedSession
    ? getTimedSessionProgress(timedSession, nowMs)
    : null;
  const strengthRestProgress = strengthSession?.status === "resting"
    ? getStrengthRestProgress(strengthSession, nowMs)
    : null;
  const timerIsActive =
    timedSession?.status === "running" || strengthSession?.status === "resting";

  const loadCatalog = async () => {
    setCatalogState({ status: "loading" });
    try {
      const days = await fetchCatalog();
      setCatalogState({ status: "success", days });
    } catch (error) {
      setCatalogState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Error desconocido al cargar el catálogo.",
      });
    }
  };

  useEffect(() => {
    void loadCatalog();
  }, []);

  useEffect(() => {
    let mounted = true;
    loadSessionSnapshot()
      .then((snapshot) => {
        if (!mounted) return;
        setTimedSession(snapshot?.timedSession ?? null);
        setStrengthSession(snapshot?.strengthSession ?? null);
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
    let mounted = true;
    installNotificationSounds()
      .then((available) => {
        if (mounted) setCustomSoundsAvailable(available);
      })
      .catch(() => {
        if (mounted) setCustomSoundsAvailable(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (storageState !== "ready") return;
    saveSessionSnapshot(timedSession, strengthSession).catch((error: unknown) => {
      console.warn("No se pudo guardar la sesión local:", error);
      setStorageState("error");
    });
  }, [strengthSession, storageState, timedSession]);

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
    if (timedSession?.status !== "running" || timedProgress?.status !== "complete") return;
    setTimedSession((current) => (current ? advanceTimedSession(current, nowMs) : current));
  }, [nowMs, timedProgress, timedSession]);

  useEffect(() => {
    if (strengthSession?.status !== "resting" || strengthRestProgress?.status !== "complete") {
      return;
    }
    setStrengthSession((current) =>
      current ? advanceStrengthSession(current, nowMs) : current,
    );
  }, [nowMs, strengthRestProgress, strengthSession]);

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

  const testLocalNotification = async (sound: AlertSound) => {
    const allowed = await ensureNotifications();
    if (!allowed) return;

    try {
      await scheduleTestNotification(sound);
      const label =
        sound === "bell"
          ? "La campana de prueba"
          : sound === "ten_seconds"
            ? "La matraca de prueba"
            : "El aviso de prueba";
      const fallbackNote =
        sound !== "default" && customSoundsAvailable === false
          ? " Los sonidos propios no están disponibles; se usará el sonido del sistema."
          : "";
      Alert.alert("Aviso programado", `${label} debería llegar en 5 segundos.${fallbackNote}`);
    } catch (error) {
      console.warn("No se pudo programar el aviso de prueba:", error);
      Alert.alert("No se pudo programar", "Revisa los permisos de notificaciones en iOS.");
    }
  };

  const showNotificationSchedulingError = (error: unknown) => {
    console.warn("No se pudo programar el aviso local:", error);
    Alert.alert("Aviso no programado", "El temporizador seguirá funcionando en pantalla.");
  };

  const openDay = async (dayId: string) => {
    setDayView({ status: "loading", dayId });
    try {
      const day = await fetchCatalogDay(dayId);
      setDayView({ status: "loaded", day });
    } catch (error) {
      setDayView({
        status: "error",
        dayId,
        message: error instanceof Error ? error.message : "No se pudo cargar el día.",
      });
    }
  };

  const startLinearBlock = async (linear: LinearSession) => {
    if (dayView.status !== "loaded" || storageState !== "ready") return;
    const allowed = await ensureNotifications();
    const timestamp = Date.now();
    const session = startTimedSession(
      dayView.day.day_id,
      `${dayView.day.day_id}-linear`,
      `${dayView.day.day_name} · ${linear.title}`,
      linear.phases,
      timestamp,
    );
    setNowMs(timestamp);
    setStrengthSession(null);
    setTimedSession(session);

    if (allowed) {
      try {
        await scheduleWorkoutNotifications(
          buildTimedNotificationSchedule(session.phases, session.startedAtMs),
        );
      } catch (error) {
        showNotificationSchedulingError(error);
      }
    } else {
      cancelWorkoutNotifications().catch(showNotificationSchedulingError);
    }
  };

  const startStrengthBlock = async (block: StrengthBlock) => {
    if (dayView.status !== "loaded" || storageState !== "ready") return;
    const allowed = await ensureNotifications();
    const session = startStrengthSession({
      dayId: dayView.day.day_id,
      blockId: block.block_id,
      title: block.title,
      exercises: block.exercises.map((exercise) => ({
        exercise_id: exercise.exercise_id,
        name: exercise.name,
        description: exercise.description,
        set_count: exercise.set_count,
        prescription: exercise.prescription,
        target_reps: exercise.target_reps,
        tempo: exercise.tempo,
        rest_duration_seconds: exercise.rest_duration_seconds,
        rest_note: exercise.rest_note,
        note: exercise.note,
      })),
    });
    setNowMs(Date.now());
    setTimedSession(null);
    setStrengthSession(session);
    if (!allowed) {
      cancelWorkoutNotifications().catch(showNotificationSchedulingError);
    }
  };

  const pauseTimed = () => {
    const timestamp = Date.now();
    setNowMs(timestamp);
    setTimedSession((current) => (current ? pauseTimedSession(current, timestamp) : current));
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  const resumeTimed = () => {
    if (!timedSession || timedSession.status !== "paused") return;
    const timestamp = Date.now();
    const session = resumeTimedSession(timedSession, timestamp);
    setNowMs(timestamp);
    setTimedSession(session);
    if (notificationsAllowed) {
      scheduleWorkoutNotifications(
        buildTimedNotificationSchedule(session.phases, session.startedAtMs),
      ).catch(showNotificationSchedulingError);
    }
  };

  const endTimed = () => {
    setTimedSession((current) => (current ? endTimedSession(current) : current));
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  const scheduleStrengthRest = async (session: StrengthSessionState) => {
    if (session.status !== "resting") return;
    const allowed = notificationsAllowed ?? (await ensureNotifications());
    if (!allowed) return;
    const nextStep = getStrengthNextStep(session);
    if (!nextStep) return;
    try {
      await scheduleWorkoutNotifications([
        buildStrengthRestNotification(
          session.restStartedAtMs,
          session.restDurationSeconds,
          nextStep,
        ),
      ]);
    } catch (error) {
      showNotificationSchedulingError(error);
    }
  };

  const completeSet = async () => {
    if (!strengthSession || strengthSession.status !== "working-set") return;
    const timestamp = Date.now();
    const session = completeStrengthSet(strengthSession, timestamp);
    setNowMs(timestamp);
    setStrengthSession(session);

    if (session.status === "resting") {
      await scheduleStrengthRest(session);
    } else if (session.status === "complete") {
      cancelWorkoutNotifications().catch(showNotificationSchedulingError);
    }
  };

  const pauseStrength = () => {
    const timestamp = Date.now();
    setNowMs(timestamp);
    setStrengthSession((current) =>
      current ? pauseStrengthSession(current, timestamp) : current,
    );
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  const resumeStrength = () => {
    if (!strengthSession || strengthSession.status !== "paused") return;
    const timestamp = Date.now();
    const session = resumeStrengthSession(strengthSession, timestamp);
    setNowMs(timestamp);
    setStrengthSession(session);
    if (session.status === "resting") {
      void scheduleStrengthRest(session);
    }
  };

  const endStrength = () => {
    setStrengthSession((current) => (current ? endStrengthSession(current) : current));
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
  };

  const leaveSession = () => {
    const dayId = timedSession?.dayId ?? strengthSession?.plan.dayId ?? null;
    setTimedSession(null);
    setStrengthSession(null);
    cancelWorkoutNotifications().catch(showNotificationSchedulingError);
    if (dayId) {
      void openDay(dayId);
    } else {
      setDayView({ status: "catalog" });
    }
  };

  let content;
  if (timedSession) {
    const progress =
      timedProgress ??
      ({
        status: "complete",
        phaseIndex: null,
        phase: null,
        remainingSeconds: 0,
        phaseEndsAtMs: null,
      } as const);
    content = (
      <TimedSessionScreen
        session={timedSession}
        progress={progress}
        onPause={pauseTimed}
        onResume={resumeTimed}
        onEnd={endTimed}
        onBack={leaveSession}
      />
    );
  } else if (strengthSession) {
    content = (
      <StrengthSessionScreen
        session={strengthSession}
        restProgress={strengthRestProgress}
        onCompleteSet={completeSet}
        onPause={pauseStrength}
        onResume={resumeStrength}
        onEnd={endStrength}
        onBack={leaveSession}
      />
    );
  } else if (dayView.status === "loading") {
    content = (
      <View style={styles.messageScreen}>
        <ActivityIndicator accessibilityLabel="Cargando día" />
        <Text style={sharedStyles.secondary}>Cargando día…</Text>
        <Button title="Volver al catálogo" onPress={() => setDayView({ status: "catalog" })} />
      </View>
    );
  } else if (dayView.status === "error") {
    const failedDayId = dayView.dayId;
    content = (
      <View style={styles.messageScreen}>
        <Text selectable style={sharedStyles.error}>
          {dayView.message}
        </Text>
        <Button title="Reintentar" onPress={() => void openDay(failedDayId)} />
        <Button title="Volver al catálogo" onPress={() => setDayView({ status: "catalog" })} />
      </View>
    );
  } else if (dayView.status === "loaded") {
    content = (
      <DayScreen
        day={dayView.day}
        storageStatus={storageState}
        onBack={() => setDayView({ status: "catalog" })}
        onStartTimed={startLinearBlock}
        onStartStrength={startStrengthBlock}
      />
    );
  } else {
    content = (
      <CatalogScreen
        catalogState={catalogState}
        apiBaseUrl={getApiBaseUrl()}
        notificationsAllowed={notificationsAllowed}
        customSoundsAvailable={customSoundsAvailable}
        storageLoading={storageState === "loading"}
        storageError={storageState === "error"}
        onRetry={() => void loadCatalog()}
        onSelectDay={(dayId) => void openDay(dayId)}
        onTestBell={() => void testLocalNotification("bell")}
        onTestTenSeconds={() => void testLocalNotification("ten_seconds")}
      />
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="auto" />
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  messageScreen: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 28,
    gap: 16,
  },
});
