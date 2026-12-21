# Proposal

## Why

Los temporizadores actuales dependen de que la interfaz permanezca activa; al dejar la app para contestar un mensaje, iOS puede suspender el conteo y el aviso se retrasa. Antes de trasladar toda la semana V5, necesitamos validar en el iPhone 14 el comportamiento del temporizador y de sus avisos locales, porque el audio sin mirar la pantalla es el diferencial principal de Roundkeeper.

## What Changes

- Añadir una prueba vertical de temporizador para una secuencia de rounds de boxeo y un descanso de pesas tomados de la rutina V5.
- Modelar y validar en Python las fases y duraciones de la sesión, y exponer el plan a la app mediante la API local existente.
- Añadir una app Expo mínima que muestre la fase y el tiempo restante, y programe/cancele notificaciones locales al iniciar, pausar, reanudar o terminar una sesión.
- Recuperar la fase y el tiempo correctos al volver a la app, calculándolos desde marcas de tiempo en vez de asumir que un intervalo de JavaScript continúa activo en segundo plano.
- Probar el aviso con la app en segundo plano y con reproducción de video o audio; registrar el resultado y las limitaciones de permisos, Silencio y Focus de iOS.
- Mantener la ejecución local por Wi-Fi y Docker; no desplegar ni publicar la app.

Fuera de alcance: migrar el catálogo completo de cinco días V5, historial persistente, edición de rutinas, cuentas, nutrición, IA y recompensas. Esos temas podrán ser cambios OpenSpec posteriores.

## Capabilities

### New Capabilities
- `workout-session-timer`: ejecución de fases de trabajo y descanso en una sesión de entrenamiento, con recuperación de estado y avisos locales en iOS.

### Modified Capabilities
- Ninguna.

## Impact

- Backend FastAPI/Python: modelos, validación y endpoint del plan piloto; pruebas de la secuencia temporal.
- App Expo/React Native/TypeScript: pantalla mínima de sesión, estado local y programación de notificaciones.
- Configuración iOS y permisos de notificación; las pruebas de sonido en segundo plano requieren el iPhone 14.
- Docker Compose y README para la ejecución local. No se requieren claves ni servicios remotos.
- Datos de referencia: `ENTRENOS_V5.md` y `WEEK_ROUTINES` en `D:\programacion\nutri`; ese repositorio se mantiene de solo lectura.
