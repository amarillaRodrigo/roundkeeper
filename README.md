# Roundkeeper

Aplicación personal de entrenamiento para iPhone, basada en las rutinas V5 de pesas y boxeo. El objetivo es consultar las rutinas, seguir los descansos y recibir avisos sonoros durante la sesión.

## Estado

Entrega actual: API de Python con `/health` y dos planes piloto derivados de V5 (Docker Compose), más la app Expo/React Native que ejecuta el temporizador por marcas de tiempo, guarda la sesión localmente y programa avisos locales con sonido. El piloto está validado en iPhone 14, incluida la pantalla bloqueada. La migración del catálogo completo de rutinas V5 y el diseño visual final quedan para entregas posteriores.

## Stack previsto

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

### Planes piloto

- `GET /workouts/pilot/v5-monday-double-end`: 3 rounds de trabajo de 180 segundos y descanso de 60 segundos.
- `GET /workouts/pilot/v5-monday-incline-press`: press inclinado, 3 series de 8 a 10 repeticiones y descanso de 90 segundos.
- Un identificador desconocido responde `404`; consultar el plan no inicia ni guarda una sesión.

En PowerShell puedes probar un plan con:

```powershell
Invoke-RestMethod http://localhost:8000/workouts/pilot/v5-monday-double-end
```

## Ejecutar las pruebas

En otra terminal, desde la raíz del proyecto:

```bash
docker compose run --rm api python -m pytest
```

Para probar la lógica temporal en TypeScript:

```powershell
Set-Location D:\programacion\roundkeeper\mobile
npm run test:timer
```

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

5. Escanea el QR nuevo con la cámara del iPhone y abre Roundkeeper en Expo Go. En la pantalla temporal, toca **Probar conexión**; debería mostrar el estado de la API, el plan de boxeo y el descanso de pesas.

La pantalla actual es un prototipo técnico temporal. Puedes iniciar el round piloto de boxeo o la sesión de pesas: el tiempo se calcula desde marcas de tiempo; al completar una serie empieza el descanso. El estado mínimo se guarda localmente en el teléfono y se restaura al reabrir Expo Go; no se sincroniza ni se sube a ningún servidor. El diseño visual final se definirá por separado. No hace falta publicar la app ni crear un proyecto en el dashboard de Expo.

### Resultado de avisos locales en iPhone 14

- Al vencer un descanso real de pesas de 90 s, con Roundkeeper en segundo plano y Spotify reproduciendo, la notificación llegó con sonido y vibración; iOS atenuó la música.
- Con el iPhone bloqueado, el aviso también llegó con sonido y vibración; al abrirlo desde la notificación, Roundkeeper mostró la serie siguiente (la fase derivada del tiempo transcurrido).
- También se verificó la pausa/reanudación y el comportamiento sin permiso: el aviso pendiente se cancela al pausar y se reprograma al reanudar; sin permiso, Roundkeeper informa la limitación y permite continuar con el temporizador visible.
- Para que el sonido sea audible, **Alert and system sounds** debe estar activado. Silencio o Focus pueden suprimir o modificar el sonido; la app no los evade.
- Los avisos son locales y no requieren servicio remoto ni claves.

### Comportamiento con la pantalla bloqueada

Los avisos se programan por adelantado en iOS al iniciar cada fase o descanso, así que se entregan aunque la pantalla esté bloqueada o la app en segundo plano. El temporizador visible no corre en segundo plano: al volver, Roundkeeper recalcula el tiempo y la fase a partir de las marcas de tiempo guardadas. Si iOS suspende o cierra Expo Go, los avisos ya programados siguen su curso; la app no puede reprogramarlos mientras está cerrada.

Verificado en iPhone 14: tras bloquear el teléfono durante un descanso de 90 s, el aviso llegó con sonido y vibración, y al abrirlo la app mostraba la serie siguiente.

## Estructura actual

```text
roundkeeper/
├── backend/
│   ├── app/
│   │   ├── domain/          # Modelos y reglas de entrenamiento
│   │   ├── services/        # Planes piloto
│   │   └── main.py          # Rutas FastAPI
│   ├── tests/               # Pruebas de dominio y API
│   ├── Dockerfile
│   └── requirements.txt
├── mobile/                  # App Expo/React Native (prototipo de sesión)
├── openspec/
│   ├── specs/               # Especificaciones vigentes
│   └── changes/archive/     # Cambios completados
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Rutinas

La rutina vigente es `ENTRENOS_V5.md` del proyecto anterior. Se trasladará a Roundkeeper sin modificar el repositorio original. Si hay diferencias entre el documento y los datos actuales de la app anterior, se revisarán antes de decidir qué conservar.

## Seguridad

- No incluyas contraseñas, tokens ni claves en el código o en commits.
- Usa `.env` solo para configuración local; no lo subas a GitHub.
- Antes de habilitar una base de datos, sincronización remota o despliegue, se definirán sus requisitos y secretos por separado.
