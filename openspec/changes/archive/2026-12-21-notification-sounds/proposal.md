# Proposal

## Why

Hoy todos los avisos de Roundkeeper usan el sonido genérico de iOS. En la sesión lineal con guantes o soga en las manos hace falta distinguir sin mirar el teléfono cuándo arranca un round y cuándo quedan los últimos 10 segundos, como la campana de un ring y la matraca de madera (10-second clapper) que marca la cuenta final en un gimnasio de boxeo. Además, el sonido propio no está disponible de forma oficial en Expo Go, así que primero probamos una alternativa dentro de Expo Go con caída segura al sonido del sistema.

## What Changes

- Agregar dos audios WAV propios: una campana de boxeo para el inicio de cada round y una matraca de madera (clapper) para el aviso de los últimos 10 segundos de cada round.
- Instalar esos audios en `Library/Sounds` del contenedor de la app al iniciar o antes de programar avisos, para que las notificaciones locales de Expo Go puedan usarlos; si la instalación falla, usar el sonido del sistema.
- Programar una campana al inicio de cada round de la sesión lineal: en el primer round mediante un aviso de arranque y en los siguientes al terminar el descanso o la transición.
- Programar un aviso adicional 10 segundos antes de que termine cada round, agrupando los segmentos y estaciones que pertenecen al mismo round y omitiendo el aviso si el round dura 10 segundos o menos o si ese momento ya pasó.
- Mantener el límite de 64 notificaciones pendientes de iOS en todos los días del catálogo.
- Agregar en la pantalla de catálogo botones para probar la campana y la matraca de últimos 10 segundos, y un indicador de si los sonidos propios están disponibles o se está usando el sonido del sistema.
- Registrar los audios en la configuración del plugin `expo-notifications` para que un futuro build nativo los incluya sin cambios de código.
- Documentar en el README que el sonido propio en Expo Go es experimental, que depende de Silencio/Focus y de "Alert and system sounds", y que la alternativa oficial es un build de desarrollo.

## Capabilities

### New Capabilities

- `workout-alert-sounds`: audios propios de campana y matraca de últimos 10 segundos, instalación en `Library/Sounds`, disponibilidad y fallback, botones de prueba y límites de iOS.

### Modified Capabilities

- `workout-session-timer`: se agregan requisitos para la campana al inicio de cada round y el aviso de últimos 10 segundos de cada round de la sesión lineal.

## Impact

- Solo app móvil: `mobile/src/lib/notificationSchedule.ts`, `mobile/src/lib/notifications.ts`, un módulo nuevo para instalar y resolver sonidos, `mobile/App.tsx`, `mobile/src/components/CatalogScreen.tsx`, `mobile/app.json`, `mobile/package.json` (`expo-asset` y `expo-file-system`), `mobile/assets/sounds/`, `mobile/scripts/`, pruebas y `README.md`.
- El backend y el catálogo V5 no cambian.
- No hay push remoto, credenciales ni servicios externos.
- La validación final de que iOS reproduce los audios en Expo Go requiere probar en el iPhone 14; si no los reproduce, la app sigue funcionando con el sonido del sistema.
