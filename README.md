# Roundkeeper

Aplicación personal de entrenamiento para iPhone, basada en las rutinas V5 de pesas y boxeo. El objetivo es consultar las rutinas, seguir los descansos y recibir avisos sonoros durante la sesión.

## Estado

Entrega actual: API de Python con el **catálogo completo V5** (lunes a domingo, por bloques) y la app Expo/React Native que permite elegir un día, ejecutar el **entrenamiento** (soga, Double-End, sombra y circuito encadenados, con 60 s de preparación antes del primer round, 60 s de transición entre bloques y avance automático sin marcar rounds) o los bloques de fuerza/core con series y descansos, ver la guía de cada round y recibir avisos locales con sonido. El entrenamiento usa **sonidos propios** (campana de boxeo al inicio de cada round y matraca de madera al entrar en los últimos 10 segundos de cada round), experimentales en Expo Go y con caída al sonido del sistema. La Bici elíptica se muestra como bloque informativo, sin temporizador. La sesión activa se guarda localmente en el teléfono y se restaura al reabrir Expo Go.

- Validado en iPhone 14: el piloto anterior (avisos locales, pantalla bloqueada, pausa/reanudación).
- Validado en iPhone 14: el recorrido completo del catálogo V5 (tareas 6.1 y 6.2 de `v5-full-catalog`), los sonidos propios en Expo Go (tareas 4.2 a 4.4 de `notification-sounds`) y la pausa/reanudación durante la preparación de 60 s (tarea 3.2 de `linear-session-preparation`).
- La interfaz usa la identidad visual **La lona de noche** (arena oscura, panel de lona azul petróleo para el temporizador y carmesí para la acción). Los tokens y reglas viven en `DESIGN.md`; la verdad del producto, en `PRODUCT.md`.

## Stack

- **API:** Python + FastAPI.
- **App móvil:** Expo + React Native + TypeScript.
- **Ejecución local:** Docker Compose para la API; desarrollo de la app desde Expo.

La API local no necesita claves ni credenciales en esta etapa. No guardes secretos en el repositorio. La configuración local opcional vive en `.env`, archivo ignorado por Git; `.env.example` contiene únicamente valores no sensibles.

## Identidad visual

La app usa un tema oscuro fijo llamado **La lona de noche**, inspirado en una arena de boxeo:

- **Fondo:** negro arena `#111214`; tarjetas `#1B1D1E` con borde `#383936`.
- **Lona (temporizador):** panel `#133F4F`, disco central `#1E5C70` y anillo `#2A7289`; dígitos en crema `#D2D0C8`.
- **Carmesí `#8F2426`:** acción principal y fase de trabajo; `#6B1B1D` para pulsado.
- **Ocre `#C9A732`:** transición, pausa, sesión completada y últimos 10 segundos de trabajo.
- **Celeste `#6AAEB8`:** preparación, etiquetas y progreso.
- **Acento de texto:** crema `#D2D0C8`; secundarios en `#A6A49C`. El bronce `#8C5A3C` queda reservado para ilustración o íconos.

Los tokens en código están en `mobile/src/components/theme.ts`, los componentes base en `mobile/src/components/ui.tsx` y `mobile/src/components/TimerPanel.tsx`, y las reglas completas de uso en `DESIGN.md`.

## Requisitos

- Docker Desktop o Docker Engine con el plugin de Docker Compose.
- Git, para clonar el repositorio.

## Clonar

```bash
git clone <URL_DEL_REPOSITORIO>
cd roundkeeper
```

## Ejecutar la API

Desde la carpeta del proyecto:

```bash
cp .env.example .env
docker compose up --build
```

En PowerShell, copia la configuración opcional con:

```powershell
Copy-Item .env.example .env
docker compose up --build
```

La API queda disponible en `http://localhost:8000`. Puedes comprobar `/health` y ver la documentación interactiva en `http://localhost:8000/docs`.

