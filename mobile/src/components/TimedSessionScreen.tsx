import { ScrollView, StyleSheet, Text, View } from "react-native";

import { formatSeconds } from "../lib/format";
import { findNextWorkPhase } from "../lib/session";
import type { TimedSessionState } from "../lib/session";
import type { TimerProgress } from "../lib/timer";
import { RoundGuideCard } from "./RoundGuideCard";
import { TimerPanel } from "./TimerPanel";
import type { TimerTone } from "./TimerPanel";
import { colors, radius, sharedStyles } from "./theme";
import { ActionButton, Pill } from "./ui";

interface TimedSessionScreenProps {
  session: TimedSessionState;
  progress: TimerProgress;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  onBack: () => void;
}

function nextHeadingLabel(label: string, guideTitle: string): string {
  if (label === guideTitle) return "Siguiente";
  const suffix = ` · ${guideTitle}`;
  const base = label.endsWith(suffix) ? label.slice(0, -suffix.length) : label;
  return `Siguiente · ${base}`;
}

function FinishedCard({
  title,
  ended,
  onBack,
}: {
  title: string;
  ended: boolean;
  onBack: () => void;
}) {
  return (
    <View style={styles.finishedCard}>
      <Text style={[styles.finishedLabel, ended ? styles.finishedLabelEnded : null]}>
        {ended ? "Sesión finalizada" : "Sesión completada"}
      </Text>
      <Text style={sharedStyles.title}>{title}</Text>
      <ActionButton
        title="Volver al día"
        onPress={onBack}
        variant={ended ? "secondary" : "primary"}
      />
    </View>
  );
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
        <FinishedCard
          title={session.title}
          ended={session.status === "ended"}
          onBack={onBack}
        />
      </ScrollView>
    );
  }

  const activeProgress = session.status === "paused" ? session.pausedProgress : progress;
  if (activeProgress.status !== "running") {
    return (
      <ScrollView contentContainerStyle={sharedStyles.content}>
        <Text style={styles.sessionTitle}>{session.title}</Text>
        <ActionButton title="Volver al día" onPress={onBack} variant="secondary" />
      </ScrollView>
    );
  }

  const phase = activeProgress.phase;
  const isRest = phase.kind === "rest";
  const isPreparation = isRest && phase.label.startsWith("Preparación");
  const isTransition = isRest && phase.label.startsWith("Transición");
  const isPaused = session.status === "paused";
  const tone: TimerTone = !isRest
    ? "work"
    : isPreparation
      ? "prep"
      : isTransition
        ? "transition"
        : "rest";
  const nextWork = isRest
    ? findNextWorkPhase(session.phases, activeProgress.phaseIndex)
    : null;
  const urgent = !isRest && activeProgress.remainingSeconds <= 10;
  const elapsed = 1 - activeProgress.remainingSeconds / phase.duration_seconds;

  return (
    <View style={styles.screen}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.sessionTitle}>{session.title}</Text>
          {isPaused ? <Pill label="Pausado" tone="gold" /> : null}
        </View>

        {!isRest && phase.guide ? <RoundGuideCard guide={phase.guide} /> : null}

        {isRest && nextWork?.guide ? (
          <RoundGuideCard
            guide={nextWork.guide}
            heading={nextHeadingLabel(nextWork.label, nextWork.guide.title)}
          />
        ) : null}
        {isRest && !nextWork ? (
          <Text style={sharedStyles.secondary}>Último descanso antes de terminar el bloque.</Text>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.controls}>
          <View style={styles.controlSlot}>
            {isPaused ? (
              <ActionButton title="Reanudar" onPress={onResume} variant="primary" compact />
            ) : (
              <ActionButton title="Pausar" onPress={onPause} variant="secondary" compact />
            )}
          </View>
          <View style={styles.controlSlot}>
            <ActionButton title="Terminar sesión" onPress={onEnd} variant="danger" compact />
          </View>
        </View>

        <TimerPanel
          tone={tone}
          seconds={formatSeconds(activeProgress.remainingSeconds)}
          subtitle={phase.label}
          progress={elapsed}
          urgent={urgent}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 14,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  sessionTitle: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  controls: {
    flexDirection: "row",
    gap: 10,
  },
  controlSlot: {
    flex: 1,
  },
  finishedCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 20,
    gap: 14,
  },
  finishedLabel: {
    color: colors.warning,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  finishedLabelEnded: {
    color: colors.textMuted,
  },
});
