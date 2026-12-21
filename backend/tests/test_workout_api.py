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


def test_boxing_pilot_endpoint_returns_timed_phases() -> None:
    response = asyncio.run(request("/workouts/pilot/v5-monday-double-end"))

    assert response.status_code == 200
    payload = response.json()
    assert payload["kind"] == "boxing"
    assert [phase["kind"] for phase in payload["phases"]] == ["work", "rest"] * 3
    assert [phase["duration_seconds"] for phase in payload["phases"]] == [180, 60] * 3


def test_weights_pilot_endpoint_returns_rest_duration() -> None:
    response = asyncio.run(request("/workouts/pilot/v5-monday-incline-press"))

    assert response.status_code == 200
    payload = response.json()
    assert payload["kind"] == "weights"
    assert payload["set_count"] == 3
    assert payload["rest_phase"]["duration_seconds"] == 90


def test_unknown_pilot_plan_returns_not_found_without_starting_session() -> None:
    response = asyncio.run(request("/workouts/pilot/unknown"))

    assert response.status_code == 404
    assert response.json() == {"detail": "Plan piloto no encontrado."}
