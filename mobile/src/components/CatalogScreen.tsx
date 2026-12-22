import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

import type { DaySummary } from "../lib/workoutTypes";
import { colors, radius, sharedStyles } from "./theme";
import { ActionButton, Pill } from "./ui";

export type CatalogState =
  | { status: "loading" }
  | { status: "success"; days: DaySummary[] }
  | { status: "error"; message: string };

const DAY_IDS_BY_WEEKDAY = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

interface CatalogScreenProps {
  catalogState: CatalogState;
  notificationsAllowed: boolean | null;
  storageLoading: boolean;
  storageError: boolean;
  onRetry: () => void;
  onSelectDay: (dayId: string) => void;
}

export function CatalogScreen({
  catalogState,
  notificationsAllowed,
  storageLoading,
  storageError,
  onRetry,
  onSelectDay,
}: CatalogScreenProps) {
  const todayId = DAY_IDS_BY_WEEKDAY[new Date().getDay()];

  return (
    <ScrollView contentContainerStyle={sharedStyles.content}>
      <View style={styles.hero}>
        <Text style={sharedStyles.title}>Roundkeeper</Text>
        <View style={styles.heroRule} />
        <Text style={sharedStyles.subtitle}>Rutinas V5 · elige un día y un bloque</Text>
      </View>

      {storageLoading ? (
        <Text style={sharedStyles.secondary}>Restaurando sesión local…</Text>
      ) : null}
      {storageError ? (
        <Text style={sharedStyles.error}>No se pudo leer o guardar la sesión local.</Text>
      ) : null}
      {notificationsAllowed === false ? (
        <View style={styles.notice}>
          <Text style={sharedStyles.secondary}>
            Avisos desactivados: el temporizador funciona solo en pantalla.
          </Text>
        </View>
      ) : null}

      {catalogState.status === "loading" ? (
        <View style={styles.stateBlock}>
          <ActivityIndicator accessibilityLabel="Cargando catálogo" color={colors.info} />
          <Text style={sharedStyles.secondary}>Cargando catálogo…</Text>
        </View>
      ) : null}

      {catalogState.status === "error" ? (
        <View style={[sharedStyles.card, styles.errorCard]}>
          <Text selectable style={sharedStyles.error}>
            {catalogState.message}
          </Text>
          <ActionButton title="Reintentar" onPress={onRetry} variant="primary" />
        </View>
      ) : null}

      {catalogState.status === "success" ? (
        <View style={styles.list}>
          {catalogState.days.map((day) => {
            const isToday = day.day_id === todayId;
            return (
              <View
                key={day.day_id}
                style={[sharedStyles.card, isToday ? styles.todayCard : null]}
              >
                <View style={styles.dayHeader}>
                  <Text style={styles.dayName}>{day.day_name}</Text>
                  {isToday ? (
                    <Pill label="Hoy" tone="gold" />
                  ) : day.is_rest_day ? (
                    <Pill label="Descanso" tone="teal" />
                  ) : null}
                </View>
                <Text style={styles.focus}>{day.focus}</Text>
                {day.is_rest_day ? (
                  <Text style={sharedStyles.secondary}>
                    Descanso total · sin sesiones programadas
                  </Text>
                ) : (
                  <Text style={sharedStyles.secondary}>
                    {day.blocks.map((block) => block.title).join(" · ")}
                  </Text>
                )}
                <ActionButton
                  title={day.is_rest_day ? "Ver descanso" : "Ver día"}
                  onPress={() => onSelectDay(day.day_id)}
                  variant={isToday && !day.is_rest_day ? "primary" : "secondary"}
                />
              </View>
            );
          })}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  hero: {
    gap: 10,
  },
  heroRule: {
    width: 44,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.accent,
  },
  notice: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: 14,
  },
  stateBlock: {
    alignItems: "flex-start",
    gap: 10,
    paddingTop: 8,
  },
  errorCard: {
    gap: 14,
  },
  list: {
    gap: 14,
  },
  todayCard: {
    borderColor: colors.canvasLit,
  },
  dayHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dayName: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  focus: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 22,
  },
});
