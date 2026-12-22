from typing import Annotated, Literal

from pydantic import BaseModel, Field, computed_field, model_validator


FORBIDDEN_DIRECTIONS = ("hacia afuera", "hacia adentro")


class GuideStep(BaseModel):
    kind: Literal["punch", "move", "exercise"]
    code: str | None = Field(default=None, min_length=1)
    label: str = Field(min_length=1)


class PhaseGuide(BaseModel):
    title: str = Field(min_length=1)
    steps: list[GuideStep] = Field(default_factory=list)
    notation: str | None = None
    defense: str | None = None
    footwork: str | None = None
    intensity: str | None = None
    focus: str | None = None
    description: str | None = None

    @model_validator(mode="after")
    def reject_ambiguous_directions(self) -> "PhaseGuide":
        texts = [
            self.title,
            self.notation,
            self.defense,
            self.footwork,
            self.intensity,
            self.focus,
            self.description,
            *(step.label for step in self.steps),
        ]
        for text in texts:
            if not text:
                continue
            lowered = text.lower()
            for forbidden in FORBIDDEN_DIRECTIONS:
                if forbidden in lowered:
                    raise ValueError(
                        f"La guía usa una dirección ambigua ({forbidden!r}); indica tu derecha o tu izquierda."
                    )
        return self


class CatalogPhase(BaseModel):
    kind: Literal["work", "rest"]
    label: str = Field(min_length=1)
    duration_seconds: int = Field(gt=0)
    round_number: int | None = Field(default=None, ge=1)
    guide: PhaseGuide | None = None


class WorkSegment(BaseModel):
    duration_seconds: int = Field(gt=0)
    label: str = Field(min_length=1)
    guide: PhaseGuide


class RoundSpec(BaseModel):
    round_number: int = Field(ge=1)
    segments: list[WorkSegment] = Field(min_length=1)


class RoundsBlock(BaseModel):
    kind: Literal["rounds"] = "rounds"
    block_id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    summary: str = Field(min_length=1)
    equipment: str | None = None
    round_count: int = Field(gt=0)
    work_duration_seconds: int = Field(gt=0)
    rest_duration_seconds: int = Field(gt=0)
    rounds: list[RoundSpec] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_rounds(self) -> "RoundsBlock":
        if len(self.rounds) != self.round_count:
            raise ValueError("round_count debe coincidir con la cantidad de rounds.")
        if [r.round_number for r in self.rounds] != list(range(1, self.round_count + 1)):
            raise ValueError("Los rounds deben numerarse de forma consecutiva desde 1.")
        for round_spec in self.rounds:
            total = sum(segment.duration_seconds for segment in round_spec.segments)
            if total != self.work_duration_seconds:
                raise ValueError(
                    f"El round {round_spec.round_number} debe sumar {self.work_duration_seconds} s de trabajo."
                )
        return self

    @computed_field
    @property
    def phases(self) -> list[CatalogPhase]:
        phases: list[CatalogPhase] = []
        for index, round_spec in enumerate(self.rounds):
            for segment in round_spec.segments:
                phases.append(
                    CatalogPhase(
                        kind="work",
                        label=segment.label,
                        duration_seconds=segment.duration_seconds,
                        round_number=round_spec.round_number,
                        guide=segment.guide,
                    )
                )
            if index < len(self.rounds) - 1:
                next_round = self.rounds[index + 1].round_number
                phases.append(
                    CatalogPhase(
                        kind="rest",
                        label=f"Descanso antes del Round {next_round}",
                        duration_seconds=self.rest_duration_seconds,
                        round_number=round_spec.round_number,
                    )
                )
        return phases


class StationSpec(BaseModel):
    duration_seconds: int = Field(gt=0)
    label: str = Field(min_length=1)
    description: str = Field(min_length=1)
    focus: str | None = None
    steps: list[GuideStep] = Field(default_factory=list)


