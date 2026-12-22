import pytest
from pydantic import ValidationError

from app.domain.catalog import (
    CardioBlock,
    CardioPhaseSpec,
    CardioSegment,
    CatalogDay,
    CircuitBlock,
    CoreBlock,
    Exercise,
    GuideStep,
    PhaseGuide,
    RoundSpec,
    RoundsBlock,
    StationSpec,
    WeightsBlock,
    WorkSegment,
)


def _guide(title: str = "Round") -> PhaseGuide:
    return PhaseGuide(title=title, steps=[GuideStep(kind="punch", code="1", label="Jab")])


def test_rounds_block_builds_segments_and_rest_only_between_rounds() -> None:
    block = RoundsBlock(
        block_id="demo",
        title="Demo",
        summary="Demo",
        round_count=2,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=[
            RoundSpec(
                round_number=1,
                segments=[
                    WorkSegment(duration_seconds=60, label="Round 1 · A", guide=_guide("A")),
                    WorkSegment(duration_seconds=120, label="Round 1 · B", guide=_guide("B")),
                ],
            ),
            RoundSpec(
                round_number=2,
                segments=[WorkSegment(duration_seconds=180, label="Round 2 · A", guide=_guide("A"))],
            ),
        ],
    )

    phases = block.phases

    assert [phase.kind for phase in phases] == ["work", "work", "rest", "work"]
    assert [phase.duration_seconds for phase in phases] == [60, 120, 60, 180]
    assert [phase.round_number for phase in phases] == [1, 1, 1, 2]
    assert phases[2].guide is None
    assert phases[3].guide is not None
    assert phases[2].label == "Descanso antes del Round 2"


def test_rounds_block_rejects_invalid_round_layout() -> None:
    with pytest.raises(ValidationError):
        RoundsBlock(
            block_id="demo",
            title="Demo",
            summary="Demo",
            round_count=2,
            work_duration_seconds=180,
            rest_duration_seconds=60,
            rounds=[RoundSpec(round_number=1, segments=[WorkSegment(duration_seconds=180, label="R1", guide=_guide())])],
        )

    with pytest.raises(ValidationError):
        RoundsBlock(
            block_id="demo",
            title="Demo",
            summary="Demo",
            round_count=1,
            work_duration_seconds=180,
            rest_duration_seconds=60,
            rounds=[RoundSpec(round_number=1, segments=[WorkSegment(duration_seconds=120, label="R1", guide=_guide())])],
        )

    with pytest.raises(ValidationError):
        RoundsBlock(
            block_id="demo",
            title="Demo",
            summary="Demo",
            round_count=1,
            work_duration_seconds=180,
            rest_duration_seconds=60,
            rounds=[RoundSpec(round_number=2, segments=[WorkSegment(duration_seconds=180, label="R2", guide=_guide())])],
        )


def test_phase_guide_rejects_ambiguous_directions() -> None:
    with pytest.raises(ValidationError):
        PhaseGuide(title="Slip", defense="Esquiva hacia afuera después del cruzado.")

    with pytest.raises(ValidationError):
        PhaseGuide(title="Slip", footwork="Paso hacia adentro.")

    with pytest.raises(ValidationError):
        PhaseGuide(
            title="Slip",
            steps=[GuideStep(kind="move", label="Salida hacia afuera")],
        )

    guide = PhaseGuide(
        title="Slip",
        steps=[GuideStep(kind="move", label="Slip a tu derecha")],
        defense="Slip a tu derecha; el retorno pasa por tu izquierda.",
    )
    assert guide.steps[0].label == "Slip a tu derecha"


def test_circuit_block_builds_stations_and_rests() -> None:
    block = CircuitBlock(
        block_id="circuit",
        title="Circuito",
        summary="Circuito",
        round_count=2,
        rest_duration_seconds=60,
        stations=[
            StationSpec(
                duration_seconds=45,
                label="Estación A",
                description="Descripción A",
                focus="Foco A",
                steps=[GuideStep(kind="exercise", label="Estación A")],
            ),
            StationSpec(
                duration_seconds=45,
                label="Estación B",
                description="Descripción B",
            ),
        ],
    )

    phases = block.phases

    assert [phase.kind for phase in phases] == ["work", "work", "rest", "work", "work"]
    assert [phase.duration_seconds for phase in phases] == [45, 45, 60, 45, 45]
    assert [phase.round_number for phase in phases] == [1, 1, 1, 2, 2]
    assert phases[0].label == "Round 1 · Estación A"
    assert phases[0].guide is not None
    assert phases[0].guide.steps[0].label == "Estación A"
    assert phases[0].guide.description == "Descripción A"
    assert phases[0].guide.focus == "Foco A"


