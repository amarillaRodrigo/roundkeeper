# Design

## Context

Ver `proposal.md` para la motivación. El piloto dejó una API FastAPI sin base de datos con dos planes (`v5-monday-double-end`, `v5-monday-incline-press`), un temporizador en TypeScript basado en marcas de tiempo (`calculateProgress`), persistencia local con AsyncStorage y avisos locales con `expo-notifications`. La app actual es una sola pantalla técnica en `App.tsx`. Las rutinas V5 viven en `D:\programacion\nutri\ENTRENOS_V5.md` (solo lectura) y las descripciones de round acordadas en `docs/boxeo_v5_rondas.md`.

## Goals / Non-Goals

**Goals:**
- Trasladar los 5 días V5 completos a un catálogo validado en Python, con una sesión lineal que encadena los bloques cronometrados y bloques manuales separados para fuerza y core.
- Hacer que la guía del round sea inequívoca para guardia ortodoxa: golpes con nombre y número, defensa, pies, intensidad y foco.
- Reutilizar el temporizador por marcas de tiempo y el sistema de avisos ya validado en el iPhone.
- Mantener pruebas automáticas de datos, fases y máquinas de estado.

**Non-Goals:**
- Rediseño visual final (se hará después con la skill `impeccable`); esta entrega mantiene una UI técnica legible.
- Historial de entrenamientos, edición de rutinas, sincronización en la nube, push remoto o audio nativo.
- Ejecutar fuerza o core dentro de la sesión lineal, o cronometrar la elíptica: fuerza/core necesita marcar series y la elíptica es solo informativa.

## Decisions

1. **Catálogo estático validado en Python, sin base de datos.** Los datos V5 se transcriben en `backend/app/services/v5_catalog.py` usando modelos Pydantic en `backend/app/domain/catalog.py`. La API expone `GET /workouts/catalog` (resumen de 7 días) y `GET /workouts/catalog/{day_id}` (día completo con bloques). Los endpoints piloto se conservan sin cambios. Una base de datos no aporta valor y complicaría el despliegue local.

2. **Fases planas calculadas por el backend para bloques cronometrados.** Los bloques `rounds` (boxeo, soga, sombra), `circuit` y `cardio` devuelven `phases` con `kind` (`work`/`rest`), `label`, `duration_seconds`, `round_number` y una `guide` opcional en las fases de trabajo. La app consume esas fases con el mismo `calculateProgress` del piloto, sin lógica de negocio duplicada. Los segmentos de un round (por ejemplo, mangos 60 s + sin peso 120 s) son fases de trabajo consecutivas sin descanso intermedio; el descanso solo va entre rounds, no después del último.

   **Sesión lineal:** `CatalogDay.linear_session` encadena en orden todos los bloques `rounds` y `circuit` del día (excluye `cardio`) e inserta una fase `rest` de 60 s con etiqueta `Transición · Preparar <siguiente bloque>` entre bloques consecutivos. La sesión lineal se inicia con un solo botón y avanza sola de round, segmento, estación y bloque, para no tocar el teléfono con guantes o soga. La fuerza y el core siguen siendo bloques manuales separados. La elíptica (`cardio`) queda como bloque informativo con su estructura visible y sin botón de inicio. En un día sin bloques `rounds`/`circuit`, `linear_session` es nula.

3. **Guía estructurada única para todos los trabajos.** `PhaseGuide` contiene `title`, `steps` (fichas con `kind`: `punch`/`move`/`exercise`, `code` y `label`), `notation`, `defense`, `footwork`, `intensity`, `focus` y `description`. La UI muestra las fichas con nombre y número (`Jab (1)`, `Cruzado (2)`, `Slip a tu derecha`) y deja la notación compacta como texto secundario. El glosario y las direcciones se fijan en los datos: derecha/izquierda son del usuario y se prohíben frases como "hacia afuera".