class CircuitBlock(BaseModel):
    kind: Literal["circuit"] = "circuit"
    block_id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    summary: str = Field(min_length=1)
    equipment: str | None = None
    round_count: int = Field(gt=0)
    rest_duration_seconds: int = Field(gt=0)
    stations: list[StationSpec] = Field(min_length=1)

    @computed_field
    @property
    def phases(self) -> list[CatalogPhase]:
        phases: list[CatalogPhase] = []
        for round_number in range(1, self.round_count + 1):
            for station in self.stations:
                label = f"Round {round_number} · {station.label}"
                phases.append(
                    CatalogPhase(
                        kind="work",
                        label=label,
                        duration_seconds=station.duration_seconds,
                        round_number=round_number,
                        guide=PhaseGuide(
                            title=label,
                            steps=station.steps,
                            description=station.description,
                            focus=station.focus,
                        ),
                    )
                )
            if round_number < self.round_count:
                phases.append(
                    CatalogPhase(
                        kind="rest",
                        label=f"Descanso antes del Round {round_number + 1}",
                        duration_seconds=self.rest_duration_seconds,
                        round_number=round_number,
                    )
                )
        return phases


class Exercise(BaseModel):
    exercise_id: str = Field(min_length=1)
    name: str = Field(min_length=1)
    description: str = Field(min_length=1)
    set_count: int = Field(gt=0)
    prescription: str = Field(min_length=1)
    target_reps: str = Field(min_length=1)
    tempo: str | None = None
    rest_duration_seconds: int = Field(gt=0)
    rest_note: str | None = None
    note: str | None = None


class StrengthBlockBase(BaseModel):
    block_id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    summary: str = Field(min_length=1)
    equipment: str | None = None
    exercises: list[Exercise] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_exercise_ids(self) -> "StrengthBlockBase":
        ids = [exercise.exercise_id for exercise in self.exercises]
        if len(ids) != len(set(ids)):
            raise ValueError("Los exercise_id deben ser únicos dentro del bloque.")
        return self


class WeightsBlock(StrengthBlockBase):
    kind: Literal["weights"] = "weights"


class CoreBlock(StrengthBlockBase):
    kind: Literal["core"] = "core"


class CardioPhaseSpec(BaseModel):
    duration_seconds: int = Field(gt=0)
    label: str = Field(min_length=1)
    description: str | None = None
    focus: str | None = None


class CardioSegment(BaseModel):
    title: str = Field(min_length=1)
    repeats: int = Field(default=1, ge=1)
    phases: list[CardioPhaseSpec] = Field(min_length=1)


class CardioBlock(BaseModel):
    kind: Literal["cardio"] = "cardio"
    block_id: str = Field(min_length=1)
    title: str = Field(min_length=1)
    summary: str = Field(min_length=1)
    equipment: str | None = None
    segments: list[CardioSegment] = Field(min_length=1)

    @computed_field
    @property
    def phases(self) -> list[CatalogPhase]:
        phases: list[CatalogPhase] = []
        for segment in self.segments:
            for repeat_index in range(1, segment.repeats + 1):
                for phase_spec in segment.phases:
                    prefix = segment.title
                    if segment.repeats > 1:
                        prefix = f"{segment.title} {repeat_index}/{segment.repeats}"
                    label = f"{prefix} · {phase_spec.label}"
                    phases.append(
                        CatalogPhase(
                            kind="work",
                            label=label,
                            duration_seconds=phase_spec.duration_seconds,
                            round_number=repeat_index if segment.repeats > 1 else None,
                            guide=PhaseGuide(
                                title=label,
                                description=phase_spec.description,
                                focus=phase_spec.focus,
                            ),
                        )
                    )
        return phases


CatalogBlock = Annotated[
    RoundsBlock | CircuitBlock | WeightsBlock | CoreBlock | CardioBlock,
    Field(discriminator="kind"),
]

BlockKind = Literal["rounds", "circuit", "weights", "core", "cardio"]


LINEAR_SESSION_PREPARATION_SECONDS = 60
LINEAR_SESSION_TRANSITION_SECONDS = 60


