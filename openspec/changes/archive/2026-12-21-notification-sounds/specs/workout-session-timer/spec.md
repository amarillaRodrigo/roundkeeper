# Spec Delta

## ADDED Requirements

### Requirement: Campana al inicio de cada round
En la sesión lineal, el sistema SHALL programar un aviso con sonido de campana al inicio de cada round: uno de arranque para el primer round y, en los rounds siguientes, el aviso del límite de descanso o transición que los inicia.

#### Scenario: Primer round
- **WHEN** el usuario inicia la sesión lineal
- **THEN** se programa un aviso de campana aproximadamente 1 segundo después del inicio con el nombre del primer round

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
