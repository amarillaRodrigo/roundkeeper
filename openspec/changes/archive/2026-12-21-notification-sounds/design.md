# Design

## Context

Ver `proposal.md` para la motivación. Hoy `mobile/src/lib/notifications.ts` programa todos los avisos con `sound: "default"` y `mobile/src/lib/notificationSchedule.ts` genera un aviso por límite de fase (y uno por descanso de fuerza). La sesión lineal tiene entre 14 y 39 fases según el día y usa `TimerPhase`, que incluye `kind`, `label`, `duration_seconds` y `round_number`.

Expo Go no aplica el plugin de configuración `expo-notifications` ni incluye archivos de sonido propios en su bundle. Las notificaciones locales sí funcionan. iOS busca los sonidos de notificación en el bundle principal y en `Library/Sounds` del contenedor de la app. `expo-asset` y `expo-file-system` ya están instalados como dependencias transitivas de Expo SDK 58, pero hay que declararlos como dependencias directas para importarlos.

## Goals / Non-Goals

**Goals:**
- Que la sesión lineal avise con una campana el inicio de cada round y con una matraca de madera al entrar en los últimos 10 segundos de cada round.
- Que los sonidos propios funcionen en Expo Go si iOS los reproduce desde `Library/Sounds`, con caída limpia al sonido del sistema.
- Mantener el total de notificaciones programadas en 64 o menos por sesión y cubrir el cálculo con pruebas puras.
- Dejar los audios registrados en `app.json` para que un futuro build nativo los incluya sin cambios de código.

**Non-Goals:**
- Crear un build de desarrollo o configurar EAS/credenciales de Apple en este cambio.
- Personalizar canales de notificación de Android.
- Reproducir audio en segundo plano con `expo-audio` o mantener la app despierta.
- Agregar sonidos propios al fin de descansos de fuerza, al inicio de descansos o al fin de sesión.
- Cambiar el flujo de permisos, el temporizador o la UI más allá de los botones de prueba y el indicador de disponibilidad.

## Decisions

1. **Audios WAV generados con un script sin dependencias externas.** Se agregan `mobile/assets/sounds/roundkeeper_bell.wav` (campana de boxeo, alrededor de 2 a 2,5 s) y `mobile/assets/sounds/roundkeeper_ten_seconds.wav` (matraca o clapper de madera de 1 s, con una ráfaga de clacks secos a unos 12 por segundo, que suena al entrar en los últimos 10 segundos del round), ambos WAV PCM de 16 bits, mono, 44,1 kHz. Se generan con `mobile/scripts/generate_alert_sounds.py` usando solo la biblioteca estándar de Python (`wave`, `math`, `struct`), para poder ajustar el timbre y regenerarlos. Alternativa descartada: MP3/M4A, que iOS no acepta como sonido de notificación; AIFF o CAF son válidos pero WAV es más simple de generar y verificar. Se eligió una ráfaga corta de matraca, como el clapper de madera de un gimnasio de boxeo, en lugar de una alarma o bocina: se distingue claramente de la campana y avisa sin sonar durante toda la cuenta final (una matraca de 10 s resultaba demasiado larga en la prueba en el iPhone).

2. **Instalación en `Library/Sounds` al vuelo.** Un módulo nuevo `mobile/src/lib/notificationSounds.ts` expone una función idempotente que:
   - Resuelve cada audio con `Asset.fromModule(require("../../assets/sounds/...")).downloadAsync()`.
   - Calcula el directorio `Library/Sounds` a partir del contenedor de la app (`Paths.document` o `FileSystem.documentDirectory`, subiendo de `Documents` a `Library/Sounds`), sin escribir una ruta absoluta fija.
   - Crea el directorio si falta y copia el audio si el destino no existe o si su tamaño no coincide con el audio actual (así se recogen los WAV regenerados).
   - Guarda una única promesa en memoria para no repetir la instalación y devuelve si los sonidos propios quedaron disponibles.

   Motivo: Expo Go no puede usar el plugin `sounds`, pero iOS documenta `Library/Sounds` como ruta de búsqueda de sonidos de notificación. Alternativas descartadas: build nativo con EAS (queda como alternativa oficial documentada), sonido del sistema únicamente (no cumple el pedido) y `expo-audio` (solo funciona con la app en primer plano).