class LinearSession(BaseModel):
    title: str = Field(min_length=1)
    summary: str = Field(min_length=1)
    preparation_duration_seconds: int = Field(gt=0)
    transition_duration_seconds: int = Field(gt=0)
    block_ids: list[str] = Field(min_length=1)
    phases: list[CatalogPhase] = Field(min_length=1)


class CatalogDay(BaseModel):
    day_id: str = Field(min_length=1)
    day_name: str = Field(min_length=1)
    focus: str = Field(min_length=1)
    is_rest_day: bool = False
    description: str | None = None
    equipment: list[str] = Field(default_factory=list)
    estimated_duration: str | None = None
    blocks: list[CatalogBlock] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_blocks(self) -> "CatalogDay":
        if self.is_rest_day and self.blocks:
            raise ValueError("Un día de descanso no debe tener bloques.")
        if not self.is_rest_day and not self.blocks:
            raise ValueError("Un día de entrenamiento debe tener al menos un bloque.")
        ids = [block.block_id for block in self.blocks]
        if len(ids) != len(set(ids)):
            raise ValueError("Los block_id deben ser únicos dentro del día.")
        return self

    @computed_field
    @property
    def linear_session(self) -> LinearSession | None:
        included = [
            block
            for block in self.blocks
            if isinstance(block, (RoundsBlock, CircuitBlock))
        ]
        if not included:
            return None

        first_block = included[0]
        phases: list[CatalogPhase] = [
            CatalogPhase(
                kind="rest",
                label=f"Preparación · Preparar {first_block.title}",
                duration_seconds=LINEAR_SESSION_PREPARATION_SECONDS,
            )
        ]
        for index, block in enumerate(included):
            phases.extend(block.phases)
            if index < len(included) - 1:
                next_block = included[index + 1]
                phases.append(
                    CatalogPhase(
                        kind="rest",
                        label=f"Transición · Preparar {next_block.title}",
                        duration_seconds=LINEAR_SESSION_TRANSITION_SECONDS,
                    )
                )

        block_names = " → ".join(block.title for block in included)
        return LinearSession(
            title="Sesión lineal",
            summary=(
                f"{block_names} · {LINEAR_SESSION_PREPARATION_SECONDS} s de preparación y "
                f"{LINEAR_SESSION_TRANSITION_SECONDS} s de transición entre bloques"
            ),
            preparation_duration_seconds=LINEAR_SESSION_PREPARATION_SECONDS,
            transition_duration_seconds=LINEAR_SESSION_TRANSITION_SECONDS,
            block_ids=[block.block_id for block in included],
            phases=phases,
        )


class BlockSummary(BaseModel):
    block_id: str
    title: str
    kind: BlockKind
    summary: str
    round_count: int | None = None
    exercise_count: int | None = None


class DaySummary(BaseModel):
    day_id: str
    day_name: str
    focus: str
    is_rest_day: bool
    blocks: list[BlockSummary]


def summarize_block(block: CatalogBlock) -> BlockSummary:
    if isinstance(block, RoundsBlock):
        return BlockSummary(
            block_id=block.block_id,
            title=block.title,
            kind=block.kind,
            summary=block.summary,
            round_count=block.round_count,
        )
    if isinstance(block, CircuitBlock):
        return BlockSummary(
            block_id=block.block_id,
            title=block.title,
            kind=block.kind,
            summary=block.summary,
            round_count=block.round_count,
        )
    if isinstance(block, CardioBlock):
        return BlockSummary(
            block_id=block.block_id,
            title=block.title,
            kind=block.kind,
            summary=block.summary,
        )
    return BlockSummary(
        block_id=block.block_id,
        title=block.title,
        kind=block.kind,
        summary=block.summary,
        exercise_count=len(block.exercises),
    )


def summarize_day(day: CatalogDay) -> DaySummary:
    return DaySummary(
        day_id=day.day_id,
        day_name=day.day_name,
        focus=day.focus,
        is_rest_day=day.is_rest_day,
        blocks=[summarize_block(block) for block in day.blocks],
    )