Para detener el servidor, usa `Ctrl+C`. Para ejecutar en segundo plano, añade `-d` a `docker compose up`; luego puedes detenerlo con `docker compose down`.

### Persistencia y acceso desde el iPhone

- El servicio se llama `roundkeeper-api` y usa `restart: unless-stopped`: vuelve a arrancar solo cuando Docker Desktop inicia. Activa **Start Docker Desktop when you sign in** en Docker Desktop para que el contenedor esté disponible después de reiniciar la PC.
- Para levantarlo por primera vez o tras cambiar dependencias o el `Dockerfile`, ejecuta `docker compose up -d --build`. Comprueba que sigue activo con `docker compose ps` y `http://localhost:8000/health`.
- El contenedor monta `backend/` y ejecuta Uvicorn con `--reload`, así que los cambios de código Python se recargan sin reconstruir la imagen.
- Desde el iPhone, la PC y el teléfono deben estar en la misma red Wi-Fi. Configura `mobile/.env.local` con la IPv4 privada de la PC (`http://<PC_LAN_IP>:8000`, nunca `localhost`). Si el router asigna otra IP por DHCP, actualiza `.env.local` y reinicia Expo.
- Windows debe permitir TCP 8000 en la red privada. Las reglas **Roundkeeper API - LAN privada** del firewall de Windows y del firewall de Hyper-V/WSL deben estar habilitadas y limitadas a la subred local.
- Con WSL en modo `networkingMode=mirrored` (Docker Desktop sobre WSL2), la regla de Windows no basta: el firewall de Hyper-V bloquea por defecto las conexiones entrantes a WSL. En una PowerShell **como administrador**, crea la regla específica de WSL (solo TCP 8000 desde la subred local y perfil privado):

```powershell
New-NetFirewallHyperVRule -Name "Roundkeeper API - WSL LAN privada" -DisplayName "Roundkeeper API - WSL LAN privada" -Direction Inbound -VMCreatorId "{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}" -Protocol TCP -LocalPorts 8000 -RemoteAddresses LocalSubnet -Profiles Private -Action Allow
```

- Para verificar que la regla quedó activa: `Get-NetFirewallHyperVRule -VMCreatorId "{40E0AC32-46A5-438A-A0B2-2B479E8F2E90}" | Where-Object DisplayName -match "Roundkeeper"`.
- Si el iPhone no conecta a Expo Go, revisa **Ajustes > Expo Go > Red local** (debe estar activado) y que Expo se haya iniciado con `npx expo start --lan --clear` en la misma red Wi-Fi.
- Para detener el contenedor manualmente usa `docker compose stop`; para volver a levantarlo, `docker compose up -d`.

## Catálogo V5

La fuente de verdad es `ENTRENOS_V5.md` del proyecto `nutri`. Ese proyecto es **solo lectura**: Roundkeeper transcribe las rutinas y no modifica nada allí. Las descripciones aclaradas de soga, Double-End, sombra y circuito están en `docs/boxeo_v5_rondas.md`.

### Endpoints

- `GET /workouts/catalog`: devuelve los siete días en orden (lunes a domingo) con foco y resumen de bloques. Sábado y domingo aparecen como días de descanso sin bloques.
- `GET /workouts/catalog/{day_id}`: devuelve el día completo (`monday`, `tuesday`, `wednesday`, `thursday`, `friday`, `saturday`, `sunday`) con sus bloques, ejercicios, rounds, segmentos y guías. Un identificador desconocido responde `404` con `Día del catálogo no encontrado.`
- `GET /workouts/pilot/{plan_id}`: endpoints piloto anteriores (`v5-monday-double-end`, `v5-monday-incline-press`), conservados sin cambios.

En PowerShell:

```powershell
Invoke-RestMethod http://localhost:8000/workouts/catalog
Invoke-RestMethod http://localhost:8000/workouts/catalog/monday
```

### Días y bloques

