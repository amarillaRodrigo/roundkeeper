# Design

## Context

Roundkeeper hoy solo tiene una API FastAPI con `/health`, ejecutada por Docker Compose; todavía no hay app móvil, base de datos ni autenticación. En el proyecto anterior, `FocusModeWeights.tsx` y `FocusModeBoxing.tsx` usan `setInterval` para descontar el tiempo, por lo que su estado visual depende de que JavaScript siga activo. Las rutinas actuales están duplicadas en `ENTRENOS_V5.md` y `WEEK_ROUTINES`; el piloto usará únicamente un descanso de pesas y una secuencia de boxeo V5, sin trasladar el catálogo entero.

## Goals / Non-Goals

**Goals:**
- Validar pronto en el iPhone 14 el sonido de una notificación local durante una sesión en segundo plano, incluida la reproducción de audio externa.
- Mantener la lógica de validación y la definición de fases en Python, y el estado del temporizador y las notificaciones en el dispositivo.
- Corregir el tiempo al volver a primer plano aunque iOS haya suspendido la interfaz.
- Mantener el backend local, sin credenciales ni servicios remotos.

**Non-Goals:**
- Migrar todas las rutinas V5, crear historial, editar rutinas o sincronizar datos.
- Implementar audio continuo en segundo plano, una alarma que evada Silencio/Focus, o garantizar comportamiento fuera de los permisos y políticas de iOS.
- Publicar o desplegar la app.

## Decisions

1. **Python API como fuente del plan piloto, sin base de datos.** FastAPI devolverá un plan validado que contiene las fases y sus duraciones. La primera versión usará datos de prueba tomados del press inclinado (descanso de 90 s) y del Double-End Bag V5 (round de 180 s y descanso de 60 s). Una base de datos no aporta valor al piloto; frente a definir todo solo en TypeScript, esta separación permite practicar lógica de dominio y pruebas en Python.

2. **El iPhone es responsable del reloj y de los avisos.** Expo recibe el plan antes de empezar, conserva el instante de vencimiento y el estado de sesión, calcula el tiempo visible usando la hora actual y programa notificaciones locales para las transiciones. No se usará un contador de JavaScript como fuente de verdad ni se dependerá de una petición al servidor cuando el entrenamiento ya empezó. Al pausar, reanudar o terminar, se cancelan y/o reprograman los avisos pendientes.

3. **Usar notificaciones locales estándar para la primera prueba.** Se solicitará permiso explícito y se usará un sonido de notificación permitido por iOS. Esto se elige frente a reproducir audio continuo en segundo plano, que añade complejidad y políticas de audio; si la prueba con video/audio no satisface el objetivo, se detendrá el avance de esa parte y se presentarán alternativas antes de añadir audio nativo.

4. **Configurar la URL de la API para el dispositivo físico.** La app leerá la URL local del host desde configuración de desarrollo (por ejemplo, `EXPO_PUBLIC_API_URL`); no usará `localhost` desde el iPhone ni guardará una IP/clave en el código. Docker publicará el puerto solo para el entorno de desarrollo y no se expondrá el servicio a Internet.

5. **Mantener la sesión iniciada localmente.** Después de cargar el plan, el conteo y los avisos programados no dependerán de que la API responda continuamente. El almacenamiento local guardará únicamente el estado necesario para restaurar la sesión; no hay datos sensibles en el piloto.

## Risks / Trade-offs

- **iOS puede silenciar, retrasar o alterar avisos según permisos, modo Silencio, Focus o reproducción de medios** → probar pronto en el iPhone 14 bajo condiciones normales y documentar exactamente el resultado; no afirmar que la app puede saltarse esos controles.
- **La app podría restaurar una sesión distinta de los avisos pendientes tras pausa/reanudación** → mantener un identificador de sesión, cancelar avisos anteriores al cambiar de estado y probar transiciones con duraciones de prueba cortas.
- **El iPhone no puede usar `localhost` para llegar al contenedor del PC** → configurar la dirección LAN del host y validar la conexión física temprano; restringir el acceso al entorno de casa.
- **El piloto podría consumir tiempo en el registro manual de las rutinas** → limitar los datos a un ejercicio de pesas y un bloque de boxeo V5, y posponer el resto del catálogo.

## Migration Plan

No hay despliegue ni migración de datos. Se levanta la API con Docker Compose y se inicia Expo en modo de desarrollo; el iPhone y el host deben estar en la misma red local. Se valida primero la conexión API-dispositivo y luego el aviso local con temporizadores acelerados de prueba. Los datos del proyecto anterior se leen y transcriben, sin editar ese repositorio.

## Open Questions

Ninguna para iniciar el piloto. Si el sonido local no se oye de forma suficiente mientras se reproduce otro medio, se revisará el alcance con el usuario antes de adoptar una solución de audio nativa.
