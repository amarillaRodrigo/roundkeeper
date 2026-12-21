# Tasks

## 1. Audios propios e instalación

- [x] 1.1 Crear `mobile/scripts/generate_alert_sounds.py` y generar `mobile/assets/sounds/roundkeeper_bell.wav` y `mobile/assets/sounds/roundkeeper_ten_seconds.wav`; verificar con un comando de Python que ambos son WAV PCM mono de 44.1 kHz, duran menos de 30 s y tienen contenido distinto.
- [x] 1.2 Instalar `expo-asset` y `expo-file-system` con `npx expo install` y registrar los dos audios en el arreglo `sounds` del plugin `expo-notifications` de `mobile/app.json`; verificar con `npx tsc --noEmit` y que `app.json` sigue siendo JSON válido.
- [x] 1.3 Implementar `mobile/src/lib/notificationSounds.ts` con copia idempotente a `Library/Sounds`, caché de la instalación y fallback cuando falla; verificar con `npx tsc --noEmit` y con la prueba en el iPhone de la tarea 4.2.

## 2. Calendario de avisos

- [x] 2.1 Extender `mobile/src/lib/notificationSchedule.ts` con `AlertSound`, campana en el arranque y en cada inicio de round, agrupación de fases de trabajo por round y aviso de 10 segundos antes del fin de cada round con deduplicación; verificar con `npm run test:timer`.
- [x] 2.2 Actualizar y ampliar `mobile/scripts/notificationSchedule.test.mjs` para cubrir campana del primer round, campana tras descanso o transición, ausencia de campana en cambios de segmento/estación, aviso de 10 s en rounds con segmentos y en circuito, omisión en rounds de 10 s o menos, deduplicación y conteo total; verificar con `npm run test:timer`.
- [x] 2.3 Agregar `mobile/scripts/check_notification_limits.mjs` para contar los avisos de cada día V5 usando el calendario compilado y fallar si alguno supera 64; verificar con la API local encendida ejecutando `node scripts/check_notification_limits.mjs` y confirmar que martes y jueves quedan en 50 o menos.

## 3. Notificaciones, UI y documentación

- [x] 3.1 Actualizar `mobile/src/lib/notifications.ts` para resolver `bell` y `ten_seconds` a los archivos propios o a `default` según disponibilidad, instalar los sonidos antes de programar y aceptar el tipo de sonido en el aviso de prueba; verificar con `npx tsc --noEmit`.
- [x] 3.2 Actualizar `mobile/App.tsx` y `mobile/src/components/CatalogScreen.tsx` con el estado de disponibilidad, los botones "Probar campana (5 s)" y "Probar 10 s (5 s)" y el indicador de sonidos propios o sonido del sistema; verificar con `npx tsc --noEmit` y `npx expo export --platform ios --output-dir dist`.
- [x] 3.3 Actualizar `README.md` con los sonidos propios, los botones de prueba, el estado visible, el carácter experimental en Expo Go, el fallback, los límites de Silencio/Focus y "Alert and system sounds", y la alternativa de build nativo; verificar que el texto coincide con la app y que `openspec validate --all --strict` pasa.

## 4. Validación en iPhone 14 y cierre

- [x] 4.1 Correr `docker compose run --rm api python -m pytest -q`, `npm run test:timer`, `npx tsc --noEmit`, `npx expo export --platform ios --output-dir dist` y `openspec validate --all --strict`; confirmar que todo queda en verde.
- [x] 4.2 En el iPhone 14 con Expo Go, abrir el catálogo y comprobar el indicador de sonidos propios; tocar "Probar campana (5 s)" y "Probar 10 s (5 s)" con la pantalla bloqueada y la app en segundo plano; registrar si iOS reproduce los audios desde `Library/Sounds` o si cae al sonido del sistema, y actualizar el README con el resultado real.
- [x] 4.3 En el iPhone 14, ejecutar la sesión lineal del lunes o del martes y comprobar campana al inicio de cada round, aviso de 10 s una sola vez antes del fin de cada round (también en rounds con segmentos o estaciones), ausencia de duplicados, pausa/reanudación sin avisos vencidos y que el total de avisos no supera 64; registrar el resultado.
- [x] 4.4 Ajustar el timbre o la duración de los audios si la prueba en el iPhone muestra que la campana o la matraca no se distinguen bien; verificar regenerando los WAV y repitiendo las pruebas 4.2 y 4.3.

## Workflow follow-up

- Archivar el cambio cuando la validación en el iPhone esté confirmada.
- Pedir confirmación antes de hacer commit o push de este cambio.
