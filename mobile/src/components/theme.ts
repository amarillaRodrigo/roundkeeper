import { PlatformColor, StyleSheet } from "react-native";

export const colors = {
  background: PlatformColor("systemBackground"),
  label: PlatformColor("label"),
  secondaryLabel: PlatformColor("secondaryLabel"),
  separator: PlatformColor("separator"),
  green: PlatformColor("systemGreen"),
  red: PlatformColor("systemRed"),
  blue: PlatformColor("systemBlue"),
  cardBackground: PlatformColor("secondarySystemBackground"),
  fill: PlatformColor("secondarySystemFill"),
};

export const sharedStyles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    paddingVertical: 28,
    gap: 20,
  },
  title: {
    color: colors.label,
    fontSize: 32,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.secondaryLabel,
    fontSize: 17,
    lineHeight: 23,
  },
  sectionTitle: {
    color: colors.label,
    fontSize: 20,
    fontWeight: "600",
  },
  label: {
    color: colors.secondaryLabel,
    fontSize: 13,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  body: {
    color: colors.label,
    fontSize: 16,
    lineHeight: 23,
  },
  secondary: {
    color: colors.secondaryLabel,
    fontSize: 14,
    lineHeight: 20,
  },
  timer: {
    color: colors.label,
    fontSize: 56,
    fontVariant: ["tabular-nums"],
    fontWeight: "700",
  },
  success: {
    color: colors.green,
    fontSize: 17,
    fontWeight: "600",
  },
  error: {
    color: colors.red,
    fontSize: 15,
    lineHeight: 21,
  },
  card: {
    backgroundColor: colors.cardBackground,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  cardTitle: {
    color: colors.label,
    fontSize: 18,
    fontWeight: "600",
  },
  badge: {
    color: colors.blue,
    fontSize: 16,
    fontWeight: "700",
  },
});
