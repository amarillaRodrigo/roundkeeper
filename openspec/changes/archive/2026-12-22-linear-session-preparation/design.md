# Design

## Context

La `linear_session` se construye en `CatalogDay.linear_session` (`backend/app/domain/catalog.py`) encadenando los bloques `rounds` y `circuit` e insertando transiciones de 60 s. La app consume esas fases tal cual y el calendario de avisos (`mobile/src/lib/notificationSchedule.ts`) programa una campana de arranque a 1 s solo si la primera fase es de trabajo. La pantalla de sesión cronometrada distingue "Transición" de "Descanso" por el prefijo de la etiqueta.

## Goals / Non-Goals

**Goals:**
- Dar 60 s de preparación antes del primer round para poder ponerse guantes o equiparse.
- Sonar la campana del primer round al vencer la preparación, no al tocar el botón.
- Mantener sin cambios el temporizador, el snapshot v2 y los totales de avisos por día.

**Non-Goals:**
- Agregar una preparación adicional entre bloques: las transiciones de 60 s ya cumplen esa función.
- Hacer la preparación configurable por día o por bloque.
- Cambiar la sesión de fuerza/core ni la pantalla de catálogo.

## Decisions

1. **La preparación es una fase más de la `linear_session`.** En el backend se agrega la constante `LINEAR_SESSION_PREPARATION_SECONDS = 60` y se antepone a `phases` una `CatalogPhase` de tipo `rest`, duración 60 s, sin guía y etiqueta `Preparación · Preparar <primer bloque>`. `LinearSession` expone `preparation_duration_seconds` y el resumen menciona los 60 s de preparación y los 60 s de transición. Motivo: la app, el calendario de avisos y las pruebas ya trabajan con fases; no hace falta una máquina de estados nueva ni un campo de tipo distinto.

2. **La campana se reubica sin tocar el calendario de avisos.** Al ser la primera fase de tipo `rest`, `buildTimedNotificationSchedule` no agrega la campana de arranque a 1 s; el límite de esa fase a los 60 s ya apunta a una fase de trabajo que inicia round, por lo que el aviso usa campana y el nombre del primer round. El total de avisos por día no cambia: se quita la campana de arranque y se suma el límite de la preparación.

3. **La UI muestra "Preparación" reutilizando la vista previa de descanso.** `TimedSessionScreen` detecta el prefijo `Preparación` y muestra esa etiqueta en lugar de "Descanso"; como la fase es de tipo `rest`, ya muestra la vista previa del siguiente trabajo (`findNextWorkPhase`), que es el Round 1. `DayScreen` muestra los 60 s de preparación junto a la duración total y las transiciones.

4. **Compatibilidad de sesiones guardadas.** El snapshot sigue en versión 2: las sesiones nuevas guardan la fase de preparación dentro de `phases` y las sesiones antiguas en curso siguen funcionando con sus fases previas.

## Risks / Trade-offs

- **Acoplamiento al prefijo de la etiqueta** → la pantalla distingue preparación y transición por el texto `Preparación` / `Transición`; se mantiene igual que el patrón existente de transición y se cubre con la etiqueta generada por el backend.
- **Sesiones ya iniciadas antes del cambio** → no tienen fase de preparación y seguirán arrancando directo hasta terminar; no se migran snapshots activos.
- **Duración total** → cada sesión lineal suma 60 s (por ejemplo, lunes pasa de 23:00 a 24:00); se refleja en `DayScreen` y en el README.
- **Avisos** → los totales se mantienen en 21, 50, 31, 49 y 24 por día, dentro del límite de iOS.
