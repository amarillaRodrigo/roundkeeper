# Proposal

## Why

Al iniciar la sesión lineal, el primer round arranca de inmediato y la campana suena 1 s después de tocar el botón. Si el primer bloque usa guantes (por ejemplo, el Double-End Bag del lunes), no hay tiempo para equiparse ni ubicarse antes de que empiece el trabajo.

## What Changes

- Agregar una fase de **Preparación** de 60 s al comienzo de la sesión lineal de cada día con bloques cronometrados, antes del primer round.
- Exponer `preparation_duration_seconds` en `linear_session` y reflejar la preparación en el resumen de la sesión.
- Mostrar en la app la fase "Preparación" con cuenta regresiva y la vista previa del primer round; la campana del primer round suena al vencer la preparación.
- Mantener las transiciones de 60 s entre bloques sin cambios y sin agregar una segunda preparación.
- Mantener los totales de avisos por debajo del límite de iOS: la campana de arranque a 1 s se reemplaza por la campana al vencer la preparación, así que el total por día no aumenta.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `workout-catalog`: la `linear_session` comienza con una fase de preparación de 60 s y expone `preparation_duration_seconds`.
- `workout-session-timer`: se agrega el requisito de preparación inicial de 60 s y se ajusta la campana del primer round para que suene al vencer esa preparación.

## Impact

- Backend: `backend/app/domain/catalog.py`, pruebas de dominio, catálogo y API.
- App móvil: `mobile/src/lib/workoutTypes.ts`, `mobile/src/components/TimedSessionScreen.tsx`, `mobile/src/components/DayScreen.tsx`, pruebas del calendario de avisos.
- Documentación: `README.md`.
- Sin cambios de dependencias, credenciales ni servicios externos.
