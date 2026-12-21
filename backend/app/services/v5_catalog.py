from app.domain.catalog import (
    CardioBlock,
    CardioPhaseSpec,
    CardioSegment,
    CatalogDay,
    CircuitBlock,
    CoreBlock,
    DaySummary,
    Exercise,
    GuideStep,
    PhaseGuide,
    RoundSpec,
    RoundsBlock,
    StationSpec,
    WeightsBlock,
    WorkSegment,
    summarize_day,
)


def _punch(code: str | None, label: str) -> GuideStep:
    return GuideStep(kind="punch", code=code, label=label)


def _move(label: str) -> GuideStep:
    return GuideStep(kind="move", label=label)


def _exercise(label: str) -> GuideStep:
    return GuideStep(kind="exercise", label=label)


JAB = _punch("1", "Jab")
CROSS = _punch("2", "Cruzado")
LEFT_HOOK = _punch("3", "Gancho izquierdo al mentón")
LEFT_BODY_HOOK = _punch("3b", "Gancho izquierdo al cuerpo")
LEFT_UPPERCUT = _punch("5", "Uppercut izquierdo")
RIGHT_UPPERCUT = _punch("6", "Uppercut derecho")


def _round(round_number: int, label: str, duration_seconds: int, guide: PhaseGuide) -> RoundSpec:
    return RoundSpec(
        round_number=round_number,
        segments=[
            WorkSegment(
                duration_seconds=duration_seconds,
                label=label,
                guide=guide,
            )
        ],
    )


# --- Lunes -----------------------------------------------------------------


