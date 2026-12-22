# Product

<!-- impeccable:product-schema 1 -->

## Platform

ios

> App Expo / React Native validada en iPhone con Expo Go; el proyecto conserva configuración de Android, pero el uso y las pruebas reales son en iOS.

## Users

Persona que sigue la rutina de boxeo y fuerza V5 de lunes a viernes, muchas veces con el teléfono apoyado a un costado, con guantes o las manos ocupadas, y que necesita ver de un vistazo el tiempo, la fase y la guía del round sin tocar la pantalla entre rounds. (Inferido del flujo actual y del README del repositorio).

## Product Purpose

Roundkeeper guía una sesión de entrenamiento desde el catálogo semanal hasta el último round: elige el día, muestra los bloques disponibles, ejecuta el entrenamiento cronometrado con preparación, transiciones y avance automático, o los bloques de fuerza/core con series y descansos manuales, y avisa con sonido y notificaciones locales cuando cambia cada fase. El éxito es que el usuario pueda entrenar sin mirar fijamente la pantalla y sin perderse entre rounds.

## Positioning

El entrenamiento completo del día se encadena en una sola sesión automática: 60 s de preparación, rounds, estaciones, descansos y transiciones de 60 s entre bloques, con vista previa del siguiente round y avisos locales programados por adelantado. La fuerza y el core quedan como bloques manuales separados; la bici elíptica es solo informativa.

## Operating Context

- El catálogo (lunes a domingo) llega desde la API local (`GET /workouts/catalog` y `GET /workouts/catalog/{day_id}`).
- La sesión activa se guarda localmente en el teléfono y se restaura al reabrir la app; no hay cuentas ni sincronización.
- El temporizador se calcula siempre con marcas de tiempo (`Date.now()`), nunca contando intervalos.
- Los avisos son notificaciones locales de iOS con campana de boxeo al iniciar cada round y matraca en los últimos 10 segundos; en Expo Go los sonidos propios son experimentales y caen al sonido del sistema si no están disponibles.
- El usuario entrena en un espacio cerrado o de noche, con el teléfono a distancia de lectura y las manos ocupadas.

## Capabilities and Constraints

- Catálogo V5 completo (lunes a domingo) con foco, duración estimada, equipamiento y bloques.
- Entrenamiento cronometrado con preparación de 60 s, transiciones de 60 s, guía de round, vista previa del siguiente round, pausa/reanudar y terminar.
- Bloques de fuerza y core con series, repeticiones objetivo, tempo, descripción y descanso; la última serie del último ejercicio cierra el bloque.
- Bici elíptica informativa, sin botón de inicio.
- Notificaciones locales y sonidos propios sin controles de prueba visibles en la UI.
- Límite de 64 notificaciones locales de iOS respetado por sesión (máximo actual: 50 el martes).
- Sin dependencias de UI externas: React Native con componentes propios y Expo Go.

## Brand Commitments

- Nombre: **Roundkeeper**.
- Voz en español rioplatense, directa, sin palabras técnicas ni jerga de desarrollador en la UI.
- Paleta vinculante aportada por el usuario, inspirada en una arena de boxeo de noche (Barclays Center): azul petróleo de la lona (`#2A7289`, `#1E5C70`, `#133F4F`), rojo carmesí (`#8F2426`, `#6B1B1D`), amarillo ocre (`#C9A732`), blanco roto (`#D2D0C8`), celeste pálido (`#6AAEB8`), grises cemento (`#4E4F4B`, `#2D2E2C`), negro profundo (`#111214`) y bronce (`#8C5A3C`).

## Evidence on Hand

- Catálogo y textos de bloques en `backend/app/domain/catalog.py`.
- Especificaciones vigentes en `openspec/specs/workout-catalog/spec.md` y `openspec/specs/workout-session-timer/spec.md`.
- Pruebas: `npm run test:timer` en `mobile/` (28 pruebas) y `pytest` en `backend/`.

## Product Principles

1. **Entrenar sin tocar el teléfono**: entre rounds y transiciones todo avanza solo; los controles manuales son pocos y grandes.
2. **Legible de un vistazo**: tiempo, fase y siguiente paso se entienden a distancia y con las manos ocupadas.
3. **La sesión es del usuario**: el estado vive en el teléfono, sin cuentas ni fricción.
4. **Avisos que acompañan**: campana, matraca y notificaciones locales al servicio de la fase, sin depender de la pantalla encendida.

## Accessibility & Inclusion

- Contraste mínimo AA (4.5:1 en texto normal, 3:1 en texto grande) sobre las superficies de la identidad.
- Áreas táctiles de al menos 44×44 pt; los botones principales miden 56 pt de alto.
- El estado de fase y de pausa nunca depende solo del color: siempre hay una etiqueta escrita.
- El temporizador usa cifras tabulares para que el ancho no baile al cambiar los segundos.
