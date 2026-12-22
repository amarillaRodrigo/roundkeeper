import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, radius } from "./theme";

export type PillTone = "red" | "gold" | "sky" | "teal" | "neutral";

const PILL_TONES: Record<PillTone, { backgroundColor: string; color: string }> = {
  red: { backgroundColor: colors.accent, color: colors.accentText },
  gold: { backgroundColor: colors.warning, color: colors.warningText },
  sky: { backgroundColor: colors.info, color: colors.infoText },
  teal: { backgroundColor: colors.canvasMid, color: colors.accentText },
  neutral: { backgroundColor: colors.surfaceRaised, color: colors.text },
};

interface PillProps {
  label: string;
  tone?: PillTone;
}

export function Pill({ label, tone = "neutral" }: PillProps) {
  const toneStyle = PILL_TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: toneStyle.backgroundColor }]}>
      <Text style={[styles.pillText, { color: toneStyle.color }]}>{label}</Text>
    </View>
  );
}

type ActionButtonVariant = "primary" | "secondary" | "danger";

interface ActionButtonProps {
  title: string;
  onPress: () => void;
  variant?: ActionButtonVariant;
  disabled?: boolean;
  /** Más bajo y con texto más chico, para compartir fila con otro botón. */
  compact?: boolean;
}

export function ActionButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  compact = false,
}: ActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact ? styles.buttonCompact : null,
        styles[variant],
        pressed && !disabled ? styles[`${variant}Pressed`] : null,
        disabled ? styles.disabled : null,
      ]}
    >
      <Text
        numberOfLines={compact ? 1 : undefined}
        adjustsFontSizeToFit={compact}
        minimumFontScale={compact ? 0.8 : undefined}
        style={[
          styles.buttonText,
          compact ? styles.buttonTextCompact : null,
          variant === "danger" ? styles.dangerText : null,
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

interface BackLinkProps {
  label?: string;
  onPress: () => void;
}

export function BackLink({ label = "Catálogo", onPress }: BackLinkProps) {
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.backLink, pressed ? styles.backLinkPressed : null]}
    >
      <Text style={styles.backLinkText}>‹ {label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillText: {
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  button: {
    minHeight: 56,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonCompact: {
    minHeight: 50,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  primary: {
    backgroundColor: colors.accent,
    borderColor: colors.accentPressed,
  },
  primaryPressed: {
    backgroundColor: colors.accentPressed,
  },
  secondary: {
    backgroundColor: colors.surfaceRaised,
    borderColor: colors.borderStrong,
  },
  secondaryPressed: {
    backgroundColor: colors.surfacePressed,
  },
  danger: {
    backgroundColor: colors.surface,
    borderColor: colors.accentPressed,
  },
  dangerPressed: {
    backgroundColor: "#1F1415",
  },
  disabled: {
    opacity: 0.45,
  },
  buttonText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "800",
    letterSpacing: 1,
    textTransform: "uppercase",
    textAlign: "center",
  },
  buttonTextCompact: {
    fontSize: 13,
    lineHeight: 18,
    letterSpacing: 0.8,
  },
  dangerText: {
    color: colors.textDanger,
  },
  backLink: {
    alignSelf: "flex-start",
    minHeight: 44,
    justifyContent: "center",
    paddingRight: 12,
  },
  backLinkPressed: {
    opacity: 0.6,
  },
  backLinkText: {
    color: colors.info,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
  },
});
