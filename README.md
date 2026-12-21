# Roundkeeper

Aplicación personal de entrenamiento para iPhone, basada en las rutinas V5 de pesas y boxeo. El objetivo es consultar las rutinas, seguir los descansos y recibir avisos sonoros durante la sesión.

## Estado

Entrega actual: API de Python con el **catálogo completo V5** (lunes a domingo, por bloques) y la app Expo/React Native que permite elegir un día, ejecutar la **sesión lineal** (soga, Double-End, sombra y circuito encadenados con 60 s de transición entre bloques y avance automático sin marcar rounds) o los bloques de fuerza/core con series y descansos, ver la guía de cada round y recibir avisos locales con sonido. La Bici elíptica se muestra como bloque informativo, sin temporizador. La sesión activa se guarda localmente en el teléfono y se restaura al reabrir Expo Go.

- Validado en iPhone 14: el piloto anterior (avisos locales, pantalla bloqueada, pausa/reanudación).
- Pendiente de validación en iPhone 14: recorrido completo del catálogo V5 (tareas 6.1 y 6.2 de `v5-full-catalog`).
- El diseño visual final se definirá por separado.

## Stack

- **API:** Python + FastAPI.
- **App móvil:** Expo + React Native + TypeScript.
- **Ejecución local:** Docker Compose para la API; desarrollo de la app desde Expo.

La API local no necesita claves ni credenciales en esta etapa. No guardes secretos en el repositorio. La configuración local opcional vive en `.env`, archivo ignorado por Git; `.env.example` contiene únicamente valores no sensibles.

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
| Lunes | Fuerza de empuje (4 ejercicios) · **Sesión lineal**: Double-End Bag (3 rounds) + Sombra de contraste (3 rounds: 60 s mangos + 120 s sin peso) · Core Dead Bug |
| Martes | **Sesión lineal**: Soga pliométrica (3 rounds) + Double-End Bag (4 rounds) + Circuito metabólico (3 rounds × 4 estaciones de 45 s) · Bici elíptica informativa (25 min) |
| Miércoles | **Sesión lineal**: Soga técnica (3 rounds) + Double-End Bag "Cielo y Tierra" (4 rounds) + Sombra táctica con cuerda tensada (3 rounds) · Core Dead Bug |
| Jueves | **Sesión lineal**: Jump Rope (3 rounds) + Double-End Bag de combate (5 rounds) + Sombra alta frecuencia + isometría (3 rounds) · Bici elíptica informativa (25 min) |
| Viernes | **Sesión lineal**: Activación con soga (3 rounds) · Fuerza integrada (5 ejercicios) · Core rotacional |
| Sábado / Domingo | Descanso total, sin bloques ni botón de inicio |

### Sesión lineal

Los bloques cronometrados de soga, boxeo, sombra y circuito (todos los bloques `rounds` y `circuit` del día) se encadenan en orden en una sola **sesión lineal** con un único botón **Iniciar sesión lineal**:

- Cada día expone `linear_session` en `GET /workouts/catalog/{day_id}` con `block_ids` (bloques incluidos) y `phases` (todas las fases en orden).
- Entre bloques consecutivos se inserta una fase de descanso de **60 s** con etiqueta `Transición · Preparar <siguiente bloque>`; en la app se muestra como "Transición" con la vista previa del primer round del bloque siguiente.
- La sesión avanza sola de round, segmento, estación, descanso y bloque: no hay que marcar rounds como completados, pensado para entrenar con guantes o soga en las manos. Solo ofrece pausar, reanudar y terminar.
- La Bici elíptica **no** forma parte de la sesión lineal: se muestra como tarjeta informativa con su estructura (10 ciclos de 30 s rápidos / 30 s suaves + 15 min de Zona 2 en el martes; 25 min de Zona 2 en el jueves) y sin botón de inicio.
- La fuerza y el core siguen siendo bloques manuales separados porque ahí sí se marca cada serie con **Completar serie**.
- Viernes tiene un solo bloque cronometrado (Activación con soga), así que su sesión lineal no tiene transiciones. Sábado y domingo no tienen `linear_session`.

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

### Resultados de la última verificación

- `docker compose run --rm api python -m pytest`: **36 passed**.
- `npm run test:timer`: **22 tests passed** (temporizador, sesión cronometrada, sesión de fuerza, snapshot v2 y avisos, incluida la transición de 60 s entre bloques).
- `npx tsc --noEmit`: sin errores.
- `npx expo export --platform ios --output-dir dist`: bundle iOS generado correctamente.
- `openspec validate --all --strict`: **2 passed, 0 failed**.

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
2. En la pantalla inicial también están la URL de la API local y el botón **Probar aviso local (5 s)**.
3. Elige un día para ver su detalle: foco, duración estimada, equipamiento y bloques. Sábado y domingo muestran el descanso total sin botón para iniciar.
4. En el detalle del día:
   - **Sesión lineal**: un solo botón **Iniciar sesión lineal** abre todos los bloques cronometrados encadenados (soga, Double-End, sombra y circuito) con su guía de round, descansos, transiciones de 60 s, vista previa del siguiente round, pausa/reanudar y terminar. No hay que tocar nada entre rounds.
   - **Fuerza y core**: cada bloque tiene su botón **Iniciar bloque** y muestra ejercicio actual, serie x de N, repeticiones objetivo, tempo y descripción; **Completar serie** inicia el descanso configurado y luego avanza a la siguiente serie o ejercicio. La última serie del último ejercicio completa el bloque sin descanso.
   - **Bici elíptica**: tarjeta informativa con su estructura, sin botón de inicio.
5. La sesión activa se guarda localmente y se restaura al reabrir Expo Go; si había un snapshot del piloto (versión 1), se descarta limpiamente. El estado no se sincroniza ni se sube a ningún servidor.
6. El tiempo se calcula siempre desde marcas de tiempo (`Date.now()`), no por conteo de intervalos.

No hace falta publicar la app ni crear un proyecto en el dashboard de Expo.

### Avisos locales

- La sesión lineal programa un aviso local por adelantado en cada límite de fase (trabajo, segmento, estación, descanso y transición de 60 s entre bloques). El máximo es de 39 avisos (martes y jueves), por debajo del límite de 64 notificaciones de iOS. El último aviso dice "Sesión completada.".
- La sesión de fuerza programa un aviso al vencer cada descanso, indicando el siguiente ejercicio y la serie.
- Al pausar se cancelan los avisos pendientes de Roundkeeper; al reanudar se reprograman solo los futuros. Al terminar o volver al día también se cancelan.
- Los avisos usan `sound: "default"` y son locales: no hay push remoto, credenciales ni servicio externo.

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
│   ├── src/
│   │   ├── components/      # Catálogo, día, guía de round y sesiones
│   │   └── lib/             # API, catálogo, sesión, snapshot, avisos
│   └── scripts/             # Pruebas de lógica temporal y de sesión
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
