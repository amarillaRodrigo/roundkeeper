# Spec Delta

## MODIFIED Requirements

### Requirement: Sesión lineal de bloques cronometrados
El catálogo SHALL exponer por día una `linear_session` que encadena en orden los bloques `rounds` y `circuit` del día, comienza con una fase de preparación de 60 s antes del primer bloque, inserta 60 s de transición entre bloques consecutivos y excluye la elíptica (`cardio`). La sesión SHALL exponer `preparation_duration_seconds` y `transition_duration_seconds`.

#### Scenario: Fase de preparación inicial
- **WHEN** se consulta la `linear_session` de un día con al menos un bloque cronometrado
- **THEN** su primera fase es de tipo `rest`, dura 60 s, no tiene guía y se etiqueta `Preparación · Preparar <primer bloque>`, y `preparation_duration_seconds` es 60

#### Scenario: Sesión lineal del lunes
- **WHEN** se consulta el lunes
- **THEN** su `linear_session` empieza con 60 s de preparación para el Double-End Bag, encadena Double-End Bag y Sombra de contraste con una transición de 60 s entre ambos y no incluye fuerza ni core

#### Scenario: Sesión lineal del martes
- **WHEN** se consulta el martes
- **THEN** su `linear_session` empieza con 60 s de preparación para Soga pliométrica, encadena Soga pliométrica, Double-End Bag y Circuito metabólico con 60 s de transición entre bloques y no incluye la Bici elíptica

#### Scenario: Día con un solo bloque cronometrado
- **WHEN** se consulta el viernes
- **THEN** su `linear_session` contiene 60 s de preparación seguidos de la Activación con soga, sin transiciones entre bloques

#### Scenario: Día de descanso
- **WHEN** se consulta sábado o domingo
- **THEN** `linear_session` es nula
