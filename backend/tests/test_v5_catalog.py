from app.domain.catalog import (
    CardioBlock,
    CatalogDay,
    CircuitBlock,
    CoreBlock,
    RoundsBlock,
    WeightsBlock,
)
from app.services.v5_catalog import V5_CATALOG, get_catalog_day, get_catalog_summaries


def _block(day: CatalogDay, block_id: str):
    for block in day.blocks:
        if block.block_id == block_id:
            return block
    raise AssertionError(f"No existe el bloque {block_id}")


def test_catalog_has_seven_days_in_week_order() -> None:
    summaries = get_catalog_summaries()

    assert [summary.day_id for summary in summaries] == [
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
        "sunday",
    ]
    assert [summary.day_name for summary in summaries] == [
        "Lunes",
        "Martes",
        "Miércoles",
        "Jueves",
        "Viernes",
        "Sábado",
        "Domingo",
    ]
    assert summaries[5].is_rest_day is True
    assert summaries[6].is_rest_day is True
    assert summaries[5].blocks == []
    assert summaries[6].blocks == []


def test_monday_has_four_blocks_and_weights_details() -> None:
    monday = get_catalog_day("monday")
    assert monday is not None
    assert [block.kind for block in monday.blocks] == ["weights", "rounds", "rounds", "core"]

    weights = _block(monday, "monday-push")
    assert isinstance(weights, WeightsBlock)
    assert len(weights.exercises) == 4

    first = weights.exercises[0]
    assert first.name.startswith("Press de Banca Plano")
    assert first.set_count == 4
    assert first.target_reps == "8–10"
    assert first.tempo == "4010"
    assert first.rest_duration_seconds == 120
    assert "8–10" in first.prescription

    core = _block(monday, "monday-core")
    assert isinstance(core, CoreBlock)
    dead_bug = core.exercises[0]
    assert dead_bug.name.startswith("Dead Bug")
    assert dead_bug.set_count == 3
    assert dead_bug.tempo == "3130"
    assert dead_bug.rest_duration_seconds == 60
    assert "por lado" in dead_bug.target_reps


def test_range_defaults_are_applied_and_original_text_kept() -> None:
    friday = get_catalog_day("friday")
    assert friday is not None

    strength = _block(friday, "friday-strength")
    assert isinstance(strength, WeightsBlock)
    first, second, third, fourth, fifth = strength.exercises
    assert first.set_count == 3
    assert "3–4" in first.prescription
    assert first.rest_duration_seconds == 90
    assert first.rest_note is not None and "90–120" in first.rest_note
    assert second.rest_duration_seconds == 90
    assert third.rest_duration_seconds == 90
    assert fourth.rest_duration_seconds == 90
    assert fifth.rest_duration_seconds == 60

    rope = _block(friday, "friday-rope")
    assert isinstance(rope, RoundsBlock)
    assert rope.round_count == 3
    assert "2–3" in rope.summary

    thursday = get_catalog_day("thursday")
    assert thursday is not None
    elliptical = _block(thursday, "thursday-elliptical")
    assert isinstance(elliptical, CardioBlock)
    assert "25–30" in elliptical.summary
    phases = elliptical.phases
    assert len(phases) == 1
    assert phases[0].duration_seconds == 1500


def test_monday_double_end_guides_are_explicit_for_orthodox_stance() -> None:
    monday = get_catalog_day("monday")
    assert monday is not None
    block = _block(monday, "monday-double-end")
    assert isinstance(block, RoundsBlock)

    work_phases = [phase for phase in block.phases if phase.kind == "work"]
    assert [phase.round_number for phase in work_phases] == [1, 2, 3]

    round_two = work_phases[1].guide
    assert round_two is not None
    assert [(step.code, step.label) for step in round_two.steps] == [
        ("1", "Jab"),
        ("1", "Jab"),
        ("2", "Cruzado"),
        (None, "Slip a tu derecha"),
        ("2", "Cruzado"),
    ]
    assert round_two.notation == "1-1-2 → slip derecha → 2"
    assert round_two.defense is not None and "Slip a tu derecha" in round_two.defense
    assert round_two.footwork is not None and "vuelves al centro" in round_two.footwork

    round_three = work_phases[2].guide
    assert round_three is not None
    assert [(step.code, step.label) for step in round_three.steps] == [
        ("1", "Jab"),
        ("2", "Cruzado"),
        ("3", "Gancho izquierdo al mentón"),
        (None, "Paso en L hacia tu izquierda (45°)"),
    ]
    assert round_three.footwork is not None
    assert "Paso en L hacia tu izquierda" in round_three.footwork
    assert "fuera de la línea central" in round_three.footwork