def _monday_double_end() -> RoundsBlock:
    rounds = [
        _round(
            1,
            "Round 1 · Calibración y distancia",
            180,
            PhaseGuide(
                title="Calibración y distancia",
                steps=[JAB, _punch("1-1", "Jab–Jab")],
                notation="1 · 1-1 (alternando simple y doble)",
                footwork="Guardia ortodoxa a distancia de jab; la pelota debe oscilar corto (15–30 cm).",
                focus="Volver las manos rápido a la guardia, hombros relajados.",
                description="Jabs simples y dobles buscando que la pelota oscile corto (15–30 cm) y regresando las manos rápido a la guardia.",
            ),
        ),
        _round(
            2,
            "Round 2 · Ritmo y slip exterior",
            180,
            PhaseGuide(
                title="Ritmo y slip exterior",
                steps=[JAB, JAB, CROSS, _move("Slip a tu derecha"), CROSS],
                notation="1-1-2 → slip derecha → 2",
                defense="Slip a tu derecha de 10–15 cm después del cruzado; el retorno de la pelota pasa por tu izquierda.",
                footwork="Guardia ortodoxa; vuelves al centro después del slip.",
                focus="Volver al centro y responder con el 2 sin pausa.",
                description="Secuencia 1-1-2: esquiva el retorno de la pelota con un slip a tu derecha y responde con el cruzado.",
            ),
        ),
        _round(
            3,
            "Round 3 · Salida en ángulo",
            180,
            PhaseGuide(
                title="Salida en ángulo",
                steps=[JAB, CROSS, LEFT_HOOK, _move("Paso en L hacia tu izquierda (45°)")],
                notation="1-2-3 → L-Step a tu izquierda",
                footwork="Paso en L hacia tu izquierda (45°): paso corto con el pie izquierdo adelante-izquierda y arrastras el pie derecho hasta quedar en guardia, fuera de la línea central.",
                focus="Golpear y salir; no quedarse en la línea de la pelota.",
                description="Combinación 1-2-3 seguida de un paso en L hacia tu izquierda, fuera de la línea central.",
            ),
        ),
    ]
    return RoundsBlock(
        block_id="monday-double-end",
        title="Double-End Bag",
        summary="3 rounds de técnica y velocidad: calibración, slip y salida en ángulo.",
        equipment="Double-End Bag",
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _monday_shadow() -> RoundsBlock:
    rounds: list[RoundSpec] = []
    for round_number in range(1, 4):
        rounds.append(
            RoundSpec(
                round_number=round_number,
                segments=[
                    WorkSegment(
                        duration_seconds=60,
                        label=f"Round {round_number} · Mangos (sin discos)",
                        guide=PhaseGuide(
                            title="Mangos cromados (sin discos)",
                            steps=[JAB, CROSS],
                            notation="1-2 alternado",
                            intensity="Ritmo controlado",
                            footwork="Guardia ortodoxa.",
                            focus="Golpes rectos continuos a la altura de los hombros, sin bajar la guardia.",
                            description="Sombra sosteniendo únicamente los mangos cromados de las mancuernas (sin discos), lanzando golpes rectos continuos a la altura de los hombros sin bajar la guardia.",
                        ),
                    ),
                    WorkSegment(
                        duration_seconds=120,
                        label=f"Round {round_number} · Sombra sin peso",
                        guide=PhaseGuide(
                            title="Sombra explosiva sin peso",
                            steps=[
                                _punch("1-2", "Jab–Cruzado"),
                                _punch("1-1-2", "Jab–Jab–Cruzado"),
                                _move("Paso pendular"),
                            ],
                            notation="1-2 · 1-1-2",
                            intensity="Máxima velocidad de manos",
                            footwork="Paso pendular: entras y sales con pasos cortos sobre los metatarsos, sin cruzar los pies.",
                            focus="Soltar los mangos y golpear a máxima velocidad de manos.",
                            description="Sombra explosiva sin peso a máxima velocidad de manos, entrando y saliendo sobre los metatarsos con paso pendular.",
                        ),
                    ),
                ],
            )
        )
    return RoundsBlock(
        block_id="monday-shadow",
        title="Sombra de contraste",
        summary="3 rounds de sombra: 1 min con mangos y 2 min sin peso a máxima velocidad.",
        equipment="Mancuernas de 20 kg (solo mangos cromados, sin discos)",
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


# --- Martes ----------------------------------------------------------------


def _tuesday_jump_rope() -> RoundsBlock:
    rounds = [
        _round(
            1,
            "Round 1 · Pogo Jumps",
            180,
            PhaseGuide(
                title="Pogo Jumps",
                steps=[_exercise("Pogo Jumps")],
                description="Saltos cortos y reactivos a dos pies sobre los metatarsos, con despegue mínimo del suelo y tobillos firmes.",
                focus="Despegue mínimo, tobillos firmes.",
                intensity="Reactivo",
                footwork="A dos pies sobre los metatarsos.",
            ),
        ),
        _round(
            2,
            "Round 2 · Desplazamiento lateral",
            180,
            PhaseGuide(
                title="Desplazamiento lateral",
                steps=[_exercise("Desplazamiento lateral")],
                description="Salto básico desplazándote de tu izquierda a tu derecha y de vuelta, con pasos laterales cortos.",
                focus="Activar estabilizadores de cadera.",
                footwork="Desplázate de tu izquierda a tu derecha y vuelve.",
            ),
        ),
    ]

    picos_segments: list[WorkSegment] = []
    for cycle in range(1, 7):
        picos_segments.append(
            WorkSegment(
                duration_seconds=25,
                label=f"Round 3 · Boxer Skip {cycle}/6",
                guide=PhaseGuide(
                    title="Boxer Skip",
                    steps=[_exercise("Boxer Skip")],
                    description="Cambia el peso suavemente de un pie a otro.",
                    focus="Ritmo continuo.",
                    footwork="Peso alternado de un pie a otro.",
                ),
            )
        )
        picos_segments.append(
            WorkSegment(
                duration_seconds=5,
                label=f"Round 3 · Pico {cycle}/6",
                guide=PhaseGuide(
                    title="Double Unders o rodillas altas",
                    steps=[_exercise("Double Unders o rodillas altas")],
                    description="5 segundos a máxima velocidad: Double Unders o rodillas altas.",
                    focus="Máxima velocidad.",
                    intensity="Máxima velocidad",
                ),
            )
        )
    rounds.append(RoundSpec(round_number=3, segments=picos_segments))

    return RoundsBlock(
        block_id="tuesday-jump-rope",
        title="Soga pliométrica",
        summary="3 rounds de soga: pogo jumps, desplazamiento lateral y picos neurales.",
        equipment="Soga",
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _tuesday_double_end() -> RoundsBlock:
    precision_guide = PhaseGuide(
        title="Precisión reactiva",
        steps=[
            JAB,
            CROSS,
            _move("Pasada en U hacia tu derecha"),
            LEFT_BODY_HOOK,
            CROSS,
        ],
        notation="1-2 → U a tu derecha → 3b-2",
        defense="Pasada en U hacia tu derecha: bajas flexionando rodillas por tu derecha, cruzas por debajo de la pelota y subes por tu izquierda, terminando en guardia.",
        footwork="Guardia ortodoxa; vuelves a la guardia al salir de la U.",
        focus="Esperar el retorno de la pelota antes de la U; contragolpear al hígado y cerrar con el 2.",
        description="Lanza 1-2 limpio, espera el retorno de la pelota y esquiva con una pasada en U hacia tu derecha para contragolpear abajo con gancho izquierdo al cuerpo y cruzado.",
    )
    flow_guide = PhaseGuide(
        title="Flujo continuo",
        steps=[
            JAB,
            JAB,
            CROSS,
            _move("Slip a tu derecha"),
            CROSS,
            LEFT_HOOK,
            CROSS,
        ],
        notation="1-1-2 → slip derecha → 2-3-2",
        defense="Slip a tu derecha de 5–10 cm, con la vista fija en la pelota.",
        focus="Vista fija en la pelota; la cabeza se mueve solo 5–10 cm; encadenar sin pausa.",
        description="Flujo continuo agregando ganchos al mentón: 1-1-2, slip a tu derecha y 2-3-2.",
    )
    rounds = [
        _round(1, "Round 1 · Precisión reactiva", 180, precision_guide),
        _round(2, "Round 2 · Precisión reactiva", 180, precision_guide),
        _round(3, "Round 3 · Flujo continuo", 180, flow_guide),
        _round(4, "Round 4 · Flujo continuo", 180, flow_guide),
    ]
    return RoundsBlock(
        block_id="tuesday-double-end",
        title="Double-End Bag",
        summary="4 rounds de precisión reactiva y flujo continuo.",
        equipment="Double-End Bag",
        round_count=4,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _tuesday_circuit() -> CircuitBlock:
    stations = [
        StationSpec(
            duration_seconds=45,
            label="Dumbbell Hang Clean & Press",
            description="1 mancuerna de 15–20 kg, alternando brazos explosivamente desde la cadera hasta arriba de la cabeza.",
            focus="Movimiento explosivo y continuo.",
            steps=[_exercise("Dumbbell Hang Clean & Press")],
        ),
        StationSpec(
            duration_seconds=45,
            label="Sombra de golpes al cuerpo en media sentadilla",
            description="En media sentadilla, ganchos y uppercuts explosivos y continuos.",
            focus="Golpes al cuerpo continuos sin perder la media sentadilla.",
            steps=[
                LEFT_BODY_HOOK,
                _punch(None, "Gancho derecho al cuerpo"),
                LEFT_UPPERCUT,
                RIGHT_UPPERCUT,
            ],
        ),
        StationSpec(
            duration_seconds=45,
            label="Wall Sprints",
            description="Manos apoyadas en la pared a la altura de los hombros, llevando las rodillas al pecho a máxima frecuencia.",
            focus="Máxima frecuencia de rodillas.",
            steps=[_exercise("Wall Sprints")],
        ),
        StationSpec(
            duration_seconds=45,
            label="Cabeceo elusivo y paso pendular",
            description="Recuperación activa: slips cortos alternados a tu izquierda y derecha mientras te desplazas, volviendo a apoyar el talón al estar fuera de rango.",
            focus="Recuperación activa sin perder el movimiento.",
            steps=[
                _move("Slip a tu izquierda"),
                _move("Slip a tu derecha"),
                _move("Paso pendular"),
            ],
        ),
    ]
    return CircuitBlock(
        block_id="tuesday-circuit",
        title="Circuito metabólico de potencia",
        summary="3 rounds × 4 estaciones de 45 s sin pausa; 60 s de descanso entre rounds.",
        equipment="1 mancuerna de 15–20 kg",
        round_count=3,
        rest_duration_seconds=60,
        stations=stations,
    )


def _tuesday_elliptical() -> CardioBlock:
    return CardioBlock(
        block_id="tuesday-elliptical",
        title="Bici elíptica",
        summary="25 min: 10 min de HIIT (30 s rápidos / 30 s suaves) + 15 min de Zona 2 LISS.",
        equipment="Bici elíptica",
        segments=[
            CardioSegment(
                title="HIIT simulador",
                repeats=10,
                phases=[
                    CardioPhaseSpec(
                        duration_seconds=30,
                        label="Rápido (>90 RPM)",
                        description="30 s rápidos empujando y tirando fuerte de los manillares móviles (>90 RPM).",
                        focus="Empuje y tirón fuertes.",
                    ),
                    CardioPhaseSpec(
                        duration_seconds=30,
                        label="Suave",
                        description="30 s suaves de recuperación.",
                        focus="Recuperación controlada.",
                    ),
                ],
            ),
            CardioSegment(
                title="Zona 2 LISS",
                repeats=1,
                phases=[
                    CardioPhaseSpec(
                        duration_seconds=900,
                        label="Pedaleo continuo",
                        description="Pedaleo continuo al 60–70% de tu intensidad respiratoria (ritmo donde puedas hablar sin ahogarte). Si el pulso se dispara por el calor, baja un punto la resistencia.",
                        focus="Respiración sostenida; baja un punto la resistencia si el pulso se dispara.",
                    ),
                ],
            ),
        ],
    )


# --- Miércoles -------------------------------------------------------------


def _wednesday_rope() -> RoundsBlock:
    rounds = [
        _round(
            1,
            "Round 1 · Criss-Cross / Cross Step",
            180,
            PhaseGuide(
                title="Criss-Cross / Cross Step",
                steps=[_exercise("Criss-Cross / Cross Step")],
                description="Cruzado de pies o brazos alternado en cada salto para agilidad lateral y coordinación.",
                focus="Mantener el ritmo.",
            ),
        ),
        _round(
            2,
            "Round 2 · Ali Shuffle",
            180,
            PhaseGuide(
                title="Ali Shuffle",
                steps=[_exercise("Ali Shuffle")],
                description="Intercambio ultrarrápido de pies adelante-atrás sobre los metatarsos.",
                focus="Pies rápidos y ligeros.",
            ),
        ),
        _round(
            3,
            "Round 3 · Twister",
            180,
            PhaseGuide(
                title="Twister",
                steps=[_exercise("Twister")],
                description="Pies juntos, rotando caderas y rodillas de tu izquierda a tu derecha en cada salto para activar oblicuos.",
                focus="Rotación fluida de cadera.",
            ),
        ),
    ]
    return RoundsBlock(
        block_id="wednesday-rope",
        title="Soga técnica",
        summary="3 rounds de técnica de soga: Criss-Cross, Ali Shuffle y Twister.",
        equipment="Soga",
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _wednesday_double_end() -> RoundsBlock:
    rounds = [
        _round(
            1,
            'Round 1 · "Cielo"',
            180,
            PhaseGuide(
                title='"Cielo"',
                steps=[JAB, _punch("1-1-2", "Jab–Jab–Cruzado")],
                notation="1 · 1-1-2",
                intensity="40–50%",
                focus="Control visual y hombros relajados.",
                description="Pelota calibrada a la altura de tu barbilla. Toques ligeros de jab y secuencia 1-1-2.",
            ),
        ),
        _round(
            2,
            'Round 2 · "Tierra"',
            180,
            PhaseGuide(
                title='"Tierra"',
                steps=[
                    JAB,
                    CROSS,
                    _move("Pasada en U hacia tu derecha"),
                    LEFT_BODY_HOOK,
                    RIGHT_UPPERCUT,
                ],
                notation="1-2 → U a tu derecha → 3b-6",
                defense="Pasada en U hacia tu derecha: bajas por tu derecha, cruzas bajo el rebote y subes por tu izquierda, terminando en guardia.",
                intensity="60–70%",
                focus="Pasar bajo el rebote y responder abajo y arriba.",
                description="1-2 seguido de una pasada en U hacia tu derecha bajo el rebote, respondiendo con gancho al hígado y uppercut derecho.",
            ),
        ),
        _round(
            3,
            'Round 3 · "Entre Cielo y Tierra"',
            180,
            PhaseGuide(
                title='"Entre Cielo y Tierra"',
                steps=[
                    LEFT_HOOK,
                    _move("Shifting a guardia zurda"),
                    _punch("1", "Jab derecho"),
                    _punch("2", "Cruzado izquierdo"),
                    _move("Volver a guardia ortodoxa"),
                ],
                notation="3 → shifting → 1-2 en guardia zurda",
                defense="Cambio momentáneo a guardia zurda (pie y mano derechos adelante).",
                footwork="Paso angular adelante con el pie derecho para cambiar a guardia zurda; luego vuelves a guardia ortodoxa.",
                intensity="70–75%",
                focus="El gancho izquierdo provoca un rebote transversal de la pelota; interceptar con los rectos.",
                description="Gancho izquierdo para provocar un rebote transversal errático, paso angular adelante cambiando momentáneamente a guardia zurda (shifting) e intercepción con golpes rectos.",
            ),
        ),
        RoundSpec(
            round_number=4,
            segments=[
                WorkSegment(
                    duration_seconds=150,
                    label="Round 4 · Flow táctico",
                    guide=PhaseGuide(
                        title="Flow táctico",
                        steps=[_move("Slips cortos a tu izquierda y derecha"), _punch("1-2", "Jab–Cruzado")],
                        notation="1-2 · slips a ambos lados",
                        defense="Slips cortos de 5–10 cm a tu izquierda y derecha.",
                        intensity="80–85% al cierre",
                        focus="Combinaciones elusivas libres con esquivas milimétricas.",
                        description="Combinaciones elusivas libres con slips cortos de 5–10 cm a tu izquierda y derecha.",
                    ),
                ),
                WorkSegment(
                    duration_seconds=30,
                    label="Round 4 · Repiqueteo de rectos",
                    guide=PhaseGuide(
                        title="Repiqueteo de rectos",
                        steps=[JAB, CROSS],
                        notation="1-2 alternado",
                        intensity="Máxima frecuencia",
                        focus="Repiqueteo ininterrumpido de golpes rectos a máxima frecuencia.",
                        description="Últimos 30 segundos: repiqueteo ininterrumpido de golpes rectos.",
                    ),
                ),
            ],
        ),
    ]
    return RoundsBlock(
        block_id="wednesday-double-end",
        title='Double-End Bag "Cielo y Tierra"',
        summary='4 rounds "Cielo y Tierra": intensidad progresiva de 40–50% a 80–85%.',
        equipment="Double-End Bag",
        round_count=4,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _wednesday_shadow() -> RoundsBlock:
    rounds = [
        _round(
            1,
            "Round 1 · Desplazamiento y fintas",
            180,
            PhaseGuide(
                title="Desplazamiento y fintas",
                steps=[_move("Paso pendular"), _punch("1", "Finta de jab"), _punch("1-1", "Finta de jab–jab")],
                notation="1 · 1-1 (fintas)",
                footwork="Guardia ortodoxa con paso pendular.",
                focus="Amagar la extensión del brazo sin completar el golpe.",
                description="Desplazamiento en guardia ortodoxa con paso pendular y fintas de jab.",
            ),
        ),
        _round(
            2,
            "Round 2 · Pasadas en U y salidas",
            180,
            PhaseGuide(
                title="Pasadas en U y salidas",
                steps=[
                    _move("Salida a tu derecha"),
                    CROSS,
                    LEFT_HOOK,
                    _move("Salida a tu izquierda"),
                    LEFT_BODY_HOOK,
                    RIGHT_UPPERCUT,
                ],
                notation="Salida a tu derecha: 2-3 · Salida a tu izquierda: 3b-6",
                defense="Salida a tu derecha: bajas por tu izquierda, cruzas bajo la cuerda y sales por tu derecha. Salida a tu izquierda: bajas por tu derecha, cruzas bajo la cuerda y sales por tu izquierda.",
                footwork="Pasadas en U bajo la cuerda a ambos lados.",
                focus="Dibujar una U completa y descargar al salir.",
                description="Pasa por debajo de la cuerda dibujando una U: al salir a tu derecha descargas 2-3; al salir a tu izquierda descargas 3b-6.",
            ),
        ),
        _round(
            3,
            "Round 3 · Ataque a dos niveles",
            180,
            PhaseGuide(
                title="Ataque a dos niveles",
                steps=[LEFT_UPPERCUT, LEFT_BODY_HOOK, CROSS],
                notation="5-3b-2",
                focus="Nivel alto, bajo y alto en una sola ráfaga fluida.",
                description="Secuencia de ataque a dos niveles: uppercut izquierdo arriba, gancho izquierdo al hígado y cruzado de remate.",
            ),
        ),
    ]
    return RoundsBlock(
        block_id="wednesday-shadow",
        title="Sombra táctica con cuerda tensada",
        summary="3 rounds de sombra con cuerda tensada a la altura de los hombros: fintas, pasadas en U y ataque a dos niveles.",
        equipment="Cuerda o venda tensada a la altura de los hombros",
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


# --- Jueves ----------------------------------------------------------------


def _thursday_jump_rope() -> RoundsBlock:
    rounds = [
        _round(
            1,
            "Round 1 · Boxer Skip continuo",
            180,
            PhaseGuide(
                title="Boxer Skip continuo",
                steps=[_exercise("Boxer Skip")],
                description="Peso alternado de un pie a otro, con hombros sueltos y codos pegados a las costillas.",
                focus="Ritmo continuo, hombros sueltos y codos pegados a las costillas.",
                footwork="Peso alternado de un pie a otro.",
            ),
        ),
        _round(
            2,
            "Round 2 · March Step",
            180,
            PhaseGuide(
                title="March Step",
                steps=[_exercise("March Step")],
                description="Elevación alterna de rodillas.",
                focus="Rodillas altas y ritmo constante.",
            ),
        ),
    ]

    speed_segments: list[WorkSegment] = []
    for cycle in range(1, 7):
        speed_segments.append(
            WorkSegment(
                duration_seconds=20,
                label=f"Round 3 · Suaves {cycle}/6",
                guide=PhaseGuide(
                    title="Suaves",
                    steps=[_exercise("Salto suave")],
                    description="20 s de salto suave.",
                    focus="Ritmo cómodo para recuperar.",
                    intensity="Suave",
                ),
            )
        )
        speed_segments.append(
            WorkSegment(
                duration_seconds=10,
                label=f"Round 3 · Máxima velocidad {cycle}/6",
                guide=PhaseGuide(
                    title="Corriendo en el lugar",
                    steps=[_exercise("Corriendo en el lugar")],
                    description="10 s corriendo en el lugar a máxima velocidad.",
                    focus="Máxima frecuencia.",
                    intensity="Máxima velocidad",
                ),
            )
        )
    rounds.append(RoundSpec(round_number=3, segments=speed_segments))

    return RoundsBlock(
        block_id="thursday-jump-rope",
        title="Jump Rope",
        summary="3 rounds de soga: Boxer Skip, March Step y series de 20 s suaves + 10 s a máxima velocidad.",
        equipment="Soga",
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _thursday_double_end() -> RoundsBlock:
    rounds = [
        _round(
            1,
            "Round 1 · Jab de distancia y slips",
            180,
            PhaseGuide(
                title="Jab de distancia y slips",
                steps=[JAB, _move("Slip a tu izquierda"), JAB, _move("Slip a tu derecha")],
                notation="1 → slip izquierda → 1 → slip derecha",
                defense="Slips cortos de 5–10 cm, alternando a tu izquierda y a tu derecha.",
                focus="Vista siempre en la pelota; mantener la distancia de jab.",
                description="Jab de distancia y slips milimétricos de 5–10 cm a ambos lados.",
            ),
        ),
        _round(
            2,
            "Round 2 · Roll y contragolpe",
            180,
            PhaseGuide(
                title="Roll y contragolpe",
                steps=[JAB, CROSS, _move("Roll a tu derecha"), LEFT_HOOK, CROSS],
                notation="1-2 → roll derecha → 3-2",
                defense="Roll a tu derecha: bajas flexionando rodillas por tu derecha y giras el torso bajo la pelota, volviendo a la guardia por tu izquierda.",
                focus="Salir del roll con el gancho y cerrar con el cruzado.",
                description="1-2 y roll a tu derecha, saliendo con 3-2.",
            ),
        ),
        _round(
            3,
            "Round 3 · Esquiva con precarga y contragolpe",
            180,
            PhaseGuide(
                title="Esquiva con precarga y contragolpe",
                steps=[JAB, CROSS, _move("Slip a tu derecha"), CROSS],
                notation="1-2 → slip derecha → 2",
                defense="Slip a tu derecha cargando la cadera derecha (trasera) y usando su rebote elástico para el contragolpe.",
                focus="Usar el rebote elástico de la cadera trasera para cargar el cruzado inmediato.",
                description="Esquiva del rebote con precarga elástica en la cadera trasera (derecha) y contragolpe inmediato con el cruzado.",
            ),
        ),
        _round(
            4,
            "Round 4 · Combinación de 3 y pivote",
            180,
            PhaseGuide(
                title="Combinación de 3 y pivote",
                steps=[JAB, CROSS, LEFT_HOOK, _move("Pivote a tu izquierda (45–90°)")],
                notation="1-2-3 → pivote a tu izquierda",
                footwork="Pivote de 45–90° hacia tu izquierda sobre el metatarso del pie izquierdo, arrastrando el pie derecho en arco, fuera de la línea central.",
                focus="Impactar con los dos primeros nudillos y salir del eje con el pivote.",
                description="Combinación de 3 golpes (1-2-3) impactando con los dos primeros nudillos y pivote de 45–90° hacia tu izquierda al terminar.",
            ),
        ),
        _round(
            5,
            "Round 5 · Asalto libre adaptativo",
            180,
            PhaseGuide(
                title="Asalto libre adaptativo",
                steps=[
                    _punch("1", "Jab"),
                    _punch("1-2", "Jab–Cruzado"),
                    _punch("1-1-2", "Jab–Jab–Cruzado"),
                    _punch("1-2-3", "Jab–Cruzado–Gancho"),
                    _punch("3b-2", "Gancho al cuerpo–Cruzado"),
                ],
                notation="1 · 1-2 · 1-1-2 · 1-2-3 · 3b-2",
                focus="Ajustar la distancia y mantener el ritmo cuando la pelota cambia de dirección.",
                description="Asalto libre adaptativo: elige combinaciones y mantén el ritmo cuando la pelota cambia de dirección.",
            ),
        ),
    ]
    return RoundsBlock(
        block_id="thursday-double-end",
        title="Double-End Bag: simulación de combate",
        summary="5 rounds de simulación de combate: distancia, roll, precarga, pivote y asalto libre.",
        equipment="Double-End Bag",
        round_count=5,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _thursday_shadow() -> RoundsBlock:
    rounds: list[RoundSpec] = []
    for round_number in range(1, 4):
        rounds.append(
            RoundSpec(
                round_number=round_number,
                segments=[
                    WorkSegment(
                        duration_seconds=120,
                        label=f"Round {round_number} · Entrar y salir",
                        guide=PhaseGuide(
                            title="Entrar y salir",
                            steps=[
                                _move("Entrar con paso corto del pie izquierdo"),
                                JAB,
                                CROSS,
                                LEFT_HOOK,
                                _move("Salir con paso atrás del pie derecho"),
                            ],
                            notation="1-2-3 → salir",
                            footwork="Entra con paso corto del pie izquierdo, lanza la ráfaga y sal del eje con paso atrás del pie derecho, con paso pendular.",
                            focus="Sombra rápida enfocada en entrar, golpear y salir inmediatamente del eje.",
                            intensity="Alta frecuencia",
                            description="Sombra rápida enfocada en entrar, lanzar una ráfaga de 3 golpes (1-2-3) y salir inmediatamente del eje con paso pendular.",
                        ),
                    ),
                    WorkSegment(
                        duration_seconds=45,
                        label=f"Round {round_number} · Iso-Stiffening",
                        guide=PhaseGuide(
                            title="Iso-Stiffening",
                            steps=[_exercise("Guardia alta en isometría")],
                            description="Adopta guardia alta y tensa isométricamente core, hombros y puños durante 45 segundos (simulando la rigidez al impacto que genera masa efectiva).",
                            focus="Tensión isométrica en core, hombros y puños.",
                            intensity="Isometría",
                        ),
                    ),
                    WorkSegment(
                        duration_seconds=15,
                        label=f"Round {round_number} · Directos",
                        guide=PhaseGuide(
                            title="Directos a máxima velocidad",
                            steps=[JAB, CROSS],
                            notation="1-2 alternado",
                            description="Cierra los últimos 15 segundos con directos a máxima velocidad.",
                            focus="Máxima velocidad de manos.",
                            intensity="Máxima velocidad",
                        ),
                    ),
                ],
            )
        )
    return RoundsBlock(
        block_id="thursday-shadow",
        title="Sombra de alta frecuencia + Isometría",
        summary="3 rounds de 2 min entrando y saliendo, 45 s de isometría y 15 s de directos.",
        equipment=None,
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


def _thursday_elliptical() -> CardioBlock:
    return CardioBlock(
        block_id="thursday-elliptical",
        title="Bici elíptica",
        summary="25 min continuos en Zona 2 LISS (V5: 25–30 min; el temporizador usa 25 min).",
        equipment="Bici elíptica",
        segments=[
            CardioSegment(
                title="Zona 2 LISS",
                repeats=1,
                phases=[
                    CardioPhaseSpec(
                        duration_seconds=1500,
                        label="Pedaleo continuo",
                        description="Zona 2 LISS sostenida: 60–70% de esfuerzo percibido, ~60–70 RPM, empujando y tirando activamente de los manillares móviles para mantener el torso firme mientras oxidas grasas.",
                        focus="Respiración sostenida y torso firme.",
                    ),
                ],
            ),
        ],
    )


# --- Viernes ---------------------------------------------------------------


def _friday_rope() -> RoundsBlock:
    rounds: list[RoundSpec] = []
    for round_number in range(1, 4):
        segments: list[WorkSegment] = []
        for cycle in range(1, 4):
            segments.append(
                WorkSegment(
                    duration_seconds=30,
                    label=f"Round {round_number} · Basic Bounce {cycle}/3",
                    guide=PhaseGuide(
                        title="Basic Bounce",
                        steps=[_exercise("Basic Bounce")],
                        description="Rebote básico a dos pies a ritmo moderado.",
                        focus="Elevar temperatura y activar tobillos sin agotar las piernas.",
                        intensity="Ritmo moderado",
                    ),
                )
            )
            segments.append(
                WorkSegment(
                    duration_seconds=30,
                    label=f"Round {round_number} · Boxer Skip {cycle}/3",
                    guide=PhaseGuide(
                        title="Boxer Skip",
                        steps=[_exercise("Boxer Skip")],
                        description="Peso de un pie a otro a ritmo moderado.",
                        focus="Elevar temperatura y activar tobillos sin agotar las piernas.",
                        intensity="Ritmo moderado",
                    ),
                )
            )
        rounds.append(RoundSpec(round_number=round_number, segments=segments))
    return RoundsBlock(
        block_id="friday-rope",
        title="Activación con soga",
        summary="3 rounds alternando cada 30 s Basic Bounce y Boxer Skip a ritmo moderado (V5: 2–3 rounds; el temporizador usa 3).",
        equipment="Soga",
        round_count=3,
        work_duration_seconds=180,
        rest_duration_seconds=60,
        rounds=rounds,
    )


# --- Días ------------------------------------------------------------------


V5_CATALOG: dict[str, CatalogDay] = {
    "monday": CatalogDay(
        day_id="monday",
        day_name="Lunes",
        focus="Empuje pesado + técnica y velocidad",
        description="Empuje pesado con mancuernas, Double-End Bag, sombra de contraste y core finalizador.",
        equipment=[
            "Mancuernas de 20 kg (y mangos solos)",
            "Banco regulable",
            "Double-End Bag",
            "Colchoneta",
        ],
        estimated_duration="60–75 min",
        blocks=[
            WeightsBlock(
                block_id="monday-push",
                title="Empuje y densidad",
                summary="Fuerza de empuje con mancuernas: 4 ejercicios A1–D1.",
                equipment="Mancuernas de 20 kg, banco regulable",
                exercises=[
                    Exercise(
                        exercise_id="flat-dumbbell-press",
                        name="Press de Banca Plano con Mancuernas (Pies Suspendidos / Rodillas a 90°)",
                        description="4 s de bajada y subida explosiva. Al no apoyar los pies en el suelo, anulas el empuje de piernas y obligas al core y pectoral a estabilizar los 40 kg totales.",
                        set_count=4,
                        prescription="4 series × 8–10 reps",
                        target_reps="8–10",
                        tempo="4010",
                        rest_duration_seconds=120,
                        note="Tempo 4010: 4 s bajada, subida explosiva.",
                    ),
                    Exercise(
                        exercise_id="incline-dumbbell-press",
                        name="Press Inclinado con Mancuernas (Banco a 30°–45°)",
                        description="Enfoque en pectoral superior y deltoides anterior.",
                        set_count=3,
                        prescription="3 series × 8–10 reps",
                        target_reps="8–10",
                        tempo="3010",
                        rest_duration_seconds=90,
                    ),
                    Exercise(
                        exercise_id="incline-overhead-triceps",
                        name="Copa de Tríceps Inclinada Overhead (Respaldo a 70°–80°)",
                        description="Sostén una mancuerna a dos manos tras la nuca, codos cerrados hacia el frente y espalda baja apoyada.",
                        set_count=3,
                        prescription="3 series × 10–12 reps",
                        target_reps="10–12",
                        tempo="3010",
                        rest_duration_seconds=60,
                    ),
                    Exercise(
                        exercise_id="seated-lateral-raise",
                        name="Elevaciones Laterales Sentado (Hombros 3D)",
                        description="Usa peso ligero/medio (o solo los mangos/discos livianos si los 20 kg son excesivos) para aislar el deltoides lateral.",
                        set_count=3,
                        prescription="3 series × 12–15 reps",
                        target_reps="12–15",
                        tempo="4010",
                        rest_duration_seconds=60,
                        note="Tempo 4010: 4 s de bajada controlada.",
                    ),
                ],
            ),
            _monday_double_end(),
            _monday_shadow(),
            CoreBlock(
                block_id="monday-core",
                title="Core finalizador",
                summary="Dead Bug lento con tempo 3130 y descanso de 60 s.",
                equipment="Colchoneta",
                exercises=[
                    Exercise(
                        exercise_id="dead-bug",
                        name="Dead Bug (Escarabajo Muerto)",
                        description="3 s de extensión, 1 s de pausa y 3 s de regreso, manteniendo la zona lumbar completamente plana contra el suelo.",
                        set_count=3,
                        prescription="3 series × 10 reps lentas por lado",
                        target_reps="10 lentas por lado",
                        tempo="3130",
                        rest_duration_seconds=60,
                        note="Presiona la zona lumbar completamente plana contra el suelo durante toda la serie.",
                    ),
                ],
            ),
        ],
    ),
    "tuesday": CatalogDay(
        day_id="tuesday",
        day_name="Martes",
        focus="Potencia reactiva + circuito metabólico + elíptica",
        description="Potencia reactiva, circuito metabólico de potencia y bici elíptica HIIT/LISS.",
        equipment=["Soga", "Double-End Bag", "1 mancuerna (15–20 kg)", "Bici elíptica"],
        estimated_duration="60–75 min",
        blocks=[
            _tuesday_jump_rope(),
            _tuesday_double_end(),
            _tuesday_circuit(),
            _tuesday_elliptical(),
        ],
    ),
    "wednesday": CatalogDay(
        day_id="wednesday",
        day_name="Miércoles",
        focus='Protocolo "Cielo y Tierra" (descarga articular)',
        description="Día sin pesas pesadas ni circuito metabólico; foco en agilidad, cintura y frescura del sistema nervioso.",
        equipment=["Soga", "Double-End Bag", "Cuerda o venda tensada", "Colchoneta"],
        estimated_duration="45–55 min",
        blocks=[
            _wednesday_rope(),
            _wednesday_double_end(),
            _wednesday_shadow(),
            CoreBlock(
                block_id="wednesday-core",
                title="Core finalizador",
                summary="Dead Bug lento con tempo 3130 y descanso de 60 s.",
                equipment="Colchoneta",
                exercises=[
                    Exercise(
                        exercise_id="dead-bug",
                        name="Dead Bug (Escarabajo Muerto)",
                        description="3 s de extensión, 1 s de pausa y 3 s de regreso, manteniendo la zona lumbar completamente plana contra el suelo.",
                        set_count=3,
                        prescription="3 series × 10 reps por lado",
                        target_reps="10 por lado",
                        tempo="3130",
                        rest_duration_seconds=60,
                        note="Presiona la zona lumbar completamente plana contra el suelo durante toda la serie.",
                    ),
                ],
            ),
        ],
    ),
    "thursday": CatalogDay(
        day_id="thursday",
        day_name="Jueves",
        focus="Velocidad elusiva + isometría + elíptica LISS",
        description="Velocidad elusiva, isometría y cardio oxidativo en Zona 2.",
        equipment=["Soga", "Double-End Bag", "Bici elíptica"],
        estimated_duration="60–75 min",
        blocks=[
            _thursday_jump_rope(),
            _thursday_double_end(),
            _thursday_shadow(),
            _thursday_elliptical(),
        ],
    ),
    "friday": CatalogDay(
        day_id="friday",
        day_name="Viernes",
        focus="Tracción + piernas explosivas + oblicuos",
        description="Tracción, piernas explosivas y oblicuos; sin elíptica ni sombra intensa para cerrar la semana con máxima calidad de fuerza.",
        equipment=["Soga", "Mancuernas de 20 kg", "Banco", "Barra"],
        estimated_duration="60–70 min",
        blocks=[
            _friday_rope(),
            WeightsBlock(
                block_id="friday-strength",
                title="Fuerza integrada",
                summary="Fuerza de tracción y piernas explosivas con mancuernas de 20 kg, banco y barra: 5 ejercicios A1–E1.",
                equipment="Mancuernas de 20 kg, banco, barra",
                exercises=[
                    Exercise(
                        exercise_id="bench-squat-goblet",
                        name="Sentadilla al Banco (Bench Squat con Mancuerna Goblet)",
                        description="Baja controlado en 3 s, haz 1 segundo de pausa sentado en el banco para anular la inercia y sube explosivo desde cero.",
                        set_count=3,
                        prescription="3–4 series × 10–12 reps",
                        target_reps="10–12",
                        tempo="3110",
                        rest_duration_seconds=90,
                        rest_note="V5: 90–120 s; el temporizador usa 90 s.",
                        note="Valor por defecto: 3 series de las 3–4 indicadas en V5.",
                    ),
                    Exercise(
                        exercise_id="chest-supported-row",
                        name="Remo Apoyado en Banco Inclinado a 30° (Chest-Supported Row)",
                        description="Pecho pegado al respaldo; lleva los codos hacia la cadera para desarrollar dorsales en V y retracción escapular.",
                        set_count=4,
                        prescription="4 series × 8–10 reps",
                        target_reps="8–10",
                        tempo="4011",
                        rest_duration_seconds=90,
                        rest_note="V5: 90–120 s; el temporizador usa 90 s.",
                        note="Tempo 4011: 4 s bajada, 1 s contracción arriba.",
                    ),
                    Exercise(
                        exercise_id="b-stance-rdl",
                        name="Peso Muerto Rumano en Postura B (B-Stance RDL)",
                        description="80% del peso sobre el talón delantero y pie trasero apenas apoyado en punta; bisagra de cadera con espalda plana.",
                        set_count=3,
                        prescription="3 series × 8–10 reps por pierna",
                        target_reps="8–10 por pierna",
                        tempo="3110",
                        rest_duration_seconds=90,
                        rest_note="90 s entre piernas.",
                    ),
                    Exercise(
                        exercise_id="pull-ups",
                        name="Dominadas Pronas o Supinas (o Remo Unilateral en Banco si no tienes barra)",
                        description="3 series al fallo técnico; si usas remo unilateral en banco, 8–10 reps por lado en serrucho.",
                        set_count=3,
                        prescription="3 series al fallo técnico (u 8–10 reps/lado en serrucho)",
                        target_reps="al fallo técnico (u 8–10 por lado)",
                        tempo="3010",
                        rest_duration_seconds=90,
                        rest_note="V5: 90–120 s; el temporizador usa 90 s.",
                    ),
                    Exercise(
                        exercise_id="reverse-fly",
                        name="Vuelos Posteriores (Pájaros) Pecho Apoyado en Banco Inclinado",
                        description="Usa solo los mangos o discos livianos si los 20 kg impiden aislar el deltoides posterior sin tirones de cuello.",
                        set_count=3,
                        prescription="3 series × 12–15 reps",
                        target_reps="12–15",
                        tempo="2011",
                        rest_duration_seconds=60,
                        note="Tempo 2011: 1 s de pausa apretando arriba.",
                    ),
                ],
            ),
            CoreBlock(
                block_id="friday-core",
                title="Core rotacional: aislamiento de oblicuos",
                summary="Golpes rotacionales sentado en el suelo con los mangos de las mancuernas.",
                equipment="Mangos de mancuernas, colchoneta",
                exercises=[
                    Exercise(
                        exercise_id="ground-cross-punching",
                        name="Golpes Rotacionales Sentado en el Suelo (Ground-Based Cross Punching)",
                        description="Siéntate con las piernas estiradas y bien abiertas e inmóviles para anular la ayuda del tren inferior, forzando a tus oblicuos a generar y frenar todo el torque rotacional.",
                        set_count=3,
                        prescription="3 series × 20 golpes totales (10 por lado)",
                        target_reps="20 golpes totales (10 por lado)",
                        tempo=None,
                        rest_duration_seconds=60,
                        note="Sostén los mangos de las mancuernas.",
                    ),
                ],
            ),
        ],
    ),
    "saturday": CatalogDay(
        day_id="saturday",
        day_name="Sábado",
        focus="Descanso total",
        is_rest_day=True,
        description="Cero entrenamiento programado; hidratación, comida limpia y reposo hormonal y neuromuscular.",
        equipment=[],
        blocks=[],
    ),
    "sunday": CatalogDay(
        day_id="sunday",
        day_name="Domingo",
        focus="Descanso total",
        is_rest_day=True,
        description="Cero entrenamiento programado; hidratación, comida limpia y reposo hormonal y neuromuscular.",
        equipment=[],
        blocks=[],
    ),
}


def get_catalog_day(day_id: str) -> CatalogDay | None:
    return V5_CATALOG.get(day_id)


def get_catalog_summaries() -> list[DaySummary]:
    return [summarize_day(day) for day in V5_CATALOG.values()]
