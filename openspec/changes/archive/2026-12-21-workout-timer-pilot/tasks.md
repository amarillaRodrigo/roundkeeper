# Tasks

## 1. Plan de sesión en Python

- [x] 1.1 Crear modelos y validación de fases para el piloto V5 (press inclinado: 90 s de descanso; Double-End Bag: 180 s de trabajo y 60 s de descanso); verificar con pruebas unitarias duraciones y transiciones válidas e inválidas.
- [x] 1.2 Exponer el plan piloto en FastAPI; verificar con pruebas de API que el cliente recibe la secuencia y que los errores de plan no inician una sesión.
- [x] 1.3 Documentar endpoint, datos de prueba y comandos Docker en el README; comprobar que los comandos documentados funcionan y que no requieren credenciales.

## 2. App Expo y conexión local

- [x] 2.1 Crear la app Expo/React Native en TypeScript con una pantalla funcional mínima; verificar que inicia en el iPhone 14 mediante el flujo de desarrollo elegido.
- [x] 2.2 Configurar la URL de API mediante variable de entorno no secreta; verificar desde el iPhone que `/health` y el plan piloto responden a través de la red local, sin usar `localhost` ni fijar la IP en el código.
- [x] 2.3 Añadir al README los pasos de Docker, Expo y conexión del iPhone a la API; seguirlos desde un arranque limpio para validar la guía.

## 3. Estado del temporizador

- [x] 3.1 Implementar el cálculo de fase y tiempo restante usando instantes de vencimiento; verificar con reloj falso que 45 segundos fuera de la app reducen correctamente un descanso de 60 segundos y que se recuperan los cruces de fase.
- [x] 3.2 Implementar inicio, finalización de serie, pausa, reanudación y fin de sesión para los casos piloto; verificar con pruebas que el tiempo restante y la fase se conservan correctamente.
- [x] 3.3 Guardar y restaurar el estado local mínimo de una sesión; verificar que al volver a abrir la app se muestra el estado derivado del tiempo transcurrido y actualizar la guía de uso.

## 4. Avisos locales

- [x] 4.1 Solicitar permisos y programar avisos locales audibles para cambios de fase; verificar el vencimiento con duraciones de prueba cortas y el comportamiento cuando el permiso es denegado.
- [x] 4.2 Cancelar o reprogramar avisos al pausar, reanudar o terminar; verificar con pruebas que no quedan avisos obsoletos.
- [x] 4.3 Documentar en el README los permisos necesarios, el sonido inicial y las limitaciones conocidas de iOS; confirmar que no se añaden claves ni servicios remotos.

## 5. Validación en el iPhone 14

- [x] 5.1 Ejecutar una sesión acelerada con la app visible, en segundo plano y con la pantalla bloqueada; comprobar visualmente que el tiempo y la fase corresponden al tiempo transcurrido.
- [x] 5.2 Repetir con un video o stream reproduciendo audio; registrar si el aviso se oye y si iOS atenúa o pausa el otro medio, y actualizar el README con el resultado real.
- [x] 5.3 Ejecutar todas las pruebas de Python y validar los artefactos OpenSpec; si el aviso no cumple el objetivo con medios reproduciéndose, detener esa parte y presentar alternativas al usuario antes de añadir audio nativo.