def test_monday_shadow_has_mangos_and_weightless_segments() -> None:
    monday = get_catalog_day("monday")
    assert monday is not None
    block = _block(monday, "monday-shadow")
    assert isinstance(block, RoundsBlock)

    phases = block.phases
    assert [phase.kind for phase in phases] == [
        "work",
        "work",
        "rest",
        "work",
        "work",
        "rest",
        "work",
        "work",
    ]
    assert [phase.duration_seconds for phase in phases[:2]] == [60, 120]
    assert phases[0].guide is not None and "Mangos" in phases[0].guide.title
    assert phases[1].guide is not None and "sin peso" in phases[1].guide.title


def test_tuesday_circuit_has_four_stations_per_round() -> None:
    tuesday = get_catalog_day("tuesday")
    assert tuesday is not None
    block = _block(tuesday, "tuesday-circuit")
    assert isinstance(block, CircuitBlock)

    phases = block.phases
    assert len(phases) == 14
    work_phases = [phase for phase in phases if phase.kind == "work"]
    rest_phases = [phase for phase in phases if phase.kind == "rest"]
    assert len(work_phases) == 12
    assert len(rest_phases) == 2
    assert all(phase.duration_seconds == 45 for phase in work_phases)
    assert all(phase.duration_seconds == 60 for phase in rest_phases)
    assert [phase.round_number for phase in work_phases] == [1] * 4 + [2] * 4 + [3] * 4
    assert [phase.label for phase in work_phases[:4]] == [
        "Round 1 · Dumbbell Hang Clean & Press",
        "Round 1 · Sombra de golpes al cuerpo en media sentadilla",
        "Round 1 · Wall Sprints",
        "Round 1 · Cabeceo elusivo y paso pendular",
    ]
    assert work_phases[1].guide is not None
    assert [step.label for step in work_phases[1].guide.steps] == [
        "Gancho izquierdo al cuerpo",
        "Gancho derecho al cuerpo",
        "Uppercut izquierdo",
        "Uppercut derecho",
    ]


def test_tuesday_elliptical_expands_hiit_and_liss() -> None:
    tuesday = get_catalog_day("tuesday")
    assert tuesday is not None
    block = _block(tuesday, "tuesday-elliptical")
    assert isinstance(block, CardioBlock)

    phases = block.phases
    assert len(phases) == 21
    assert all(phase.kind == "work" for phase in phases)
    assert sum(phase.duration_seconds for phase in phases) == 1500
    assert phases[0].label == "HIIT simulador 1/10 · Rápido (>90 RPM)"
    assert phases[1].label == "HIIT simulador 1/10 · Suave"
    assert phases[0].round_number == 1
    assert phases[19].round_number == 10
    assert phases[20].label == "Zona 2 LISS · Pedaleo continuo"
    assert phases[20].duration_seconds == 900


def test_thursday_shadow_segments_per_round() -> None:
    thursday = get_catalog_day("thursday")
    assert thursday is not None
    block = _block(thursday, "thursday-shadow")
    assert isinstance(block, RoundsBlock)

    phases = block.phases
    work_phases = [phase for phase in phases if phase.kind == "work"]
    assert len(work_phases) == 9
    assert [phase.duration_seconds for phase in work_phases[:3]] == [120, 45, 15]
    assert [phase.guide.title for phase in work_phases[:3]] == [
        "Entrar y salir",
        "Iso-Stiffening",
        "Directos a máxima velocidad",
    ]
    assert [phase.duration_seconds for phase in phases if phase.kind == "rest"] == [60, 60]
    assert work_phases[0].guide is not None
    assert "paso atrás del pie derecho" in work_phases[0].guide.footwork


def test_thursday_double_end_pivot_and_roll_directions() -> None:
    thursday = get_catalog_day("thursday")
    assert thursday is not None
    block = _block(thursday, "thursday-double-end")
    assert isinstance(block, RoundsBlock)

    work_phases = [phase for phase in block.phases if phase.kind == "work"]
    assert [phase.round_number for phase in work_phases] == [1, 2, 3, 4, 5]

    round_two = work_phases[1].guide
    assert round_two is not None and round_two.defense is not None
    assert "Roll a tu derecha" in round_two.defense

    round_four = work_phases[3].guide
    assert round_four is not None and round_four.footwork is not None
    assert "Pivote de 45–90° hacia tu izquierda" in round_four.footwork
    assert round_four.footwork.count("metatarso del pie izquierdo") == 1