| Día | Bloques |
| --- | --- |
| Lunes | Fuerza de empuje (4 ejercicios) · **Entrenamiento**: Double-End Bag (3 rounds) + Sombra de contraste (3 rounds: 60 s mangos + 120 s sin peso) · Core Dead Bug |
| Martes | **Entrenamiento**: Soga pliométrica (3 rounds) + Double-End Bag (4 rounds) + Circuito metabólico (3 rounds × 4 estaciones de 45 s) · Bici elíptica informativa (25 min) |
| Miércoles | **Entrenamiento**: Soga técnica (3 rounds) + Double-End Bag "Cielo y Tierra" (4 rounds) + Sombra táctica con cuerda tensada (3 rounds) · Core Dead Bug |
| Jueves | **Entrenamiento**: Jump Rope (3 rounds) + Double-End Bag de combate (5 rounds) + Sombra alta frecuencia + isometría (3 rounds) · Bici elíptica informativa (25 min) |
| Viernes | **Entrenamiento**: Activación con soga (3 rounds) · Fuerza integrada (5 ejercicios) · Core rotacional |
| Sábado / Domingo | Descanso total, sin bloques ni botón de inicio |

### Entrenamiento

Los bloques cronometrados de soga, boxeo, sombra y circuito (todos los bloques `rounds` y `circuit` del día) se encadenan en orden en un solo **entrenamiento** con un único botón **Iniciar entrenamiento**:

- Cada día expone `linear_session` en `GET /workouts/catalog/{day_id}` con `preparation_duration_seconds`, `transition_duration_seconds`, `block_ids` (bloques incluidos) y `phases` (todas las fases en orden).
- La sesión empieza con una fase de **Preparación · Preparar <primer bloque>** de **60 s** (`preparation_duration_seconds`), pensada para equiparte (por ejemplo, ponerte los guantes) antes del primer round. Muestra la vista previa del Round 1 y al vencer suena la campana que inicia el round. No se repite entre bloques.
- Entre bloques consecutivos se inserta una fase de descanso de **60 s** con etiqueta `Transición · Preparar <siguiente bloque>`; en la app se muestra como "Transición" con la vista previa del primer round del bloque siguiente.
- La sesión avanza sola de round, segmento, estación, descanso y bloque: no hay que marcar rounds como completados, pensado para entrenar con guantes o soga en las manos. Solo ofrece pausar, reanudar y terminar.
- La Bici elíptica **no** forma parte del entrenamiento: se muestra como tarjeta informativa con su estructura (10 ciclos de 30 s rápidos / 30 s suaves + 15 min de Zona 2 en el martes; 25 min de Zona 2 en el jueves) y sin botón de inicio.
- La fuerza y el core siguen siendo bloques manuales separados porque ahí sí se marca cada serie con **Completar serie**.
- Viernes tiene un solo bloque cronometrado (Activación con soga), así que su entrenamiento no tiene transiciones. Sábado y domingo no tienen `linear_session`.

### Valores por defecto de rangos

Cuando V5 expresa un rango, el catálogo conserva el texto original (por ejemplo "3–4 series" o "90–120 s") y el temporizador usa un valor numérico concreto:

- Descansos de 90–120 s → **90 s**.
- Sentadilla al banco del viernes (3–4 series) → **3 series**.
- Soga de activación del viernes (2–3 rounds) → **3 rounds**.
- Elíptica del jueves (25–30 min) → **25 min** (1500 s), dato informativo del bloque de cardio.

### Guías de round

Cada fase de trabajo de los bloques cronometrados incluye una guía con título, secuencia de golpes/movimientos con nombre y número, notación como texto secundario, defensa, pies o salida, intensidad, foco y descripción. Las direcciones son siempre las del usuario en guardia ortodoxa ("tu derecha" / "tu izquierda"); la API rechaza guías que contengan "hacia afuera" o "hacia adentro".

## Ejecutar las pruebas

En otra terminal, desde la raíz del proyecto:

```bash
docker compose run --rm api python -m pytest
```

Para probar la lógica temporal y de sesión en TypeScript:

