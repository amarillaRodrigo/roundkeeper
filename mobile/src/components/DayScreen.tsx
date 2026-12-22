import { ScrollView, StyleSheet, Text, View } from "react-native";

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
import { ActionButton, BackLink, Pill } from "./ui";
import type { PillTone } from "./ui";

const BLOCK_KIND_LABELS: Record<CatalogBlock["kind"], string> = {
  rounds: "Rondas",
  circuit: "Circuito",
  cardio: "Cardio",
  weights: "Fuerza",
  core: "Core",
};

const STRENGTH_TONES: Record<StrengthBlock["kind"], PillTone> = {
  weights: "gold",
  core: "sky",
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
    <View style={[sharedStyles.card, styles.sessionCard]}>
      <Text style={styles.sessionTitle}>{session.title}</Text>
      <Text style={sharedStyles.body}>{session.summary}</Text>
      <View style={styles.notes}>
        <Text style={sharedStyles.secondary}>
          Duración total: {formatSeconds(totalSeconds)} · {session.preparation_duration_seconds} s
          de preparación · {session.transition_duration_seconds} s de transición entre bloques
        </Text>
        <Text style={sharedStyles.secondary}>
          Los rounds, estaciones y transiciones avanzan solos; no hace falta tocar
          nada entre rounds.
        </Text>
      </View>

      {blocks.map((block, index) => (
        <View key={block.block_id} style={styles.includedBlock}>
          <Text style={styles.includedTitle}>
            {index + 1}. {block.title}
          </Text>
          <Text style={styles.includedSummary}>{block.summary}</Text>
          <Text style={sharedStyles.secondary}>{blockTimingLabel(block)}</Text>
          <Text style={sharedStyles.secondary}>
            {uniqueWorkTitles(block).join(" · ")}
          </Text>
        </View>
      ))}

      <View style={styles.cardAction}>
        <ActionButton
          title="Iniciar entrenamiento"
          onPress={() => onStart(session)}
          variant="primary"
          disabled={!storageReady}
        />
      </View>
    </View>
  );
}

function CardioInfoCard({ block }: { block: CardioBlock }) {
  return (
    <View style={sharedStyles.card}>
      <Pill label="Cardio · informativo" tone="neutral" />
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
        Informativo: hacela por tu cuenta; no forma parte del entrenamiento.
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
      <Pill label={BLOCK_KIND_LABELS[block.kind]} tone={STRENGTH_TONES[block.kind]} />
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

      <View style={styles.cardAction}>
        <ActionButton
          title="Iniciar bloque"
          onPress={() => onStartStrength(block)}
          variant="secondary"
          disabled={!storageReady}
        />
      </View>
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
      <BackLink label="Catálogo" onPress={onBack} />

      <View style={styles.hero}>
        <Text style={sharedStyles.title}>{day.day_name}</Text>
        <Text style={styles.focus}>{day.focus}</Text>
        {day.estimated_duration ? (
          <Text style={sharedStyles.secondary}>Duración estimada: {day.estimated_duration}</Text>
        ) : null}
        {day.description ? <Text style={sharedStyles.body}>{day.description}</Text> : null}
        {day.equipment.length > 0 ? (
          <Text style={sharedStyles.secondary}>Equipamiento: {day.equipment.join(", ")}</Text>
        ) : null}
      </View>

      {day.is_rest_day ? (
        <View style={sharedStyles.card}>
          <Pill label="Descanso" tone="teal" />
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
  hero: {
    gap: 8,
  },
  focus: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: "600",
  },
  sessionCard: {
    gap: 12,
  },
  sessionTitle: {
    color: colors.text,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  notes: {
    gap: 4,
  },
  includedBlock: {
    gap: 3,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  includedTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
    lineHeight: 23,
  },
  includedSummary: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
  },
  exercise: {
    gap: 3,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "700",
    lineHeight: 23,
  },
  cardAction: {
    paddingTop: 6,
  },
});
