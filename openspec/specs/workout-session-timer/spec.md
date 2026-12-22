# workout-session-timer Specification

## Purpose

Permite seguir una sesión de pesas o boxeo sin vigilar continuamente el iPhone, manteniendo el tiempo correcto y avisando de los cambios de fase cuando iOS permite entregar notificaciones.

## Requirements

### Requirement: Iniciar fases de trabajo y descanso
El sistema SHALL permitir iniciar una secuencia de fases válida para una sesión piloto basada en las rutinas V5 y mostrar qué fase está activa.

#### Scenario: Avance automático de un round de boxeo
- **GIVEN** una sesión V5 con fases de trabajo y descanso y sus duraciones
- **WHEN** la fase de trabajo llega a cero
- **THEN** el sistema inicia la fase de descanso correspondiente y muestra la siguiente transición de la sesión

#### Scenario: Iniciar descanso de pesas al completar una serie
- **GIVEN** una serie de pesas con una duración de descanso definida
- **WHEN** el usuario marca la serie como completada
- **THEN** el sistema inicia el descanso con la duración indicada por la sesión

### Requirement: Recuperar el tiempo tras salir de la app
El sistema SHALL calcular el tiempo restante a partir del tiempo transcurrido y del estado de la sesión, sin depender de que el contador visual haya seguido ejecutándose en primer plano.

#### Scenario: Volver antes de que termine el descanso
- **GIVEN** un descanso de 60 segundos en curso
- **WHEN** el usuario deja la app en segundo plano durante 45 segundos y vuelve
- **THEN** el sistema muestra aproximadamente 15 segundos restantes

#### Scenario: Volver después de un cambio de fase
- **GIVEN** una sesión en curso con más de una fase
- **WHEN** el usuario vuelve después de que haya vencido una o más fases
- **THEN** el sistema muestra la fase que corresponde al tiempo transcurrido y no reinicia fases ya vencidas

### Requirement: Avisar de transiciones con sonido
Con permisos de notificación concedidos y los ajustes de sonido de iOS permitiéndolo, el sistema SHALL programar un aviso local audible para las transiciones previstas aunque la app esté en segundo plano o la pantalla bloqueada.

#### Scenario: Aviso mientras se reproduce otro audio
- **GIVEN** una sesión en curso, permisos concedidos y un video o stream reproduciendo audio
- **WHEN** vence una fase mientras la app está en segundo plano
- **THEN** iOS presenta el aviso local con el sonido configurado sin exigir que el usuario mire la app

#### Scenario: Permiso de notificación denegado
- **GIVEN** el usuario no concedió permiso para notificaciones
- **WHEN** intenta iniciar una sesión cronometrada
- **THEN** el sistema informa que los avisos en segundo plano no están disponibles y permite usar el temporizador visible en primer plano

### Requirement: Mantener controles de sesión coherentes
El sistema SHALL conservar el tiempo restante al pausar y SHALL actualizar los avisos pendientes cuando la sesión se reanuda o termina.

#### Scenario: Pausar y reanudar
- **GIVEN** una fase cronometrada en curso
- **WHEN** el usuario pausa y después reanuda la sesión
- **THEN** el tiempo restante se conserva y el siguiente aviso se programa para el vencimiento correcto

#### Scenario: Terminar una sesión antes de tiempo
- **GIVEN** una sesión con avisos locales pendientes
- **WHEN** el usuario termina la sesión
- **THEN** el sistema cancela los avisos pendientes de esa sesión

### Requirement: Guía del round activo
Durante la sesión lineal cronometrada, el sistema SHALL mostrar el round o estación activo con su secuencia de golpes y movimientos como fichas con nombre y número, además de defensa, pies, intensidad y foco; la notación compacta queda solo como texto secundario.

#### Scenario: Round activo
- **WHEN** corre el Round 2 del Double-End Bag del lunes
- **THEN** la pantalla muestra las fichas Jab (1), Jab (1), Cruzado (2), Slip a tu derecha, Cruzado (2), junto con la defensa y el foco del round

#### Scenario: Descanso entre rounds
- **WHEN** termina un round y comienza su descanso
- **THEN** la pantalla muestra el próximo round con su título y su secuencia mientras corre la cuenta atrás

