import { Button, ScrollView, StyleSheet, Text, View } from "react-native";

import { formatSeconds } from "../lib/format";
import type {
  CardioBlock,
  CatalogBlock,
  CatalogDay,
  CircuitBlock,
  LinearSession,
  RoundsBlock,
  StrengthBlock,
} from "../lib/workoutTypes";
import { isTimedBlock } from "../lib/workoutTypes";
import { colors, sharedStyles } from "./theme";

const BLOCK_KIND_LABELS: Record<CatalogBlock["kind"], string> = {
  rounds: "Rondas",
  circuit: "Circuito",
  cardio: "Cardio",
  weights: "Fuerza",
  core: "Core",
};

type LinearBlock = RoundsBlock | CircuitBlock;

interface DayScreenProps {
  day: CatalogDay;
  storageStatus: "loading" | "ready" | "error";
  onBack: () => void;
  onStartTimed: (session: LinearSession) => void;
  onStartStrength: (block: StrengthBlock) => void;
}

function uniqueWorkTitles(block: LinearBlock): string[] {
  const titles: string[] = [];
  const seen = new Set<string>();
  for (const phase of block.phases) {
    if (phase.kind !== "work" || !phase.guide) continue;
    if (!seen.has(phase.guide.title)) {
      seen.add(phase.guide.title);
      titles.push(phase.guide.title);
    }
  }
  return titles;
}

function blockTimingLabel(block: LinearBlock): string {
  if (block.kind === "rounds") {
    return `${block.round_count} rounds · ${formatSeconds(block.work_duration_seconds)} de trabajo / ${block.rest_duration_seconds} s de descanso`;
  }
  const workPhases = block.phases.filter((phase) => phase.kind === "work");
  const stationsPerRound = workPhases.length / block.round_count;
  const stationDuration = workPhases[0]?.duration_seconds ?? 0;
  return `${block.round_count} rounds · ${stationsPerRound} estaciones de ${stationDuration} s sin pausa / ${block.rest_duration_seconds} s de descanso entre rounds`;
}

interface LinearSessionCardProps {
  session: LinearSession;
  blocks: LinearBlock[];
  storageReady: boolean;
  onStart: (session: LinearSession) => void;
}

function LinearSessionCard({
  session,
  blocks,
  storageReady,
  onStart,
}: LinearSessionCardProps) {
  const totalSeconds = session.phases.reduce(
    (sum, phase) => sum + phase.duration_seconds,
    0,
  );

  return (
    <View style={sharedStyles.card}>
      <Text style={sharedStyles.label}>Sesión lineal</Text>
      <Text style={sharedStyles.cardTitle}>{session.title}</Text>
      <Text style={sharedStyles.body}>{session.summary}</Text>
      <Text style={sharedStyles.secondary}>
        Duración total: {formatSeconds(totalSeconds)} · {session.preparation_duration_seconds} s
        de preparación · {session.transition_duration_seconds} s de transición entre bloques
      </Text>
      <Text style={sharedStyles.secondary}>
        Los rounds, estaciones y transiciones avanzan solos; no hace falta tocar
        nada entre rounds.
      </Text>

      {blocks.map((block, index) => (
        <View key={block.block_id} style={styles.includedBlock}>
          <Text style={styles.includedTitle}>
            {index + 1}. {block.title}
          </Text>
          <Text style={sharedStyles.body}>{block.summary}</Text>
          <Text style={sharedStyles.secondary}>{blockTimingLabel(block)}</Text>
          <Text style={sharedStyles.secondary}>
            {uniqueWorkTitles(block).join(" · ")}
          </Text>
        </View>
      ))}

      <Button
        title="Iniciar sesión lineal"
        onPress={() => onStart(session)}
        disabled={!storageReady}
      />
    </View>
  );
}

function CardioInfoCard({ block }: { block: CardioBlock }) {
  return (
    <View style={sharedStyles.card}>
      <Text style={sharedStyles.label}>Cardio · informativo</Text>
      <Text style={sharedStyles.cardTitle}>{block.title}</Text>
      <Text style={sharedStyles.body}>{block.summary}</Text>
      {block.equipment ? (
        <Text style={sharedStyles.secondary}>Equipamiento: {block.equipment}</Text>
      ) : null}
      {block.segments.map((segment) => (
        <Text key={segment.title} style={sharedStyles.secondary}>
          {segment.title}
          {segment.repeats > 1 ? ` (${segment.repeats} repeticiones)` : ""}:{" "}
          {segment.phases
            .map((phase) => `${formatSeconds(phase.duration_seconds)} ${phase.label}`)
            .join(" + ")}
        </Text>
      ))}
      <Text style={sharedStyles.secondary}>
        Informativo: hacela por tu cuenta; no forma parte de la sesión lineal.
      </Text>
    </View>
  );
}

