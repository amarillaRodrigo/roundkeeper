import { StyleSheet, Text, View } from "react-native";

import type { PhaseGuide } from "../lib/workoutTypes";
import { colors, sharedStyles } from "./theme";

interface RoundGuideCardProps {
  guide: PhaseGuide;
  heading?: string;
}

export function RoundGuideCard({ guide, heading }: RoundGuideCardProps) {
  return (
    <View style={sharedStyles.card}>
      {heading ? <Text style={sharedStyles.label}>{heading}</Text> : null}
      <Text style={sharedStyles.cardTitle}>{guide.title}</Text>
      {guide.steps.length > 0 ? (
        <View style={styles.chips}>
          {guide.steps.map((step, index) => (
            <View
              key={`${step.kind}-${step.label}-${index}`}
              style={[
                styles.chip,
                step.kind === "punch" ? styles.punchChip : null,
                step.kind === "move" ? styles.moveChip : null,
              ]}
            >
              <Text style={styles.chipText}>
                {step.code ? `${step.label} (${step.code})` : step.label}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
      {guide.description ? <Text style={sharedStyles.body}>{guide.description}</Text> : null}
      {guide.defense ? (
        <Text style={sharedStyles.body}>
          <Text style={styles.detailLabel}>Defensa: </Text>
          {guide.defense}
        </Text>
      ) : null}
      {guide.footwork ? (
        <Text style={sharedStyles.body}>
          <Text style={styles.detailLabel}>Pies: </Text>
          {guide.footwork}
        </Text>
      ) : null}
      {guide.intensity ? (
        <Text style={sharedStyles.body}>
          <Text style={styles.detailLabel}>Intensidad: </Text>
          {guide.intensity}
        </Text>
      ) : null}
      {guide.focus ? (
        <Text style={sharedStyles.body}>
          <Text style={styles.detailLabel}>Foco: </Text>
          {guide.focus}
        </Text>
      ) : null}
      {guide.notation ? (
        <Text style={sharedStyles.secondary}>Notación: {guide.notation}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    backgroundColor: colors.fill,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  punchChip: {
    borderColor: colors.blue,
  },
  moveChip: {
    borderColor: colors.green,
  },
  chipText: {
    color: colors.label,
    fontSize: 15,
    fontWeight: "600",
  },
  detailLabel: {
    fontWeight: "700",
  },
});