#### Scenario: Cambio de segmento dentro de un round
- **WHEN** un round de sombra del lunes pasa del minuto 1 a los minutos 2 y 3
- **THEN** la guía cambia del trabajo con mangos a la sombra sin peso

#### Scenario: Transición entre bloques
- **WHEN** termina el último round de un bloque y empieza la transición de 60 s al siguiente
- **THEN** la pantalla muestra "Transición" con la cuenta atrás y la vista previa del primer round del siguiente bloque

### Requirement: Sesión lineal sin marcar rounds
La sesión cronometrada SHALL avanzar automáticamente de round, segmento, estación, descanso y bloque sin pedir confirmación al usuario, para poder entrenar con guantes o soga en las manos; solo ofrece pausar, reanudar y terminar.

#### Scenario: Avance automático
- **WHEN** termina un round o una estación dentro de la sesión lineal
- **THEN** el temporizador pasa solo a la fase siguiente y suena el aviso programado, sin botón para marcar el round como completado

#### Scenario: Transición de 60 s
- **WHEN** termina el último round de un bloque y hay otro bloque cronometrado después
- **THEN** corre una fase de descanso de 60 s con la etiqueta "Transición" y al vencer empieza el bloque siguiente

### Requirement: Bloques por estaciones e intervalos
El temporizador SHALL ejecutar la sesión lineal con bloques de segmentos y estaciones como fases cronometradas por marcas de tiempo, respetando las pausas entre rounds y las transiciones de 60 s entre bloques.

#### Scenario: Circuito metabólico
- **WHEN** corre un round del circuito metabólico del martes dentro de la sesión lineal
- **THEN** cambia de estación cada 45 s sin pausa y descansa 60 s entre rounds

#### Scenario: Elíptica fuera del temporizador
- **WHEN** corre la sesión lineal del martes o del jueves
- **THEN** no incluye fases de la Bici elíptica, que el día muestra solo como información

### Requirement: Progresión de series y ejercicios
En bloques de fuerza y core, el sistema SHALL registrar cada serie completada, iniciar el descanso configurado y al vencer pasar a la serie siguiente o al ejercicio siguiente; la última serie del bloque completa la sesión.

#### Scenario: Completar una serie
- **WHEN** el usuario completa una serie que no es la última del bloque
- **THEN** comienza el descanso configurado y al vencer vuelve al mismo ejercicio con la serie siguiente, o pasa al ejercicio siguiente si ya completó todas sus series

#### Scenario: Última serie del bloque
- **WHEN** el usuario completa la última serie del último ejercicio
- **THEN** la sesión se marca como completa sin iniciar otro descanso

#### Scenario: Pausa durante el descanso
- **WHEN** el usuario pausa durante un descanso y luego reanuda
- **THEN** el tiempo restante se conserva y el aviso se reprograma para el vencimiento correcto

### Requirement: Avisos en transiciones del catálogo
El sistema SHALL programar avisos locales con sonido para cada transición de fase de la sesión lineal (rounds, segmentos, estaciones, descansos y transiciones de 60 s entre bloques) y para el fin de cada descanso de fuerza o core, cancelarlos al pausar o terminar y reprogramarlos al reanudar.

#### Scenario: Aviso de cambio de estación en segundo plano
- **WHEN** la sesión lineal del martes corre en segundo plano con permisos concedidos
- **THEN** suena un aviso al cambiar de estación, al terminar el descanso entre rounds y al pasar de un bloque al siguiente

#### Scenario: Aviso de fin de sesión
- **WHEN** termina la última fase de la sesión lineal
- **THEN** el último aviso programado dice "Sesión completada."

#### Scenario: Pausa o fin del bloque
- **WHEN** el usuario pausa o termina el bloque
- **THEN** no quedan avisos pendientes de esa sesión

### Requirement: Restaurar sesión del catálogo
La app SHALL guardar localmente la sesión activa del catálogo (sesión lineal o bloque de fuerza/core, fase, series completadas y pausa) y restaurarla al reabrir, derivando tiempo y fase del reloj actual.

#### Scenario: Reabrir a mitad de un round
- **WHEN** el usuario reabre Expo Go después de que venció una o más fases de la sesión lineal
- **THEN** la app muestra la fase que corresponde al tiempo transcurrido sin reiniciar fases vencidas

