# Proposal

## Why

El piloto validó en el iPhone 14 el temporizador por marcas de tiempo, la persistencia local y los avisos locales con sonido, pero la app solo ejecuta dos planes de prueba. La rutina vigente es el esqueleto V5 de 5 días (`ENTRENOS_V5.md`), con bloques de fuerza, soga, Double-End Bag, sombra, circuito metabólico, elíptica y core. Además, las descripciones de rounds de la app anterior eran párrafos ambiguos y con notación compacta difícil de leer (por ejemplo, "1-1-2" o "esquive hacia afuera" para guardia ortodoxa).

Este cambio traslada el catálogo V5 completo y define descripciones de round explícitas para guardia ortodoxa, con golpes con nombre, dirección de esquivas y pivotes, y guía visible durante el entrenamiento.

## What Changes

- Catálogo V5 completo en la API: lunes a viernes con todos sus bloques (fuerza, boxeo/soga/sombra, circuito, elíptica, core) y sábado/domingo como descanso, transcrito de `ENTRENOS_V5.md` sin modificar el proyecto original.
- Endpoints nuevos `GET /workouts/catalog` (resumen de días) y `GET /workouts/catalog/{day_id}` (día con bloques, ejercicios, rounds y fases), con validación y pruebas en Python. Los endpoints piloto existentes se mantienen.
- Descripciones de round estructuradas: título, secuencia de golpes y movimientos con nombre y número (Jab 1, Cruzado 2, Slip a tu derecha, etc.), notación compacta como texto secundario, defensa, pies/salida, intensidad y foco. Se aplica el glosario acordado en `docs/boxeo_v5_rondas.md`: derecha/izquierda son siempre del usuario y se eliminan frases ambiguas como "hacia afuera".
- La app muestra un selector de día; los bloques cronometrados de soga, boxeo, sombra y circuito se encadenan en una sola **sesión lineal** con 60 s de transición entre bloques y un único botón de inicio, para no tener que tocar el teléfono con guantes o soga en las manos. La fuerza y el core se inician por separado porque ahí sí se marcan series. La elíptica se muestra como bloque informativo, sin temporizador ni botón de inicio.
- Bloques cronometrados (rounds de boxeo/soga/sombra y circuito por estaciones) con fases de trabajo y descanso, guía del round activo, vista previa del siguiente round en el descanso, transiciones de 60 s entre bloques y avisos locales en todas las transiciones. La elíptica conserva su estructura (10 ciclos de 30/30 s + 15 min Z2) solo como información.
- Bloques de fuerza y core con lista de ejercicios, series, reps, tempo y descanso; "Completar serie" inicia el descanso y al terminar avanza a la serie o ejercicio siguiente, con avisos locales.
- Sesión activa persistida localmente (nueva versión de snapshot) y restaurada al reabrir Expo Go.
- README actualizado con catálogo, endpoints, valores por defecto para rangos de V5 y flujo de prueba.

## Capabilities

### New Capabilities

- `workout-catalog`: catálogo V5 completo por día y bloque, descripciones de round explícitas y legibles para guardia ortodoxa, y navegación de días/bloques en la app.

### Modified Capabilities

- `workout-session-timer`: el temporizador deja de limitarse a los planes piloto y ejecuta bloques del catálogo con guía de round, estaciones/segmentos, progresión de series y ejercicios, y avisos para todas las transiciones.

## Impact

- `backend/app/domain/`: modelos del catálogo (días, bloques, guías de round, ejercicios) y constructores de fases.
- `backend/app/services/`: datos V5 de lunes a viernes y fin de semana.
- `backend/app/main.py`: endpoints `/workouts/catalog` y `/workouts/catalog/{day_id}`; se conservan los pilotos.
- `backend/tests/`: pruebas de modelos, datos del catálogo y API.
- `mobile/src/lib/`: cliente API, máquinas de estado de sesión para bloques cronometrados y de pesas/core, snapshot y programación de avisos.
- `mobile/App.tsx`: navegación mínima de catálogo, detalle de día y ejecución de bloques; sigue siendo una pantalla técnica hasta el rediseño visual.
- `docs/boxeo_v5_rondas.md`: referencia de las descripciones acordadas.
- `README.md`: documentación de uso y valores por defecto.
- Sin nuevas dependencias, credenciales, servicios remotos ni cambios en `D:\programacion\nutri`.