```powershell
Set-Location D:\programacion\roundkeeper\mobile
npm run test:timer
npx tsc --noEmit
```

Para generar el bundle de iOS:

```powershell
npx expo export --platform ios --output-dir dist
```

Para regenerar los sonidos propios y comprobar el límite de avisos por día (con la API local encendida):

```powershell
Set-Location D:\programacion\roundkeeper\mobile
python scripts/generate_alert_sounds.py
npm run test:timer
node scripts/check_notification_limits.mjs
```

### Resultados de la última verificación

- `docker compose run --rm api python -m pytest`: **36 passed**.
- `npm run test:timer`: **28 tests passed** (temporizador, sesión cronometrada, sesión de fuerza, snapshot v2 y avisos, incluidas campana al vencer la preparación, matraca de 1 s, deduplicación y filtro de avisos vencidos).
- `node scripts/check_notification_limits.mjs` (con la API local encendida): lunes 21, martes 50, miércoles 31, jueves 49 y viernes 24 avisos; todos dentro del límite (64; martes y jueves 50).
- `npx tsc --noEmit`: sin errores.
- `npx expo export --platform ios --output-dir dist`: bundle iOS generado correctamente, con los dos audios WAV incluidos.
- `openspec validate --all --strict`: **3 passed, 0 failed** (cambio `notification-sounds` y dos specs).

## Probar la app en iPhone (pantalla técnica temporal)

1. Instala **Expo Go** desde App Store e inicia sesión en la app con la misma cuenta de Expo que usa el CLI.
2. Arranca la API desde la raíz del proyecto si aún no está corriendo:

   ```powershell
   Set-Location D:\programacion\roundkeeper
   docker compose up -d --build
   ```

3. Crea `mobile/.env.local` a partir de `mobile/.env.example` y sustituye `<PC_LAN_IP>` por la IPv4 privada de la computadora. En Windows puedes verla con `ipconfig` bajo el adaptador Ethernet. Usa `http://<PC_LAN_IP>:8000`, no `localhost`; el teléfono y la PC deben estar en la misma red local. `.env.local` está ignorado por Git.
4. Inicia Expo:

   ```powershell
   Set-Location D:\programacion\roundkeeper\mobile
   npx expo start --lan --clear
   ```

5. Escanea el QR nuevo con la cámara del iPhone y abre Roundkeeper en Expo Go.

### Flujo en la app

1. Al abrir, la app carga el catálogo desde la API. Si la API no responde, muestra el error y un botón **Reintentar**, y no permite iniciar sesiones.
2. Elige un día para ver su detalle: foco, duración estimada, equipamiento y bloques. Sábado y domingo muestran el descanso total sin botón para iniciar.
3. En el detalle del día:
   - **Entrenamiento**: un solo botón **Iniciar entrenamiento** abre una preparación inicial de 60 s con la vista previa del primer round y luego todos los bloques cronometrados encadenados (soga, Double-End, sombra y circuito) con su guía de round, descansos, transiciones de 60 s, vista previa del siguiente round, pausa/reanudar y terminar. No hay que tocar nada entre rounds.
   - **Fuerza y core**: cada bloque tiene su botón **Iniciar bloque** y muestra ejercicio actual, serie x de N, repeticiones objetivo, tempo y descripción; **Completar serie** inicia el descanso configurado y luego avanza a la siguiente serie o ejercicio. La última serie del último ejercicio completa el bloque sin descanso.
   - **Bici elíptica**: tarjeta informativa con su estructura, sin botón de inicio.
4. La sesión activa se guarda localmente y se restaura al reabrir Expo Go; si había un snapshot del piloto (versión 1), se descarta limpiamente. El estado no se sincroniza ni se sube a ningún servidor.
5. El tiempo se calcula siempre desde marcas de tiempo (`Date.now()`), no por conteo de intervalos.

No hace falta publicar la app ni crear un proyecto en el dashboard de Expo.

### Avisos locales

