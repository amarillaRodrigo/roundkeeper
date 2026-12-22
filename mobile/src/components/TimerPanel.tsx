import { StyleSheet, Text, View } from "react-native";

import { colors, radius } from "./theme";

export type TimerTone = "work" | "prep" | "rest" | "transition";

const TONE_PILLS: Record<TimerTone, { label: string; backgroundColor: string; color: string }> = {
  work: {
    label: "Trabajo",
    backgroundColor: colors.accent,
    color: colors.accentText,
  },
  prep: {
    label: "Preparación",
    backgroundColor: colors.info,
    color: colors.infoText,
  },
  rest: {
    label: "Descanso",
    backgroundColor: colors.canvasMid,
    color: colors.accentText,
  },
  transition: {
    label: "Transición",
    backgroundColor: colors.warning,
    color: colors.warningText,
  },
};

interface TimerPanelProps {
  tone: TimerTone;
  seconds: string;
  subtitle: string;
  /** Progreso de la fase actual entre 0 y 1. */
  progress: number;
  /** Últimos 10 segundos de trabajo: dígitos y progreso en ocre. */
  urgent?: boolean;
}

function stripPhasePrefix(subtitle: string, phaseLabel: string): string {
  const prefix = `${phaseLabel} · `.toLowerCase();
  return subtitle.toLowerCase().startsWith(prefix) ? subtitle.slice(prefix.length) : subtitle;
}

/**
 * Panel de lona: el componente firma del entrenamiento activo. Una sola pieza
 * compacta con la fase, el tiempo grande, el título de la fase y el progreso,
 * pensada para que el entrenamiento completo entre en una pantalla.
 */
export function TimerPanel({ tone, seconds, subtitle, progress, urgent = false }: TimerPanelProps) {
  const tonePill = TONE_PILLS[tone];
  const clamped = Math.min(1, Math.max(0, progress));
  const fillWidth = `${Math.round(clamped * 100)}%` as `${number}%`;
  const displaySubtitle = stripPhasePrefix(subtitle, tonePill.label);

  return (
    <View style={styles.panel}>
      <View style={styles.topRow}>
        <View style={[styles.pill, { backgroundColor: tonePill.backgroundColor }]}>
          <Text style={[styles.pillText, { color: tonePill.color }]}>{tonePill.label}</Text>
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.7}
          style={[styles.seconds, urgent ? styles.secondsUrgent : null]}
        >
          {seconds}
        </Text>
      </View>

      <Text style={styles.subtitle}>{displaySubtitle}</Text>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            urgent ? styles.fillUrgent : null,
            { width: fillWidth },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.canvasDeep,
    borderColor: colors.canvasMid,
    borderWidth: 1,
    borderRadius: radius.xl,
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 8,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  pill: {
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  pillText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  seconds: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 68,
    lineHeight: 74,
    fontWeight: "800",
    letterSpacing: -1.5,
    fontVariant: ["tabular-nums"],
  },
  secondsUrgent: {
    color: colors.warning,
  },
  subtitle: {
    color: colors.text,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: "700",
  },
  track: {
    alignSelf: "stretch",
    height: 6,
    marginTop: 4,
    borderRadius: radius.pill,
    backgroundColor: "rgba(210, 208, 200, 0.16)",
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    borderRadius: radius.pill,
    backgroundColor: colors.info,
  },
  fillUrgent: {
    backgroundColor: colors.warning,
  },
});
