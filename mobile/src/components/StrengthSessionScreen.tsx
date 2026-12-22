import { ScrollView, StyleSheet, Text, View } from "react-native";

import { formatSeconds } from "../lib/format";
import { getStrengthNextStep } from "../lib/session";
import type { StrengthSessionState } from "../lib/session";
import type { TimerProgress } from "../lib/timer";
import { TimerPanel } from "./TimerPanel";
import { colors, radius, sharedStyles } from "./theme";
import { ActionButton, Pill } from "./ui";

interface StrengthSessionScreenProps {
  session: StrengthSessionState;
  restProgress: TimerProgress | null;
  onCompleteSet: () => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  onBack: () => void;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

function NextStepCard({ name, setNumber, setCount }: { name: string; setNumber: number; setCount: number }) {
  return (
    <View style={sharedStyles.card}>
      <Text style={sharedStyles.label}>Siguiente</Text>
      <Text style={sharedStyles.cardTitle}>{name}</Text>
      <Text style={sharedStyles.secondary}>
        Serie {setNumber} de {setCount}
      </Text>
    </View>
  );
}

export function StrengthSessionScreen({
  session,
  restProgress,
  onCompleteSet,
  onPause,
  onResume,
  onEnd,
  onBack,
}: StrengthSessionScreenProps) {
  if (session.status === "complete" || session.status === "ended") {
    const ended = session.status === "ended";
    return (
      <ScrollView contentContainerStyle={sharedStyles.content}>
        <View style={styles.finishedCard}>
          <Text style={[styles.finishedLabel, ended ? styles.finishedLabelEnded : null]}>
            {ended ? "Sesión finalizada" : "Bloque completado"}
          </Text>
          <Text style={sharedStyles.title}>{session.plan.title}</Text>
          <ActionButton
            title="Volver al día"
            onPress={onBack}
            variant={ended ? "secondary" : "primary"}
          />
        </View>
      </ScrollView>
    );
  }

  const exercise = session.plan.exercises[session.exerciseIndex];
  const totalExercises = session.plan.exercises.length;
  const nextStep = getStrengthNextStep(session);

  if (session.status === "working-set") {
    const setNumber = session.completedSetsInExercise + 1;
    return (
      <ScrollView contentContainerStyle={sharedStyles.content}>
        <Text style={styles.planTitle}>{session.plan.title}</Text>

        <View style={styles.statusRow}>
          <Pill label={`Serie ${setNumber} de ${exercise.set_count}`} tone="gold" />
          <Text style={sharedStyles.label}>
            Ejercicio {session.exerciseIndex + 1} de {totalExercises}
          </Text>
        </View>

        <View style={sharedStyles.card}>
          <Text style={styles.exerciseName}>{exercise.name}</Text>
          <Text style={styles.prescription}>{exercise.prescription}</Text>

          <View style={styles.factRow}>
            <Fact label="Objetivo" value={exercise.target_reps} />
            {exercise.tempo ? <Fact label="Tempo" value={exercise.tempo} /> : null}
            <Fact label="Descanso" value={`${exercise.rest_duration_seconds} s`} />
          </View>
          {exercise.rest_note ? (
            <Text style={sharedStyles.secondary}>{exercise.rest_note}</Text>
          ) : null}

          <Text style={sharedStyles.body}>{exercise.description}</Text>
          {exercise.note ? <Text style={sharedStyles.secondary}>{exercise.note}</Text> : null}
        </View>

        <View style={styles.actions}>
          <ActionButton title="Completar serie" onPress={onCompleteSet} variant="primary" />
          <ActionButton title="Terminar sesión" onPress={onEnd} variant="danger" />
        </View>
      </ScrollView>
    );
  }

  if (session.status === "resting") {
    const remainingSeconds =
      restProgress?.status === "running" ? restProgress.remainingSeconds : 0;
    const elapsed = 1 - remainingSeconds / session.restDurationSeconds;
    return (
      <View style={styles.screen}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.planTitle}>{session.plan.title}</Text>

          {nextStep ? (
            <NextStepCard
              name={nextStep.exerciseName}
              setNumber={nextStep.setNumber}
              setCount={nextStep.setCount}
            />
          ) : (
            <Text style={sharedStyles.secondary}>Último descanso del bloque.</Text>
          )}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.controls}>
            <View style={styles.controlSlot}>
              <ActionButton title="Pausar descanso" onPress={onPause} variant="secondary" compact />
            </View>
            <View style={styles.controlSlot}>
              <ActionButton title="Terminar sesión" onPress={onEnd} variant="danger" compact />
            </View>
          </View>

          <TimerPanel
            tone="rest"
            seconds={formatSeconds(remainingSeconds)}
            subtitle={`Descanso · ${exercise?.name ?? ""}`}
            progress={elapsed}
          />
        </View>
      </View>
    );
  }

  if (session.status !== "paused") {
    return null;
  }

  const pausedResting = session.resumeStatus === "resting";
  const pausedRestSeconds = Math.ceil(session.remainingRestMs / 1_000);

  if (pausedResting) {
    return (
      <View style={styles.screen}>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.planTitle}>{session.plan.title}</Text>
            <Pill label="Pausado" tone="gold" />
          </View>

          {nextStep ? (
            <NextStepCard
              name={nextStep.exerciseName}
              setNumber={nextStep.setNumber}
              setCount={nextStep.setCount}
            />
          ) : null}
        </ScrollView>

        <View style={styles.footer}>
          <View style={styles.controls}>
            <View style={styles.controlSlot}>
              <ActionButton title="Reanudar" onPress={onResume} variant="primary" compact />
            </View>
            <View style={styles.controlSlot}>
              <ActionButton title="Terminar sesión" onPress={onEnd} variant="danger" compact />
            </View>
          </View>

          <TimerPanel
            tone="rest"
            seconds={formatSeconds(pausedRestSeconds)}
            subtitle={`Descanso · ${exercise?.name ?? ""}`}
            progress={1 - pausedRestSeconds / session.restDurationSeconds}
          />
        </View>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={sharedStyles.content}>
      <View style={styles.header}>
        <Text style={styles.planTitle}>{session.plan.title}</Text>
        <Pill label="Pausado" tone="gold" />
      </View>

      <View style={sharedStyles.card}>
        <Text style={sharedStyles.label}>
          Ejercicio {session.exerciseIndex + 1} de {totalExercises}
        </Text>
        <Text style={styles.exerciseName}>{exercise?.name}</Text>
        <Text style={styles.prescription}>
          Serie {(session.completedSetsInExercise + 1)} de {exercise?.set_count}
        </Text>
        {nextStep ? (
          <Text style={sharedStyles.body}>
            Al reanudar: {nextStep.exerciseName} · serie {nextStep.setNumber} de{" "}
            {nextStep.setCount}
          </Text>
        ) : null}
      </View>

      <View style={styles.controls}>
        <View style={styles.controlSlot}>
          <ActionButton title="Reanudar" onPress={onResume} variant="primary" compact />
        </View>
        <View style={styles.controlSlot}>
          <ActionButton title="Terminar sesión" onPress={onEnd} variant="danger" compact />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
    gap: 14,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  planTitle: {
    flexShrink: 1,
    color: colors.text,
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  exerciseName: {
    color: colors.text,
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  prescription: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 25,
    fontWeight: "700",
  },
  factRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 18,
    paddingTop: 2,
  },
  fact: {
    gap: 2,
  },
  factLabel: {
    color: colors.info,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: "700",
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  factValue: {
    color: colors.text,
    fontSize: 17,
    lineHeight: 22,
    fontWeight: "700",
  },
  actions: {
    gap: 10,
  },
  controls: {
    flexDirection: "row",
    gap: 10,
  },
  controlSlot: {
    flex: 1,
  },
  finishedCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: 20,
    gap: 14,
  },
  finishedLabel: {
    color: colors.warning,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  finishedLabelEnded: {
    color: colors.textMuted,
  },
});
