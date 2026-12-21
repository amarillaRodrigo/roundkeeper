from typing import Literal

from pydantic import BaseModel, Field, computed_field


class WorkoutPhase(BaseModel):
    kind: Literal["work", "rest"]
    label: str = Field(min_length=1)
    duration_seconds: int = Field(gt=0)
    round_number: int | None = Field(default=None, ge=1)


class BoxingPilotPlan(BaseModel):
    kind: Literal["boxing"] = "boxing"
    plan_id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    rounds: int = Field(gt=0)
    work_duration_seconds: int = Field(gt=0)
    rest_duration_seconds: int = Field(gt=0)

    def build_phases(self) -> list[WorkoutPhase]:
        phases: list[WorkoutPhase] = []
        for round_number in range(1, self.rounds + 1):
            phases.extend(
                [
                    WorkoutPhase(
                        kind="work",
                        label=f"Round {round_number} · trabajo",
                        duration_seconds=self.work_duration_seconds,
                        round_number=round_number,
                    ),
                    WorkoutPhase(
                        kind="rest",
                        label=f"Round {round_number} · descanso",
                        duration_seconds=self.rest_duration_seconds,
                        round_number=round_number,
                    ),
                ]
            )
        return phases

    @computed_field
    @property
    def phases(self) -> list[WorkoutPhase]:
        return self.build_phases()


class WeightsPilotPlan(BaseModel):
    kind: Literal["weights"] = "weights"
    plan_id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    exercise_name: str = Field(min_length=1)
    set_count: int = Field(gt=0)
    target_reps: str = Field(min_length=1)
    rest_duration_seconds: int = Field(gt=0)

    def build_rest_phase(self) -> WorkoutPhase:
        return WorkoutPhase(
            kind="rest",
            label=f"Descanso · {self.exercise_name}",
            duration_seconds=self.rest_duration_seconds,
        )

    @computed_field
    @property
    def rest_phase(self) -> WorkoutPhase:
        return self.build_rest_phase()
