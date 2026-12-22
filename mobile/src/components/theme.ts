import { StyleSheet } from "react-native";

/**
 * Identidad "La lona de noche": paleta de arena aportada por el usuario más
 * cuatro tonos de soporte derivados para superficies, líneas y textos
 * secundarios legibles sobre fondo oscuro. Ver DESIGN.md en la raíz.
 */
export const palette = {
  arenaBlack: "#111214",
  surface: "#1B1D1E",
  concreteShadow: "#2D2E2C",
  concreteLit: "#4E4F4B",
  line: "#383936",
  textMuted: "#A6A49C",
  dangerText: "#E3908A",
  errorText: "#E58C86",
  canvasDeep: "#133F4F",
  canvasMid: "#1E5C70",
  canvasLit: "#2A7289",
  cornerRed: "#8F2426",
  cornerRedDeep: "#6B1B1D",
  brassGold: "#C9A732",
  cream: "#D2D0C8",
  iceBlue: "#6AAEB8",
  leatherBronze: "#8C5A3C",
} as const;

export const colors = {
  background: palette.arenaBlack,
  surface: palette.surface,
  surfaceRaised: palette.concreteShadow,
  surfacePressed: "#242523",
  border: palette.line,
  borderStrong: palette.concreteLit,
  text: palette.cream,
  textMuted: palette.textMuted,
  textDanger: palette.dangerText,
  error: palette.errorText,
  accent: palette.cornerRed,
  accentPressed: palette.cornerRedDeep,
  accentText: palette.cream,
  canvasDeep: palette.canvasDeep,
  canvasMid: palette.canvasMid,
  canvasLit: palette.canvasLit,
  warning: palette.brassGold,
  warningText: palette.arenaBlack,
  info: palette.iceBlue,
  infoText: palette.arenaBlack,
  concrete: palette.concreteLit,
  bronze: palette.leatherBronze,
} as const;

export const radius = {
  sm: 10,
  md: 16,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
} as const;

export const sharedStyles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.lg,
    paddingTop: 16,
    paddingBottom: 32,
    gap: spacing.md,
  },
  title: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 38,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 17,
    lineHeight: 24,
  },
  label: {
    color: colors.info,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  body: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 25,
  },
  secondary: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  error: {
    color: colors.error,
    fontSize: 15,
    lineHeight: 22,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 18,
    gap: 10,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
  },
});