3. **El calendario puro decide el tipo de sonido.** `mobile/src/lib/notificationSchedule.ts` define `AlertSound = "bell" | "ten_seconds" | "default"` y agrega `sound` a cada `NotificationScheduleItem`. `buildTimedNotificationSchedule`:
   - Agrupa las fases `work` consecutivas con el mismo `round_number` dentro de un bloque para obtener el inicio y el fin de cada round; un descanso o transición cierra el grupo. Esto contempla rounds con varios segmentos (sombra) y rounds con varias estaciones (circuito).
   - Agrega un aviso de arranque con `bell` en `startedAtMs + 1000` si la primera fase es de trabajo, con el label del primer round.
   - Mantiene un aviso por límite de fase y le asigna `bell` cuando la fase siguiente es el primer trabajo de un round; en el resto usa `default`.
   - Agrega un aviso con `ten_seconds` (sonido de matraca) en `finDelRound - 10 s` para cada round que dure más de 10 s, con el texto `Quedan 10 segundos · Round N` (o `Quedan 10 segundos` si no hay número). Si coincide con un límite de fase, se conserva el aviso de 10 s y se omite el duplicado.
   - No cambia el modelo de sesión: al pausar y reanudar se sigue reconstruyendo el calendario con `startedAtMs` desplazado y `scheduleWorkoutNotifications` filtra los avisos cuya hora ya pasó.

   Motivo: la lógica queda testeable con Node sin módulos nativos y el backend no cambia. Alternativa descartada: un aviso de 10 s por cada fase de trabajo; en el martes serían 30 avisos extra (69 en total, por encima de 64) y sonaría en cada cambio de estación en lugar de solo al final del round.

4. **Resolución de sonidos en la capa de notificaciones.** `mobile/src/lib/notifications.ts` mapea `bell` a `roundkeeper_bell.wav`, `ten_seconds` a `roundkeeper_ten_seconds.wav` y `default` a `"default"`. Antes de programar, espera la instalación de sonidos; si no están disponibles, usa `"default"` para todos. `scheduleTestNotification(tipo)` programa un aviso a los 5 s con el sonido correspondiente y un texto de prueba. La app guarda el resultado de la instalación para mostrar el estado en el catálogo.

5. **Botones de prueba y estado visible.** `CatalogScreen` recibe `customSoundsAvailable` y dos callbacks (`onTestBell`, `onTestTenSeconds`), reemplaza el botón único de prueba por "Probar campana (5 s)" y "Probar 10 s (5 s)" y muestra "Sonidos propios disponibles" o "Usando sonido del sistema". Esto permite validar el spike en el iPhone sin iniciar una sesión.

6. **Configuración nativa preparada.** Se agregan `./assets/sounds/roundkeeper_bell.wav` y `./assets/sounds/roundkeeper_ten_seconds.wav` al arreglo `sounds` del plugin `expo-notifications` en `mobile/app.json`. En Expo Go se ignora; en un build nativo los archivos quedan en el bundle. También se instalan `expo-asset` y `expo-file-system` con `npx expo install` para declararlos como dependencias directas.

## Risks / Trade-offs

- **iOS puede no reproducir los audios desde `Library/Sounds` en Expo Go** → el spike se valida temprano en el iPhone 14 con los botones de prueba; si no funciona, la app usa `default` y se documenta. El plugin `sounds` ya queda configurado para un futuro build nativo.
- **`expo-notifications` registra un error de consola si el sonido no está en el bundle principal** (su validación nativa solo mira `Bundle.main`, no `Library/Sounds`) → es esperable en Expo Go; se verifica que no bloquee la programación ni muestre un error rojo y se documenta si aparece.
- **La ruta de `Library/Sounds` dentro de Expo Go puede variar** → se deriva del directorio de documentos de la app en tiempo de ejecución, no de una ruta fija; si la copia falla, se usa el sonido del sistema.
- **El aviso de arranque en `startedAtMs + 1 s` puede quedar en el pasado si la programación tarda más de 1 s** → se prueba en el iPhone; si se observa, se ajusta el margen o se acepta que solo el primer round pierda la campana.
- **La matraca ya entregada no se puede cortar** → si se pausa la sesión justo cuando la matraca empieza a sonar, iOS no permite cortar el sonido de una notificación ya entregada: la ráfaga de 1 s puede terminar de sonar; se documenta en el README. Todos los audios duran menos de 30 s, el máximo de iOS.
- **Exceso de avisos o sonidos molestos** → el máximo es 50 avisos (martes y jueves) y las pruebas verifican el límite de 64; el aviso de 10 s es uno por round, no por segmento.
- **Silencio, Focus o "Alert and system sounds" desactivado suprimen el sonido** → no se evade; se documenta en el README.
- **El timbre sintetizado puede no gustar** → el script permite regenerar los WAV y el usuario los escucha con los botones de prueba antes de ajustar.

## Migration Plan

No hay migración de datos ni cambios de backend. El cambio se puede revertir quitando los audios, el módulo de instalación, los cambios de calendario/notificaciones/UI y las dependencias nuevas. Los snapshots locales de sesión no cambian.
