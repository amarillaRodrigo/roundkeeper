from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import Field

from app.domain.workout import BoxingPilotPlan, WeightsPilotPlan
from app.services.pilot_workouts import get_pilot_plan

app = FastAPI(title="Roundkeeper API", version="0.1.0")

PilotPlanResponse = Annotated[
    BoxingPilotPlan | WeightsPilotPlan,
    Field(discriminator="kind"),
]


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/workouts/pilot/{plan_id}", response_model=PilotPlanResponse, tags=["workouts"])
def read_pilot_plan(plan_id: str) -> BoxingPilotPlan | WeightsPilotPlan:
    plan = get_pilot_plan(plan_id)
    if plan is None:
        raise HTTPException(status_code=404, detail="Plan piloto no encontrado.")
    return plan
