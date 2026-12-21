import { Button, ScrollView, Text } from "react-native";

import { formatSeconds } from "../lib/format";
import { getStrengthNextStep } from "../lib/session";
import type { StrengthSessionState } from "../lib/session";
import type { TimerProgress } from "../lib/timer";
import { colors, sharedStyles } from "./theme";

interface StrengthSessionScreenProps {
  session: StrengthSessionState;
  restProgress: TimerProgress | null;
  onCompleteSet: () => void;
  onPause: () => void;
  onResume: () => void;
  onEnd: () => void;
  onBack: () => void;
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
    return (
      <ScrollView contentContainerStyle={sharedStyles.content}>
        <Text style={sharedStyles.title}>{session.plan.title}</Text>
        {session.status === "ended" ? (
          <Text style={sharedStyles.secondary}>Sesión finalizada</Text>
        ) : (
          <Text style={sharedStyles.success}>Bloque completado</Text>
        )}
        <Button title="Volver al día" onPress={onBack} />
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
        <Text style={sharedStyles.title}>{session.plan.title}</Text>
        <Text style={sharedStyles.secondary}>
          Ejercicio {session.exerciseIndex + 1} de {totalExercises}
        </Text>
        <Text style={sharedStyles.sectionTitle}>{exercise.name}</Text>
        <Text style={sharedStyles.badge}>
          Serie {setNumber} de {exercise.set_count}
        </Text>
        <Text style={sharedStyles.body}>{exercise.prescription}</Text>
        {exercise.tempo ? (
          <Text style={sharedStyles.body}>Tempo {exercise.tempo}</Text>
        ) : null}
        <Text style={sharedStyles.body}>
          Descanso {exercise.rest_duration_seconds} s
          {exercise.rest_note ? ` · ${exercise.rest_note}` : ""}
        </Text>
        <Text style={sharedStyles.secondary}>Reps objetivo: {exercise.target_reps}</Text>
        <Text style={sharedStyles.body}>{exercise.description}</Text>
        {exercise.note ? <Text style={sharedStyles.secondary}>{exercise.note}</Text> : null}
        <Button title="Completar serie" onPress={onCompleteSet} />
        <Button title="Terminar sesión" color={colors.red} onPress={onEnd} />
      </ScrollView>
    );
  }

  if (session.status === "resting") {
    const remainingSeconds =
      restProgress?.status === "running" ? restProgress.remainingSeconds : 0;
    return (
      <ScrollView contentContainerStyle={sharedStyles.content}>
        <Text style={sharedStyles.title}>{session.plan.title}</Text>
        <Text style={sharedStyles.label}>Descanso</Text>
        <Text style={sharedStyles.timer}>{formatSeconds(remainingSeconds)}</Text>
        <Text style={sharedStyles.body}>Descanso · {exercise?.name}</Text>
        {nextStep ? (
          <Text style={sharedStyles.body}>
            Siguiente: {nextStep.exerciseName} · serie {nextStep.setNumber} de{" "}
            {nextStep.setCount}
          </Text>
        ) : null}
        <Button title="Pausar descanso" onPress={onPause} />
        <Button title="Terminar sesión" color={colors.red} onPress={onEnd} />
      </ScrollView>
    );
  }

  if (session.status !== "paused") {
    return null;
  }

  const pausedResting = session.resumeStatus === "resting";
  return (
    <ScrollView contentContainerStyle={sharedStyles.content}>
      <Text style={sharedStyles.title}>{session.plan.title}</Text>
      <Text style={sharedStyles.badge}>
        {pausedResting ? "Descanso pausado" : "Sesión pausada"}
      </Text>
      {pausedResting ? (
        <>
          <Text style={sharedStyles.timer}>
            {formatSeconds(Math.ceil(session.remainingRestMs / 1_000))}
          </Text>
          <Text style={sharedStyles.body}>Descanso · {exercise?.name}</Text>
        </>
      ) : (
        <>
          <Text style={sharedStyles.secondary}>
            Ejercicio {session.exerciseIndex + 1} de {totalExercises}
          </Text>
          <Text style={sharedStyles.sectionTitle}>{exercise?.name}</Text>
          <Text style={sharedStyles.body}>
            Serie {session.completedSetsInExercise + 1} de {exercise?.set_count}
          </Text>
        </>
      )}
      {nextStep ? (
        <Text style={sharedStyles.body}>
          {pausedResting ? "Siguiente" : "Al reanudar"}: {nextStep.exerciseName} · serie{" "}
          {nextStep.setNumber} de {nextStep.setCount}
        </Text>
      ) : null}
      <Button title="Reanudar" onPress={onResume} />
      <Button title="Terminar sesión" color={colors.red} onPress={onEnd} />
    </ScrollView>
  );
}