interface BlockCardProps {
  block: StrengthBlock;
  storageReady: boolean;
  onStartStrength: (block: StrengthBlock) => void;
}

function BlockCard({ block, storageReady, onStartStrength }: BlockCardProps) {
  return (
    <View style={sharedStyles.card}>
      <Text style={sharedStyles.label}>{BLOCK_KIND_LABELS[block.kind]}</Text>
      <Text style={sharedStyles.cardTitle}>{block.title}</Text>
      <Text style={sharedStyles.body}>{block.summary}</Text>
      {block.equipment ? (
        <Text style={sharedStyles.secondary}>Equipamiento: {block.equipment}</Text>
      ) : null}

      {block.exercises.map((exercise, index) => (
        <View key={exercise.exercise_id} style={styles.exercise}>
          <Text style={styles.exerciseName}>
            {index + 1}. {exercise.name}
          </Text>
          <Text style={sharedStyles.secondary}>
            {exercise.prescription}
            {exercise.tempo ? ` · Tempo ${exercise.tempo}` : ""}
            {` · Descanso ${exercise.rest_duration_seconds} s`}
          </Text>
          {exercise.rest_note ? (
            <Text style={sharedStyles.secondary}>{exercise.rest_note}</Text>
          ) : null}
        </View>
      ))}
      <Button
        title="Iniciar bloque"
        onPress={() => onStartStrength(block)}
        disabled={!storageReady}
      />
    </View>
  );
}

export function DayScreen({
  day,
  storageStatus,
  onBack,
  onStartTimed,
  onStartStrength,
}: DayScreenProps) {
  const storageReady = storageStatus === "ready";
  const linearSession = day.linear_session;
  const linearStartIndex = day.blocks.findIndex(
    (block) => isTimedBlock(block) && block.kind !== "cardio",
  );
  const linearBlocks: LinearBlock[] = linearSession
    ? day.blocks.filter(
        (block): block is LinearBlock =>
          isTimedBlock(block) &&
          block.kind !== "cardio" &&
          linearSession.block_ids.includes(block.block_id),
      )
    : [];

  return (
    <ScrollView contentContainerStyle={sharedStyles.content}>
      <View>
        <Button title="‹ Catálogo" onPress={onBack} />
      </View>
      <Text style={sharedStyles.title}>{day.day_name}</Text>
      <Text style={sharedStyles.subtitle}>{day.focus}</Text>
      {day.estimated_duration ? (
        <Text style={sharedStyles.secondary}>Duración estimada: {day.estimated_duration}</Text>
      ) : null}
      {day.description ? <Text style={sharedStyles.body}>{day.description}</Text> : null}
      {day.equipment.length > 0 ? (
        <Text style={sharedStyles.secondary}>Equipamiento: {day.equipment.join(", ")}</Text>
      ) : null}

      {day.is_rest_day ? (
        <View style={sharedStyles.card}>
          <Text style={sharedStyles.cardTitle}>Descanso total</Text>
          <Text style={sharedStyles.body}>
            {day.description ?? "Cero entrenamiento programado."}
          </Text>
        </View>
      ) : (
        <>
          {storageStatus === "loading" ? (
            <Text style={sharedStyles.secondary}>Restaurando sesión local…</Text>
          ) : null}
          {storageStatus === "error" ? (
            <Text style={sharedStyles.error}>
              No se pudo leer o guardar la sesión local; no se pueden iniciar bloques.
            </Text>
          ) : null}
          {day.blocks.map((block, index) => {
            if (isTimedBlock(block)) {
              if (block.kind === "cardio") {
                return <CardioInfoCard key={block.block_id} block={block} />;
              }
              if (linearSession && index === linearStartIndex) {
                return (
                  <LinearSessionCard
                    key="linear-session"
                    session={linearSession}
                    blocks={linearBlocks}
                    storageReady={storageReady}
                    onStart={onStartTimed}
                  />
                );
              }
              return null;
            }
            return (
              <BlockCard
                key={block.block_id}
                block={block}
                storageReady={storageReady}
                onStartStrength={onStartStrength}
              />
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  includedBlock: {
    gap: 2,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
  },
  includedTitle: {
    color: colors.label,
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
  exercise: {
    gap: 2,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.separator,
  },
  exerciseName: {
    color: colors.label,
    fontSize: 16,
    fontWeight: "600",
    lineHeight: 22,
  },
});
