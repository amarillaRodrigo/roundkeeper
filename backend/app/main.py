from typing import Annotated

from fastapi import FastAPI, HTTPException
from pydantic import Field

from app.domain.catalog import CatalogDay, DaySummary
from app.domain.workout import BoxingPilotPlan, WeightsPilotPlan
from app.services.pilot_workouts import get_pilot_plan
from app.services.v5_catalog import get_catalog_day, get_catalog_summaries

app = FastAPI(title="Roundkeeper API", version="0.2.0")

PilotPlanResponse = Annotated[
    BoxingPilotPlan | WeightsPilotPlan,
    Field(discriminator="kind"),
]


@app.get("/health", tags=["health"])
def health_check() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/workouts/catalog", response_model=list[DaySummary], tags=["workouts"])
def read_catalog() -> list[DaySummary]:
    return get_catalog_summaries()


@app.get("/workouts/catalog/{day_id}", response_model=CatalogDay, tags=["workouts"])
def read_catalog_day(day_id: str) -> CatalogDay:
    day = get_catalog_day(day_id)
    if day is None:
        raise HTTPException(status_code=404, detail="Día del catálogo no encontrado.")
    return day


@app.get("/workouts/pilot/{plan_id}", response_model=PilotPlanResponse, tags=["workouts"])
def read_pilot_plan(plan_id: str) -> BoxingPilotPlan | WeightsPilotPlan:
    plan = get_pilot_plan(plan_id)
    if plan is None:
        raise HTTPException(status_code=404, detail="Plan piloto no encontrado.")
    return plan
