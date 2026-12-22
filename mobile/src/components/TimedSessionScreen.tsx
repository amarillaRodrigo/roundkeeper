import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

import { formatSeconds } from "../lib/format";
import { findNextWorkPhase } from "../lib/session";
import type { TimedSessionState } from "../lib/session";
import type { TimerProgress } from "../lib/timer";
import { RoundGuideCard } from "./RoundGuideCard";
import { colors, sharedStyles } from "./theme";

interface TimedSessionScreenProps {
  session: TimedSessionState;
  progress: TimerProgress;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  onBack: () => void;
}

export function TimedSessionScreen({
  session,
  progress,
  onPause,
  onResume,
  onEnd,
  onBack,
}: TimedSessionScreenProps) {
  const finished =
    session.status === "complete" ||
    session.status === "ended" ||
    progress.status === "complete";

  if (finished) {
    return (
      <ScrollView contentContainerStyle={sharedStyles.content}>
        <Text style={sharedStyles.title}>{session.title}</Text>
        {session.status === "ended" ? (
          <Text style={sharedStyles.secondary}>Sesión finalizada</Text>
        ) : (
          <Text style={sharedStyles.success}>Sesión completada</Text>
        )}
        <Button title="Volver al día" onPress={onBack} />
      </ScrollView>
    );
  }

  const activeProgress = session.status === "paused" ? session.pausedProgress : progress;
  if (activeProgress.status !== "running") {
    return (
      <ScrollView contentContainerStyle={sharedStyles.content}>
        <Text style={sharedStyles.title}>{session.title}</Text>
        <Button title="Volver al día" onPress={onBack} />
      </ScrollView>
    );
  }

  const phase = activeProgress.phase;
  const isRest = phase.kind === "rest";
  const isPreparation = isRest && phase.label.startsWith("Preparación");
  const isTransition = isRest && phase.label.startsWith("Transición");
  const restHeading = isPreparation ? "Preparación" : isTransition ? "Transición" : "Descanso";
  const nextWork = isRest
    ? findNextWorkPhase(session.phases, activeProgress.phaseIndex)
    : null;

  return (
    <ScrollView contentContainerStyle={sharedStyles.content}>
      <Text style={sharedStyles.title}>{session.title}</Text>
      {session.status === "paused" ? <Text style={sharedStyles.badge}>Pausado</Text> : null}

      <View style={styles.timerBlock}>
        <Text style={sharedStyles.label}>{isRest ? restHeading : "Trabajo"}</Text>
        <Text style={sharedStyles.timer}>{formatSeconds(activeProgress.remainingSeconds)}</Text>
        <Text style={sharedStyles.body}>{phase.label}</Text>
      </View>

      {!isRest && phase.guide ? <RoundGuideCard guide={phase.guide} /> : null}

      {isRest && nextWork?.guide ? (
        <RoundGuideCard guide={nextWork.guide} heading={`Siguiente · ${nextWork.label}`} />
      ) : null}
      {isRest && !nextWork ? (
        <Text style={sharedStyles.secondary}>Último descanso antes de terminar el bloque.</Text>
      ) : null}

      {session.status === "paused" ? (
        <Button title="Reanudar" onPress={onResume} />
      ) : (
        <Button title="Pausar" onPress={onPause} />
      )}
      <Button title="Terminar sesión" color={colors.red} onPress={onEnd} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  timerBlock: {
    gap: 4,
  },
});
