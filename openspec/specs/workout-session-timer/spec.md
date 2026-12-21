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