#### Scenario: Snapshot del piloto
- **WHEN** existe un snapshot guardado con el formato del piloto
- **THEN** la app lo ignora sin errores y muestra el catálogo

### Requirement: Preparación inicial de 60 segundos
Al iniciar la sesión lineal, el sistema SHALL mostrar una fase de preparación de 60 s antes del primer round, con cuenta regresiva y la vista previa de la guía del primer round, y SHALL iniciar el primer round automáticamente al vencer.

#### Scenario: Inicio de la sesión lineal
- **WHEN** el usuario toca "Iniciar sesión lineal"
- **THEN** la pantalla muestra la etiqueta "Preparación" con 60 s de cuenta regresiva, la etiqueta `Preparación · Preparar <primer bloque>` y la vista previa del primer round, sin iniciar todavía el temporizador del round

#### Scenario: Fin de la preparación
- **WHEN** vencen los 60 s de preparación
- **THEN** el temporizador pasa solo al Round 1 y suena la campana del primer round

#### Scenario: Pausa y reanudación durante la preparación
- **WHEN** el usuario pausa y reanuda la sesión durante la preparación
- **THEN** se conserva el tiempo restante de preparación y la campana del primer round se reprograma para el momento correcto si todavía no venció

#### Scenario: Una sola preparación por sesión
- **WHEN** termina el último round de un bloque y comienza la transición al bloque siguiente
- **THEN** corre solo la transición de 60 s existente, sin repetir la fase de preparación inicial

### Requirement: Campana al inicio de cada round
En la sesión lineal, el sistema SHALL programar un aviso con sonido de campana al inicio de cada round: para el primer round, al vencer la preparación inicial de 60 s, y para los rounds siguientes, en el aviso del descanso o transición que los inicia.

#### Scenario: Primer round
- **WHEN** el usuario inicia la sesión lineal
- **THEN** no suena una campana inmediata; se programa la campana para el momento en que vencen los 60 s de preparación, con el nombre del primer round

#### Scenario: Round después del descanso
- **WHEN** termina un descanso o una transición y empieza un round nuevo
- **THEN** el aviso de ese límite usa la campana e indica el nombre del round que empieza

#### Scenario: Cambio de segmento o estación
- **WHEN** cambia un segmento dentro de un round o una estación dentro del mismo round
- **THEN** el aviso de ese cambio no usa la campana

### Requirement: Aviso de últimos 10 segundos de un round
En la sesión lineal, el sistema SHALL programar un aviso adicional 10 segundos antes de que termine cada round, con el sonido de matraca de madera y un texto que indique que quedan 10 segundos, omitiéndolo si el round dura 10 segundos o menos o si ese momento ya pasó.

#### Scenario: Round con segmentos
- **WHEN** un round de sombra tiene varios segmentos de trabajo
- **THEN** el aviso de 10 segundos suena 10 segundos antes del final del round y no al final de cada segmento

#### Scenario: Circuito
- **WHEN** corre un round del circuito metabólico
- **THEN** el aviso de 10 segundos suena 10 segundos antes de que termine la última estación del round

#### Scenario: Round corto
- **WHEN** un round dura 10 segundos o menos
- **THEN** no se programa el aviso de 10 segundos para ese round

#### Scenario: Pausa y reanudación
- **WHEN** el usuario pausa y reanuda la sesión lineal
- **THEN** el aviso de 10 segundos se reprograma si todavía falta más de 10 segundos para el final del round y se omite si ese momento ya pasó

### Requirement: Límite de notificaciones de iOS
La sesión lineal SHALL mantener el total de avisos programados (límites de fase, campanas de inicio y avisos de 10 segundos) en 64 o menos para cada día del catálogo V5.

#### Scenario: Martes y jueves
- **WHEN** se programan los avisos de la sesión lineal del martes o del jueves
- **THEN** el total de avisos es 50 o menos

#### Scenario: Resto de los días
- **WHEN** se programan los avisos de la sesión lineal del lunes, miércoles o viernes
- **THEN** el total de avisos es 64 o menos

#### Scenario: Sin avisos duplicados
- **WHEN** el aviso de 10 segundos coincide con un límite de fase
- **THEN** se programa un solo aviso en ese instante