- El entrenamiento programa un aviso local por adelantado en cada límite de fase (trabajo, segmento, estación, descanso y transición de 60 s entre bloques) y añade:
  - una **campana** al inicio de cada round: para el primer round suena al vencer la preparación inicial de 60 s y, en los rounds siguientes, en el aviso del descanso o transición que los inicia. Los cambios de segmento o de estación dentro de un mismo round no usan campana;
  - una **matraca de 10 segundos** (clapper de madera) 10 s antes de que termine cada round, una sola vez por round aunque tenga varios segmentos o estaciones (`Quedan 10 segundos · Round N`). El audio es una ráfaga corta de 1 s de clacks secos de madera que avisa el comienzo de la cuenta final; la campana o el aviso de fin de round suenan al terminar el round. Si coincide con un límite de fase, se conserva el aviso de 10 s y se omite el aviso duplicado; los rounds de 10 s o menos no llevan ese aviso.
- El total de avisos por entrenamiento es: lunes 21, martes 50, miércoles 31, jueves 49 y viernes 24, por debajo del límite de 64 notificaciones de iOS. `node scripts/check_notification_limits.mjs` (con la API encendida y tras `npm run test:timer`) lo comprueba contra el catálogo real.
- La sesión de fuerza programa un aviso al vencer cada descanso, indicando el siguiente ejercicio y la serie, con el sonido del sistema.
- Al pausar se cancelan los avisos pendientes de Roundkeeper; al reanudar se reprograman solo los futuros (si el aviso de 10 s ya venció durante la pausa, se omite). Al terminar o volver al día también se cancelan.
- Los avisos son locales: no hay push remoto, credenciales ni servicio externo.

### Sonidos propios (experimental en Expo Go)

- La app incluye dos audios WAV PCM de 16 bits, mono, 44,1 kHz, generados con `python scripts/generate_alert_sounds.py` (solo biblioteca estándar): `mobile/assets/sounds/roundkeeper_bell.wav` (campana de ring de 2,5 s) y `mobile/assets/sounds/roundkeeper_ten_seconds.wav` (matraca o clapper de madera de 1 s, con una ráfaga de clacks secos a unos 12 por segundo para avisar que quedan 10 segundos). Para cambiar el timbre se edita el script, se regeneran los WAV y se recarga la app; la copia instalada se actualiza si el tamaño del audio cambió.
- Si se pausa la sesión justo cuando la matraca empieza a sonar, iOS no permite cortar el sonido de una notificación ya entregada: la ráfaga de 1 s puede terminar de sonar. Los avisos pendientes sí se cancelan al pausar.
- Antes de programar avisos, la app copia los audios a `Library/Sounds` del contenedor de la app (en Expo Go, el contenedor de Expo Go) usando `expo-asset` y `expo-file-system`, y guarda el resultado. Si la copia falla o los audios no están disponibles, todos los avisos se programan con `sound: "default"` y la sesión sigue funcionando.
- La app instala los sonidos propios automáticamente al abrirse y al programar los avisos; no muestra botones de prueba en la interfaz.
- En Expo Go esto es **experimental**: los sonidos propios no se incluyen en el bundle nativo y dependen de que iOS los resuelva desde `Library/Sounds`. `expo-notifications` puede registrar en consola que el sonido no está en el bundle principal; la app silencia solo ese mensaje porque no impide programar el aviso.
- La alternativa oficial es un build nativo (EAS o Xcode): `app.json` ya declara los dos audios en el arreglo `sounds` del plugin `expo-notifications`, así que un build de desarrollo los incluye en el bundle sin cambios de código.
- Para que el sonido sea audible, **Alert and system sounds** debe estar activado para Roundkeeper/Expo Go. Silencio o Focus pueden suprimir o atenuar el sonido; la app no los evade.

### Resultado de los sonidos propios en iPhone 14 (Expo Go)

Validado en iPhone 14 con Expo Go el 2026-12-21 y cerrado por el usuario tras ajustar la matraca:

