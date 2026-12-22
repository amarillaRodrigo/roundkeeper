# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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
