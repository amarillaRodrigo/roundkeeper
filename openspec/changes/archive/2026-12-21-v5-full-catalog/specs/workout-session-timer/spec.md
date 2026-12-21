# Spec Delta

## ADDED Requirements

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