def test_cardio_block_expands_repeats() -> None:
    block = CardioBlock(
        block_id="cardio",
        title="Cardio",
        summary="Cardio",
        segments=[
            CardioSegment(
                title="HIIT",
                repeats=2,
                phases=[
                    CardioPhaseSpec(duration_seconds=30, label="Rápido", description="Rápido"),
                    CardioPhaseSpec(duration_seconds=30, label="Suave", description="Suave"),
                ],
            ),
            CardioSegment(
                title="Zona 2",
                repeats=1,
                phases=[CardioPhaseSpec(duration_seconds=600, label="Continuo", description="Continuo")],
            ),
        ],
    )

    phases = block.phases

    assert [phase.label for phase in phases] == [
        "HIIT 1/2 · Rápido",
        "HIIT 1/2 · Suave",
        "HIIT 2/2 · Rápido",
        "HIIT 2/2 · Suave",
        "Zona 2 · Continuo",
    ]
    assert [phase.round_number for phase in phases] == [1, 1, 2, 2, None]
    assert sum(phase.duration_seconds for phase in phases) == 720
    assert all(phase.kind == "work" for phase in phases)


def test_linear_session_chains_rounds_and_circuit_with_transitions_and_skips_cardio() -> None:
    rounds = RoundsBlock(
        block_id="rounds-a",
        title="Round A",
        summary="Round A",
        round_count=1,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=[RoundSpec(round_number=1, segments=[WorkSegment(duration_seconds=180, label="R1", guide=_guide())])],
    )
    cardio = CardioBlock(
        block_id="cardio",
        title="Elíptica",
        summary="Elíptica",
        segments=[CardioSegment(title="Zona 2", repeats=1, phases=[CardioPhaseSpec(duration_seconds=600, label="Continuo")])],
    )
    circuit = CircuitBlock(
        block_id="circuit",
        title="Circuito",
        summary="Circuito",
        round_count=1,
        rest_duration_seconds=60,
        stations=[StationSpec(duration_seconds=45, label="Estación", description="Descripción")],
    )
    weights = WeightsBlock(
        block_id="weights",
        title="Pesas",
        summary="Pesas",
        exercises=[
            Exercise(
                exercise_id="ejercicio",
                name="Ejercicio",
                description="Descripción",
                set_count=3,
                prescription="3 × 10",
                target_reps="10",
                rest_duration_seconds=60,
            )
        ],
    )

    day = CatalogDay(
        day_id="demo",
        day_name="Demo",
        focus="Demo",
        blocks=[weights, rounds, cardio, circuit],
    )

    session = day.linear_session
    assert session is not None
    assert session.title == "Sesión lineal"
    assert session.preparation_duration_seconds == 60
    assert session.transition_duration_seconds == 60
    assert session.block_ids == ["rounds-a", "circuit"]
    assert [phase.kind for phase in session.phases] == ["rest", "work", "rest", "work"]
    assert [phase.duration_seconds for phase in session.phases] == [60, 180, 60, 45]
    assert session.phases[0].label == "Preparación · Preparar Round A"
    assert session.phases[0].guide is None
    assert session.phases[2].label == "Transición · Preparar Circuito"
    assert session.phases[2].guide is None
    assert "Round A → Circuito" in session.summary
    assert "60 s de preparación" in session.summary
    assert "60 s de transición" in session.summary


def test_linear_session_is_none_for_rest_days_and_days_without_timed_blocks() -> None:
    rest_day = CatalogDay(day_id="rest", day_name="Descanso", focus="Descanso", is_rest_day=True)
    assert rest_day.linear_session is None

    cardio_only = CatalogDay(
        day_id="cardio",
        day_name="Cardio",
        focus="Cardio",
        blocks=[
            CardioBlock(
                block_id="cardio",
                title="Elíptica",
                summary="Elíptica",
                segments=[CardioSegment(title="Zona 2", repeats=1, phases=[CardioPhaseSpec(duration_seconds=600, label="Continuo")])],
            )
        ],
    )
    assert cardio_only.linear_session is None


def test_catalog_day_validates_rest_days_and_unique_blocks() -> None:
    with pytest.raises(ValidationError):
        CatalogDay(
            day_id="rest",
            day_name="Descanso",
            focus="Descanso",
            is_rest_day=True,
            blocks=[
                CoreBlock(
                    block_id="core",
                    title="Core",
                    summary="Core",
                    exercises=[
                        Exercise(
                            exercise_id="dead-bug",
                            name="Dead Bug",
                            description="Descripción",
                            set_count=3,
                            prescription="3 × 10",
                            target_reps="10",
                            rest_duration_seconds=60,
                        )
                    ],
                )
            ],
        )

    with pytest.raises(ValidationError):
        CatalogDay(day_id="empty", day_name="Vacío", focus="Nada")

    exercise = Exercise(
        exercise_id="same",
        name="Ejercicio",
        description="Descripción",
        set_count=3,
        prescription="3 × 10",
        target_reps="10",
        rest_duration_seconds=60,
    )
    with pytest.raises(ValidationError):
        WeightsBlock(
            block_id="weights",
            title="Pesas",
            summary="Pesas",
            exercises=[exercise, exercise],
        )