def test_linear_session_includes_all_timed_blocks_except_elliptical() -> None:
    expected_block_ids = {
        "monday": ["monday-double-end", "monday-shadow"],
        "tuesday": ["tuesday-jump-rope", "tuesday-double-end", "tuesday-circuit"],
        "wednesday": ["wednesday-rope", "wednesday-double-end", "wednesday-shadow"],
        "thursday": ["thursday-jump-rope", "thursday-double-end", "thursday-shadow"],
        "friday": ["friday-rope"],
        "saturday": None,
        "sunday": None,
    }
    expected_transitions = {
        "monday": 1,
        "tuesday": 2,
        "wednesday": 2,
        "thursday": 2,
        "friday": 0,
        "saturday": 0,
        "sunday": 0,
    }

    for day_id, block_ids in expected_block_ids.items():
        day = get_catalog_day(day_id)
        assert day is not None
        session = day.linear_session
        if block_ids is None:
            assert session is None
            continue

        assert session is not None
        assert session.block_ids == block_ids
        assert session.preparation_duration_seconds == 60
        assert session.transition_duration_seconds == 60
        assert "elliptical" not in " ".join(session.block_ids)

        assert session.phases[0].kind == "rest"
        assert session.phases[0].label.startswith("Preparación · Preparar ")
        assert session.phases[0].duration_seconds == 60
        assert session.phases[0].guide is None

        transitions = [
            phase for phase in session.phases if phase.label.startswith("Transición · ")
        ]
        assert len(transitions) == expected_transitions[day_id]
        assert all(phase.kind == "rest" for phase in transitions)
        assert all(phase.duration_seconds == 60 for phase in transitions)
        assert all(phase.guide is None for phase in transitions)
        assert session.phases[-1].kind == "work"
        assert len(session.phases) <= 63


def test_monday_linear_session_order_and_total_duration() -> None:
    monday = get_catalog_day("monday")
    assert monday is not None
    session = monday.linear_session
    assert session is not None

    assert session.phases[0].label == "Preparación · Preparar Double-End Bag"
    assert session.phases[1].label == "Round 1 · Calibración y distancia"
    transition_index = next(
        index for index, phase in enumerate(session.phases) if phase.label.startswith("Transición")
    )
    assert session.phases[transition_index].label == "Transición · Preparar Sombra de contraste"
    assert session.phases[transition_index + 1].label == "Round 1 · Mangos (sin discos)"
    assert sum(phase.duration_seconds for phase in session.phases) == 1440


def test_tuesday_linear_session_ends_with_circuit_and_excludes_elliptical() -> None:
    tuesday = get_catalog_day("tuesday")
    assert tuesday is not None
    session = tuesday.linear_session
    assert session is not None

    assert session.phases[-1].label == "Round 3 · Cabeceo elusivo y paso pendular"
    assert not any("HIIT" in phase.label or "Zona 2" in phase.label for phase in session.phases)
    assert sum(phase.duration_seconds for phase in session.phases) == 2400


def test_thursday_linear_session_order_and_duration() -> None:
    thursday = get_catalog_day("thursday")
    assert thursday is not None
    session = thursday.linear_session
    assert session is not None

    labels = [phase.label for phase in session.phases]
    assert labels[0] == "Preparación · Preparar Jump Rope"
    assert labels[1] == "Round 1 · Boxer Skip continuo"
    assert "Transición · Preparar Double-End Bag: simulación de combate" in labels
    assert "Transición · Preparar Sombra de alta frecuencia + Isometría" in labels
    assert labels[-1] == "Round 3 · Directos"
    assert sum(phase.duration_seconds for phase in session.phases) == 2640


def test_all_guides_avoid_ambiguous_directions() -> None:
    assert len(V5_CATALOG) == 7
    for day in V5_CATALOG.values():
        for block in day.blocks:
            if isinstance(block, (RoundsBlock, CircuitBlock, CardioBlock)):
                for phase in block.phases:
                    guide = phase.guide
                    if guide is None:
                        continue
                    texts = [
                        guide.title,
                        guide.notation,
                        guide.defense,
                        guide.footwork,
                        guide.intensity,
                        guide.focus,
                        guide.description,
                        *(step.label for step in guide.steps),
                    ]
                    for text in texts:
                        if not text:
                            continue
                        lowered = text.lower()
                        assert "hacia afuera" not in lowered
                        assert "hacia adentro" not in lowered
