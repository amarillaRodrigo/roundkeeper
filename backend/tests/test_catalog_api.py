import asyncio

import httpx

from app.main import app


async def request(path: str) -> httpx.Response:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(
        transport=transport,
        base_url="http://testserver",
    ) as client:
        return await client.get(path)


def test_catalog_endpoint_returns_seven_day_summaries() -> None:
    response = asyncio.run(request("/workouts/catalog"))

    assert response.status_code == 200
    payload = response.json()
    assert [day["day_name"] for day in payload] == [
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado",
        "Domingo",
    ]
    assert len(payload[0]["blocks"]) == 4
    assert [block["kind"] for block in payload[0]["blocks"]] == [
        "weights",
        "rounds",
        "rounds",
        "core",
    ]
    assert payload[5]["is_rest_day"] is True
    assert payload[5]["blocks"] == []
    assert payload[6]["is_rest_day"] is True


def test_catalog_day_endpoint_returns_blocks_with_phases_and_guides() -> None:
    response = asyncio.run(request("/workouts/catalog/monday"))

    assert response.status_code == 200
    payload = response.json()
    assert payload["day_id"] == "monday"
    assert len(payload["blocks"]) == 4

    weights = payload["blocks"][0]
    assert weights["kind"] == "weights"
    assert len(weights["exercises"]) == 4
    assert weights["exercises"][0]["tempo"] == "4010"

    double_end = payload["blocks"][1]
    assert double_end["kind"] == "rounds"
    phases = double_end["phases"]
    assert [phase["kind"] for phase in phases] == ["work", "rest"] * 2 + ["work"]
    work_phases = [phase for phase in phases if phase["kind"] == "work"]
    round_two_guide = work_phases[1]["guide"]
    assert [step["label"] for step in round_two_guide["steps"]] == [
        "Jab",
        "Jab",
        "Cruzado",
        "Slip a tu derecha",
        "Cruzado",
    ]
    assert round_two_guide["notation"] == "1-1-2 → slip derecha → 2"

    linear_session = payload["linear_session"]
    assert linear_session["block_ids"] == ["monday-double-end", "monday-shadow"]
    assert linear_session["preparation_duration_seconds"] == 60
    assert linear_session["transition_duration_seconds"] == 60
    preparation = linear_session["phases"][0]
    assert preparation["kind"] == "rest"
    assert preparation["label"] == "Preparación · Preparar Double-End Bag"
    assert preparation["duration_seconds"] == 60
    assert linear_session["phases"][1]["label"] == "Round 1 · Calibración y distancia"
    transitions = [
        phase for phase in linear_session["phases"] if phase["label"].startswith("Transición")
    ]
    assert len(transitions) == 1
    assert transitions[0]["label"] == "Transición · Preparar Sombra de contraste"
    assert transitions[0]["duration_seconds"] == 60


def test_tuesday_catalog_day_keeps_elliptical_out_of_linear_session() -> None:
    response = asyncio.run(request("/workouts/catalog/tuesday"))

    assert response.status_code == 200
    payload = response.json()
    assert [block["kind"] for block in payload["blocks"]] == [
        "rounds",
        "rounds",
        "circuit",
        "cardio",
    ]
    linear_session = payload["linear_session"]
    assert linear_session["block_ids"] == [
        "tuesday-jump-rope",
        "tuesday-double-end",
        "tuesday-circuit",
    ]
    assert len(linear_session["phases"]) == 40
    assert linear_session["phases"][0]["label"] == "Preparación · Preparar Soga pliométrica"


def test_rest_day_catalog_endpoint_has_no_linear_session() -> None:
    response = asyncio.run(request("/workouts/catalog/saturday"))

    assert response.status_code == 200
    payload = response.json()
    assert payload["is_rest_day"] is True
    assert payload["linear_session"] is None


def test_catalog_day_endpoint_returns_404_for_unknown_day() -> None:
    response = asyncio.run(request("/workouts/catalog/not-a-day"))

    assert response.status_code == 404
    assert response.json()["detail"] == "Día del catálogo no encontrado."


def test_pilot_endpoints_remain_available() -> None:
    boxing = asyncio.run(request("/workouts/pilot/v5-monday-double-end"))
    weights = asyncio.run(request("/workouts/pilot/v5-monday-incline-press"))

    assert boxing.status_code == 200
    assert boxing.json()["kind"] == "boxing"
    assert weights.status_code == 200
    assert weights.json()["kind"] == "weights"
