# Tasks

## 1. Modelos y fases del catálogo en Python

- [x] 1.1 Crear `backend/app/domain/catalog.py` con `PhaseGuide`, `GuideStep`, `CatalogPhase`, `RoundSpec`/`WorkSegment`, `StationSpec`, `Exercise`, bloques `rounds`, `circuit`, `weights`, `core`, `cardio` y `CatalogDay`; verificar con pruebas en `backend/tests/test_catalog_models.py` que rechazan datos inválidos y construyen fases correctas.
- [x] 1.2 Implementar los constructores de fases: rounds (segmentos de trabajo y descanso solo entre rounds), circuit (estaciones y descanso entre rounds) y cardio (expansión de repeticiones); verificar con pruebas conteos, duraciones y ausencia de descanso tras el último round.
- [x] 1.3 Transcribir en `backend/app/services/v5_catalog.py` los bloques de lunes a viernes y el descanso de sábado y domingo desde `ENTRENOS_V5.md`; verificar con `backend/tests/test_v5_catalog.py` los 7 días, los 4 bloques del lunes, ejercicios con series, tempo y descanso, y los valores por defecto de rangos (90 s, 3 series, 3 rounds, 25 min).

## 2. Guías de round y API del catálogo

- [x] 2.1 Cargar las guías de boxeo, soga y sombra desde `docs/boxeo_v5_rondas.md` en los datos del catálogo (secuencia de fichas, notación, defensa, pies, intensidad y foco); verificar con pruebas el lunes R2 y R3, el circuito del martes, la elíptica y la sombra del jueves, y que ninguna guía contiene "hacia afuera" ni "hacia adentro".
- [x] 2.2 Exponer `GET /workouts/catalog` y `GET /workouts/catalog/{day_id}` en `backend/app/main.py` con 404 para día inexistente y endpoints piloto intactos; verificar con `backend/tests/test_catalog_api.py` y `docker compose run --rm api python -m pytest` en verde.
- [x] 2.3 Documentar en `README.md` el catálogo, endpoints, valores por defecto y que el proyecto `nutri` es solo lectura; verificar que los comandos documentados funcionan.

## 3. Cliente y máquinas de estado en la app

- [x] 3.1 Agregar tipos y funciones `fetchCatalog` y `fetchCatalogDay` en `mobile/src/lib/catalog.ts` reutilizando la URL de `.env.local` y con manejo de errores; verificar con `npx tsc --noEmit`.
- [x] 3.2 Generalizar `mobile/src/lib/session.ts` a sesión cronometrada con fases y guías (`TimedSessionState`) y sesión de fuerza multi-ejercicio (`StrengthSessionState`); verificar con pruebas en `mobile/scripts/session.test.mjs` pausa/reanudación, última serie sin descanso, cambio de ejercicio y fin de sesión.
- [x] 3.3 Actualizar snapshot y almacenamiento a versión 2 (sesión cronometrada y de fuerza, descarte limpio de v1) e incluir los archivos nuevos en `test:timer`; verificar con `mobile/scripts/sessionSnapshot.test.mjs` y `npm run test:timer` en verde.

## 4. Avisos para el catálogo

- [x] 4.1 Generalizar `mobile/src/lib/notificationSchedule.ts` para programar avisos en cada límite de fase de bloques cronometrados y al vencer cada descanso de fuerza; verificar con pruebas en `mobile/scripts/notificationSchedule.test.mjs` la cantidad y las horas de aviso en circuito, sombra y fuerza.
- [x] 4.2 Integrar programación, cancelación y reprogramación de avisos en los manejadores de sesión (inicio, pausa, reanudación, fin y avance de serie); verificar con `npm run test:timer`, `npx tsc --noEmit` y `npx expo export --platform ios --output-dir dist`.

## 5. Pantallas del catálogo y ejecución

- [x] 5.1 Crear componentes de catálogo (lista de días, detalle de día con bloques y días de descanso sin botón) y conectar la navegación en `App.tsx`; verificar en Expo que lunes a domingo cargan desde la API y que la API caída muestra error.
- [x] 5.2 Crear la tarjeta de guía de round (fichas con nombre y número, notación secundaria, defensa, pies, intensidad y foco) y la pantalla de sesión cronometrada con descanso y vista previa del siguiente round; verificar que en la sombra del lunes la guía cambia al pasar de segmento.
- [x] 5.3 Crear la pantalla de sesión de fuerza/core (ejercicio, serie x de N, reps, tempo, botón Completar serie, descanso y avance de ejercicio) y reutilizar la sesión cronometrada para circuito y elíptica; verificar con `npx tsc --noEmit` y bundle iOS en verde.
- [x] 5.4 Restaurar la sesión activa al reabrir y manejar un snapshot v1; verificar en Expo Go que al reabrir un bloque se muestra la fase derivada del tiempo transcurrido.
- [x] 5.5 Actualizar `README.md` con el flujo de catálogo, ejecución por bloques y avisos; verificar que las instrucciones coinciden con la app.

## 6. Validación en iPhone 14

- [x] 6.1 Ejecutar en el iPhone 14 la sesión lineal del lunes (Double-End + transición de 60 s + sombra) visible, en segundo plano y con la pantalla bloqueada; comprobar guía legible, tiempo y fase correctos, avance automático y aviso con sonido.
- [x] 6.2 Ejecutar un bloque de fuerza con al menos dos series y descanso, y la sesión lineal del martes con circuito y cambio de estación; comprobar progresión de series/ejercicios, transición entre bloques y avisos.
- [x] 6.3 Correr todas las pruebas de Python y TypeScript, `npx tsc --noEmit`, bundle iOS y `openspec validate --strict`; actualizar el README con los resultados reales.

## 7. Sesión lineal y elíptica informativa

- [x] 7.1 Exponer `CatalogDay.linear_session` en Python encadenando en orden los bloques `rounds` y `circuit` (sin `cardio`) con transiciones de 60 s; verificar con `test_catalog_models.py`, `test_v5_catalog.py` y `test_catalog_api.py`.
- [x] 7.2 Agrupar los bloques cronometrados en una tarjeta "Sesión lineal" con un solo botón en `DayScreen` y mostrar la elíptica como bloque informativo sin botón; verificar con `npx tsc --noEmit` y bundle iOS.
- [x] 7.3 Iniciar la sesión lineal desde `App.tsx` con todas las fases encadenadas, etiqueta "Transición" en los descansos entre bloques y aviso "Sesión completada." al final; verificar con `npm run test:timer` y `npx tsc --noEmit`.
- [x] 7.4 Actualizar README y artefactos OpenSpec con la sesión lineal, la elíptica informativa y los avisos; verificar con `openspec validate --all --strict`.

## Workflow follow-up

- Archivar el cambio cuando la validación en el iPhone esté confirmada.
