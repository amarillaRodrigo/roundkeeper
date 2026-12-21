import { ActivityIndicator, Button, ScrollView, StyleSheet, Text, View } from "react-native";

import type { DaySummary } from "../lib/workoutTypes";
import { colors, sharedStyles } from "./theme";

export type CatalogState =
  | { status: "loading" }
  | { status: "success"; days: DaySummary[] }
  | { status: "error"; message: string };

interface CatalogScreenProps {
  catalogState: CatalogState;
  apiBaseUrl: string;
  notificationsAllowed: boolean | null;
  customSoundsAvailable: boolean | null;
  storageLoading: boolean;
  storageError: boolean;
  onRetry: () => void;
  onSelectDay: (dayId: string) => void;
  onTestBell: () => void;
  onTestTenSeconds: () => void;
}

export function CatalogScreen({
  catalogState,
  apiBaseUrl,
  notificationsAllowed,
  customSoundsAvailable,
  storageLoading,
  storageError,
  onRetry,
  onSelectDay,
  onTestBell,
  onTestTenSeconds,
}: CatalogScreenProps) {
  return (
    <ScrollView contentContainerStyle={sharedStyles.content}>
      <Text style={sharedStyles.title}>Roundkeeper</Text>
      <Text style={sharedStyles.subtitle}>Rutinas V5 · elige un día y un bloque</Text>

      {storageLoading ? (
        <Text style={sharedStyles.secondary}>Restaurando sesión local…</Text>
      ) : null}
      {storageError ? (
        <Text style={sharedStyles.error}>No se pudo leer o guardar la sesión local.</Text>
      ) : null}

      <View style={styles.section}>
        <Text style={sharedStyles.label}>API local</Text>
        <Text selectable style={sharedStyles.secondary}>
          {apiBaseUrl || "EXPO_PUBLIC_API_URL no configurada"}
        </Text>
        <Button title="Probar campana (5 s)" onPress={onTestBell} />
        <Button title="Probar 10 s (5 s)" onPress={onTestTenSeconds} />
        {customSoundsAvailable === null ? (
          <Text style={sharedStyles.secondary}>Comprobando sonidos propios…</Text>
        ) : customSoundsAvailable ? (
          <Text style={sharedStyles.secondary}>Sonidos propios disponibles</Text>
        ) : (
          <Text style={sharedStyles.secondary}>Usando sonido del sistema</Text>
        )}
        {notificationsAllowed === false ? (
          <Text style={sharedStyles.secondary}>
            Avisos desactivados: el temporizador funciona solo en pantalla.
          </Text>
        ) : null}
      </View>

      {catalogState.status === "loading" ? (
        <View style={styles.section}>
          <ActivityIndicator accessibilityLabel="Cargando catálogo" />
          <Text style={sharedStyles.secondary}>Cargando catálogo…</Text>
        </View>
      ) : null}

      {catalogState.status === "error" ? (
        <View style={styles.section}>
          <Text selectable style={sharedStyles.error}>
            {catalogState.message}
          </Text>
          <Button title="Reintentar" onPress={onRetry} />
        </View>
      ) : null}

      {catalogState.status === "success" ? (
        <View style={styles.list}>
          {catalogState.days.map((day) => (
            <View key={day.day_id} style={sharedStyles.card}>
              <Text style={sharedStyles.cardTitle}>{day.day_name}</Text>
              <Text style={sharedStyles.body}>{day.focus}</Text>
              {day.is_rest_day ? (
                <Text style={sharedStyles.secondary}>
                  Descanso total · sin sesiones programadas
                </Text>
              ) : (
                <Text style={sharedStyles.secondary}>
                  {day.blocks.map((block) => block.title).join(" · ")}
                </Text>
              )}
              <Button
                title={day.is_rest_day ? "Ver descanso" : "Ver día"}
                onPress={() => onSelectDay(day.day_id)}
              />
            </View>
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
  },
  list: {
    gap: 14,
  },
});
