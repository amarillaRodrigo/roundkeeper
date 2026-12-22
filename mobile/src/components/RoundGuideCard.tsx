import { StyleSheet, Text, View } from "react-native";

import type { GuideStep, PhaseGuide } from "../lib/workoutTypes";
import { colors, radius, sharedStyles } from "./theme";

const STEP_TONES: Record<GuideStep["kind"], { backgroundColor: string; color: string }> = {
  punch: { backgroundColor: colors.accent, color: colors.accentText },
  move: { backgroundColor: colors.canvasMid, color: colors.accentText },
  exercise: { backgroundColor: colors.concrete, color: colors.accentText },
};

interface RoundGuideCardProps {
  guide: PhaseGuide;
  heading?: string;
}

export function RoundGuideCard({ guide, heading }: RoundGuideCardProps) {
  // Si el único paso repite el título (típico en ejercicios sueltos), no se
  // muestra el chip duplicado.
  const visibleSteps = guide.steps.filter(
    (step) => !(step.code === null && step.label === guide.title),
  );

  return (
    <View style={[sharedStyles.card, styles.card]}>
      {heading ? <Text style={styles.heading}>{heading}</Text> : null}
      <Text style={styles.title}>{guide.title}</Text>
      {visibleSteps.length > 0 ? (
        <View style={styles.chips}>
          {visibleSteps.map((step, index) => {
            const tone = STEP_TONES[step.kind];
            return (
              <View
                key={`${step.kind}-${step.label}-${index}`}
                style={[styles.chip, { backgroundColor: tone.backgroundColor }]}
              >
                <Text style={[styles.chipText, { color: tone.color }]}>
                  {step.code ? `${step.label} (${step.code})` : step.label}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
      {guide.description ? <Text style={styles.description}>{guide.description}</Text> : null}
      {guide.defense || guide.footwork || guide.intensity || guide.focus ? (
        <View style={styles.details}>
          {guide.defense ? (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Defensa: </Text>
              {guide.defense}
            </Text>
          ) : null}
          {guide.footwork ? (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Pies: </Text>
              {guide.footwork}
            </Text>
          ) : null}
          {guide.intensity ? (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Intensidad: </Text>
              {guide.intensity}
            </Text>
          ) : null}
          {guide.focus ? (
            <Text style={styles.detailText}>
              <Text style={styles.detailLabel}>Foco: </Text>
              {guide.focus}
            </Text>
          ) : null}
        </View>
      ) : null}
      {guide.notation ? (
        <Text style={styles.notation}>Notación: {guide.notation}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    gap: 8,
  },
  heading: {
    color: colors.info,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: 20,
    lineHeight: 25,
    fontWeight: "700",
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    borderRadius: radius.sm,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  chipText: {
    fontSize: 14,
    lineHeight: 19,
    fontWeight: "700",
  },
  description: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
  },
  details: {
    gap: 4,
  },
  detailText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 21,
  },
  detailLabel: {
    color: colors.info,
    fontWeight: "700",
  },
  notation: {
    color: colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
});
