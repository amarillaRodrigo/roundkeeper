# workout-catalog Specification

## Purpose

Expone el catálogo completo de rutinas V5 por día y bloque, con descripciones de round explícitas para guardia ortodoxa y una sesión lineal que encadena los bloques cronometrados.

## Requirements

### Requirement: Catálogo V5 completo por día
El sistema SHALL exponer los cinco días de entrenamiento de V5 (lunes a viernes) con todos sus bloques y sábado y domingo como días de descanso, transcritos de `ENTRENOS_V5.md` sin modificar el proyecto original.

#### Scenario: Consultar el resumen del catálogo
- **WHEN** la app solicita la lista de días
- **THEN** recibe los siete días en orden (lunes a domingo) con su foco y sus bloques, y sábado y domingo marcados como descanso

#### Scenario: Consultar un día de entrenamiento
- **WHEN** la app solicita el detalle del lunes
- **THEN** recibe sus cuatro bloques (fuerza de empuje, Double-End Bag, sombra de contraste y core) con sus ejercicios, rounds y duraciones

#### Scenario: Consultar un día inexistente
- **WHEN** la app solicita un día que no existe en el catálogo
- **THEN** la API responde 404 con un mensaje de error y no se inicia ninguna sesión

#### Scenario: API no disponible
- **WHEN** la app no puede cargar el catálogo porque la API no responde
- **THEN** muestra un error claro y no permite iniciar sesiones

### Requirement: Bloques de fuerza y core con ejercicios
Cada bloque de fuerza o core SHALL incluir por ejercicio nombre, descripción, series, reps objetivo, tempo y descanso, usando los datos de V5 y valores numéricos por defecto cuando V5 expresa un rango.

#### Scenario: Bloque de empuje del lunes
- **WHEN** se consulta el bloque de fuerza del lunes
- **THEN** contiene los cuatro ejercicios A1 a D1 con sus series, reps, tempo y descanso (por ejemplo, A1: 4 series × 8–10 reps, tempo 4010, descanso 120 s)

#### Scenario: Rango con valor por defecto
- **WHEN** V5 indica un rango como "3–4 series" o "90–120 s"
- **THEN** el ejercicio conserva el texto original del rango y el temporizador usa el valor por defecto documentado (3 series y 90 s)

#### Scenario: Core finalizador
- **WHEN** se consulta el core Dead Bug del lunes
- **THEN** aparece con 3 series, 10 reps lentas por lado, tempo 3130 y descanso de 60 s

### Requirement: Rondas de boxeo con descripción explícita
Cada round de boxeo SHALL mostrar título, secuencia de golpes y movimientos con nombre y número, defensa, pies o salida, intensidad y foco. Las direcciones derecha e izquierda son siempre del usuario en guardia ortodoxa y no se usan términos ambiguos como "hacia afuera".

#### Scenario: Round con slip
- **WHEN** se consulta el Round 2 del Double-End Bag del lunes
- **THEN** su secuencia es Jab (1), Jab (1), Cruzado (2), Slip a tu derecha, Cruzado (2); la defensa indica slip a tu derecha y la notación "1-1-2 → slip derecha → 2" queda como texto secundario

#### Scenario: Round con salida en ángulo
- **WHEN** se consulta el Round 3 del Double-End Bag del lunes
- **THEN** su secuencia es Jab (1), Cruzado (2), Gancho izquierdo (3) y la salida es un paso en L hacia tu izquierda fuera de la línea central

#### Scenario: Sin direcciones ambiguas
- **WHEN** se revisan todas las guías de round del catálogo
- **THEN** ninguna usa "hacia afuera" o "hacia adentro" sin indicar tu derecha o tu izquierda

### Requirement: Bloques por intervalos y estaciones
El catálogo SHALL modelar soga, sombra, circuito metabólico y elíptica con sus rounds, segmentos por minuto y estaciones, de modo que la app conozca cada transición y la guía correspondiente de la sesión lineal, y la estructura de la elíptica informativa.

#### Scenario: Circuito metabólico del martes
- **WHEN** se consulta el circuito metabólico del martes
- **THEN** tiene 3 rounds de 4 estaciones de 45 s sin pausa entre estaciones y 60 s de descanso entre rounds

#### Scenario: Sombra de contraste del lunes
- **WHEN** se consulta el bloque de sombra del lunes
- **THEN** cada round tiene un segmento de 60 s con mangos y otro de 120 s sin peso

#### Scenario: Elíptica del martes
- **WHEN** se consulta la elíptica del martes
- **THEN** su bloque de cardio contiene 10 ciclos de 30 s rápidos y 30 s suaves seguidos de 15 min de Zona 2

#### Scenario: Sombra con isometría del jueves
- **WHEN** se consulta la sombra del jueves
- **THEN** cada round tiene segmentos de 120 s de sombra rápida, 45 s de isometría y 15 s de directos a máxima velocidad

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

### Requirement: Navegación de días y bloques
La app SHALL mostrar los días del catálogo, el detalle de cada día con sus bloques y permitir iniciar la sesión lineal y cada bloque de fuerza o core como sesiones independientes.

#### Scenario: Seleccionar un día
- **WHEN** el usuario elige Martes en la app
- **THEN** ve su sesión lineal con Soga pliométrica, Double-End Bag y Circuito metabólico, la Bici elíptica como bloque informativo sin botón y puede iniciar la sesión lineal

#### Scenario: Iniciar la sesión lineal
- **WHEN** el usuario inicia la sesión lineal del lunes
- **THEN** se abre una sola sesión cronometrada que encadena Double-End Bag y Sombra de contraste sin volver al día entre rounds ni entre bloques

#### Scenario: Elíptica informativa
- **WHEN** el usuario abre Martes o Jueves
- **THEN** la Bici elíptica se muestra con su resumen y estructura, sin botón para iniciar una sesión

#### Scenario: Día de descanso
- **WHEN** el usuario abre Sábado o Domingo
- **THEN** la app muestra el descanso total sin botón para iniciar una sesión
