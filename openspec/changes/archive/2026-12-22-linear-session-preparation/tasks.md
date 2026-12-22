# Tasks

## 1. Catálogo y API

- [x] 1.1 Agregar `LINEAR_SESSION_PREPARATION_SECONDS = 60`, el campo `preparation_duration_seconds` en `LinearSession` y la fase inicial `Preparación · Preparar <primer bloque>` en `CatalogDay.linear_session`, actualizando el resumen de la sesión.
- [x] 1.2 Actualizar las pruebas de dominio, catálogo y API (`test_catalog_models.py`, `test_v5_catalog.py`, `test_catalog_api.py`) con la preparación inicial, las duraciones totales y el nuevo campo; verificar con `docker compose run --rm api python -m pytest`.

## 2. App móvil, avisos y documentación

- [x] 2.1 Actualizar `workoutTypes.ts`, `TimedSessionScreen.tsx` y `DayScreen.tsx` para mostrar "Preparación" con la vista previa del Round 1 y los 60 s de preparación en la tarjeta de la sesión lineal.
- [x] 2.2 Agregar en `notificationSchedule.test.mjs` la prueba de que la campana del primer round suena al vencer la preparación (a los 60 s) y no a 1 s; verificar con `npm run test:timer` y `npx tsc --noEmit`.
- [x] 2.3 Actualizar `README.md` con la preparación inicial de 60 s, la campana al vencer la preparación y los resultados de verificación; comprobar `node scripts/check_notification_limits.mjs` contra la API local.

## 3. Validación en iPhone 14 y cierre

- [x] 3.1 En el iPhone 14 con Expo Go, iniciar la sesión lineal del lunes y comprobar que muestra "Preparación" con 60 s y la vista previa del Round 1, que la campana suena al vencer la preparación y que el Round 1 empieza solo.
- [x] 3.2 Probar pausa/reanudación durante la preparación y confirmar que el tiempo restante se conserva y la campana no se adelanta ni se duplica.
- [x] 3.3 Archivar el cambio cuando la validación en el iPhone esté confirmada y pedir confirmación antes de commit o push.
