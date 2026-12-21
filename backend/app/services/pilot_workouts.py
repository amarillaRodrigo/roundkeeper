from app.domain.workout import BoxingPilotPlan, WeightsPilotPlan

PilotPlan = BoxingPilotPlan | WeightsPilotPlan

PILOT_PLANS: dict[str, PilotPlan] = {
    "v5-monday-double-end": BoxingPilotPlan(
        plan_id="v5-monday-double-end",
        title="Lunes · Double-End Bag",
        rounds=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
    ),
    "v5-monday-incline-press": WeightsPilotPlan(
        plan_id="v5-monday-incline-press",
        title="Lunes · Empuje pesado",
        exercise_name="Press inclinado con mancuernas",
        set_count=3,
        target_reps="8 a 10",
        rest_duration_seconds=90,
    ),
}


def get_pilot_plan(plan_id: str) -> PilotPlan | None:
    return PILOT_PLANS.get(plan_id)