- Los sonidos propios funcionaron en Expo Go: la matraca de madera se escuchó en el iPhone con el audio propio (incluida la versión de 10 s, que sonó completa), así que iOS resolvió los archivos copiados a `Library/Sounds` en lugar de caer al sonido del sistema.
- La matraca se ajustó tras escucharla en el iPhone: la primera alarma tipo bocina se descartó y se reemplazó por una matraca o clapper de madera; la duración pasó de 10 s a 1,5 s y quedó en **1 s** por pedido del usuario. El aviso sigue saliendo 10 s antes del final del round.
- La campana se validó en la misma sesión.

### Resultado de avisos locales en iPhone 14 (piloto)

- Al vencer un descanso real de pesas de 90 s, con Roundkeeper en segundo plano y Spotify reproduciendo, la notificación llegó con sonido y vibración; iOS atenuó la música.
- Con el iPhone bloqueado, el aviso también llegó con sonido y vibración; al abrirlo desde la notificación, Roundkeeper mostró la serie siguiente (la fase derivada del tiempo transcurrido).
- También se verificó la pausa/reanudación y el comportamiento sin permiso: el aviso pendiente se cancela al pausar y se reprograma al reanudar; sin permiso, Roundkeeper informa la limitación y permite continuar con el temporizador visible.
- Para que el sonido sea audible, **Alert and system sounds** debe estar activado. Silencio o Focus pueden suprimir o modificar el sonido; la app no los evade.
- Los avisos son locales y no requieren servicio remoto ni claves.

### Comportamiento con la pantalla bloqueada

Los avisos se programan por adelantado en iOS al iniciar cada fase o descanso, así que se entregan aunque la pantalla esté bloqueada o la app en segundo plano. El temporizador visible no corre en segundo plano: al volver, Roundkeeper recalcula el tiempo y la fase a partir de las marcas de tiempo guardadas. Si iOS suspende o cierra Expo Go, los avisos ya programados siguen su curso; la app no puede reprogramarlos mientras está cerrada.

Verificado en iPhone 14 con el piloto: tras bloquear el teléfono durante un descanso de 90 s, el aviso llegó con sonido y vibración, y al abrirlo la app mostraba la serie siguiente.

## Estructura actual

```text
roundkeeper/
├── backend/
│   ├── app/
│   │   ├── domain/          # Modelos y validación del catálogo y del piloto
│   │   ├── services/        # Catálogo V5 (v5_catalog.py) y planes piloto
│   │   └── main.py          # Rutas FastAPI
│   ├── tests/               # Pruebas de dominio, catálogo y API
│   ├── Dockerfile
│   └── requirements.txt
├── docs/
│   └── boxeo_v5_rondas.md   # Guías aclaradas de boxeo, soga y sombra
├── mobile/
│   ├── App.tsx              # Navegación catálogo/día/sesión y avisos
│   ├── app.json             # Plugin expo-notifications con los sonidos propios
│   ├── assets/sounds/       # roundkeeper_bell.wav y roundkeeper_ten_seconds.wav
│   ├── src/
│   │   ├── components/      # Catálogo, día, guía de round y sesiones
│   │   └── lib/             # API, catálogo, sesión, snapshot, avisos y sonidos
│   └── scripts/             # Pruebas de lógica, generador de WAV y límite de avisos
├── openspec/
│   ├── specs/               # Especificaciones vigentes
│   └── changes/             # Cambios activos y archivados
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Rutinas

La rutina vigente es `ENTRENOS_V5.md` del proyecto `nutri`, que se mantiene como referencia de solo lectura. El catálogo de Roundkeeper se transcribe en `backend/app/services/v5_catalog.py`; si hay diferencias entre el documento y los datos de la app, se revisan antes de decidir qué conservar.

## Seguridad

- No incluyas contraseñas, tokens ni claves en el código o en commits.
- Usa `.env` y `mobile/.env.local` solo para configuración local; no los subas a GitHub.
- Antes de habilitar una base de datos, sincronización remota o despliegue, se definirán sus requisitos y secretos por separado.
