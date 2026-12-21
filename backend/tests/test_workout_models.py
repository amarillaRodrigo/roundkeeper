import pytest
from pydantic import ValidationError

from app.domain.workout import BoxingPilotPlan, WeightsPilotPlan


def test_boxing_plan_builds_alternating_work_and_rest_phases() -> None:
    plan = BoxingPilotPlan(
        plan_id="v5-monday-double-end",
        title="Double-End Bag",
        rounds=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
    )

    phases = plan.build_phases()

    assert len(phases) == 6
    assert [phase.kind for phase in phases] == ["work", "rest"] * 3
    assert [phase.round_number for phase in phases] == [1, 1, 2, 2, 3, 3]
    assert [phase.duration_seconds for phase in phases] == [180, 60] * 3


def test_boxing_plan_rejects_non_positive_durations() -> None:
    with pytest.raises(ValidationError):
        BoxingPilotPlan(
            plan_id="invalid",
            title="Invalid",
            rounds=3,
            work_duration_seconds=0,
            rest_duration_seconds=60,
        )


def test_weights_plan_builds_v5_rest_phase() -> None:
    plan = WeightsPilotPlan(
        plan_id="v5-monday-incline-press",
        title="Empuje pesado",
        exercise_name="Press inclinado con mancuernas",
        set_count=3,
        target_reps="8 a 10",
        rest_duration_seconds=90,
    )

    phase = plan.build_rest_phase()

    assert phase.kind == "rest"
    assert phase.duration_seconds == 90
    assert phase.round_number is None


def test_weights_plan_rejects_zero_sets_or_rest() -> None:
    with pytest.raises(ValidationError):
        WeightsPilotPlan(
            plan_id="invalid",
            title="Invalid",
            exercise_name="Press inclinado",
            set_count=0,
            target_reps="8 a 10",
            rest_duration_seconds=90,
        )

    with pytest.raises(ValidationError):
        WeightsPilotPlan(
            plan_id="invalid",
            title="Invalid",
            exercise_name="Press inclinado",
            set_count=3,
            target_reps="8 a 10",
            rest_duration_seconds=-1,
        )