4. **Bloques de fuerza y core con progresión manual de series.** Los bloques `weights` y `core` comparten forma: ejercicios con `set_count`, `prescription` (texto original de V5), `target_reps`, `tempo`, `rest_duration_seconds` y notas. La app mantiene `exerciseIndex`, `completedSets` y estado `working-set`/`resting`/`paused`/`complete`/`ended`. Completar una serie que no es la última del bloque inicia el descanso; al vencer, pasa a la serie siguiente o al ejercicio siguiente. La última serie del último ejercicio completa la sesión sin descanso. Los rangos de V5 conservan su texto y usan estos valores por defecto: descansos 90–120 s → 90 s; viernes A1 3–4 series → 3; viernes soga 2–3 rounds → 3; jueves elíptica 25–30 min → 25 min (1500 s).

5. **Sesión de catálogo genérica y snapshot v2.** `session.ts` generaliza la sesión cronometrada (`TimedSessionState` con fases y guías) y la sesión de fuerza (`StrengthSessionState` con ejercicios). El snapshot pasa a versión 2 con `timedSession` y `strengthSession`; un snapshot v1 del piloto se descarta sin error. Se conserva la clave local actual y la lógica de pausa que desplaza `startedAtMs` o conserva `remainingRestMs`.

6. **Avisos generalizados.** Se reutiliza `notifications.ts` (`scheduleWorkoutNotifications`, `cancelWorkoutNotifications`, permiso y aviso de prueba). Para la sesión lineal se programa un aviso en cada límite de fase (cambio de estación, segmento, round, descanso o transición) con el label de la fase siguiente; para fuerza/core, un aviso al vencer cada descanso. Al pausar o terminar se cancelan todos los avisos de la sesión y al reanudar se reprograman. La sesión lineal tiene como máximo 39 avisos (martes y jueves), por debajo del límite de 64 notificaciones pendientes de iOS.

7. **Navegación mínima con componentes separados.** `App.tsx` maneja el estado de pantalla (`catalog`, `day`, sesión activa) y se apoya en componentes en `mobile/src/components/`: lista de días, detalle de día, tarjeta de guía de round, ejecución cronometrada y ejecución de fuerza. En el detalle del día, los bloques cronometrados se agrupan en una tarjeta "Sesión lineal" con un solo botón, la elíptica aparece como tarjeta informativa sin botón y fuerza/core mantienen su botón "Iniciar bloque". Si hay una sesión activa restaurada, se muestra directamente. El botón "Probar aviso local (5 s)" y el estado de la API se mantienen accesibles.

## Risks / Trade-offs

- **Error de transcripción de V5** → pruebas de estructura, duraciones, conteos y rounds concretos (lunes R2, circuito del martes, elíptica, sombra del jueves), además de revisión contra `ENTRENOS_V5.md`.
- **Guías ambiguas o demasiado largas en pantalla** → pruebas que prohíben "hacia afuera"/"hacia adentro" y fichas cortas con nombre y número; el texto completo queda en `docs/boxeo_v5_rondas.md`.
- **Snapshot más grande al incluir fases y guías** → es de pocos KB y AsyncStorage lo soporta; se valida en pruebas de serialización.
- **Avisos numerosos en la sesión lineal (martes y jueves: 39 avisos)** → se programan por fase con sonido estándar; el usuario puede pausar o terminar y se cancelan todos. iOS puede retrasar avisos según Focus/Silencio, como ya se documentó.
- **Rangos de V5 con valores por defecto** → se muestran el texto original y el valor usado por el temporizador, y se documentan en README.

## Migration Plan

No hay despliegue ni migración de datos. Se agregan endpoints y se reemplaza la pantalla técnica por el catálogo. Un snapshot v1 existente en el teléfono se ignora y se limpia al abrir la app. Los endpoints piloto siguen disponibles para no romper pruebas existentes.

## Open Questions

Ninguna que bloquee la implementación; los valores por defecto de rangos quedan documentados y son fáciles de ajustar en los datos.
