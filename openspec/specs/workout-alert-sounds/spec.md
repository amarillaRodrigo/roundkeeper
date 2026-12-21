# workout-alert-sounds Specification

## Purpose

Define los audios propios de las alertas de Roundkeeper, su instalación y disponibilidad en Expo Go, la selección de sonido por tipo de aviso, las pruebas manuales y los límites que iOS impone al sonido de las notificaciones.

## Requirements

### Requirement: Audios propios de alertas
La app SHALL incluir dos audios WAV propios, una campana de boxeo y una matraca de madera (clapper), en formato PCM apto para notificaciones locales de iOS y con duración menor a 30 segundos.

#### Scenario: Campana de boxeo
- **WHEN** se revisan los recursos de sonido de la app
- **THEN** existe un audio de campana de boxeo identificable como inicio de round

#### Scenario: Matraca de últimos 10 segundos
- **WHEN** se revisan los recursos de sonido de la app
- **THEN** existe un audio de matraca o clapper de madera, diferente de la campana, de 1 segundo de duración, con una ráfaga de clacks secos para avisar que quedan 10 segundos

#### Scenario: Formato compatible
- **WHEN** se inspeccionan los audios propios
- **THEN** ambos son WAV PCM mono de 44.1 kHz y duran menos de 30 segundos

### Requirement: Instalación de sonidos propios en el contenedor de la app
La app SHALL copiar los audios propios al directorio `Library/Sounds` de su contenedor antes de programar notificaciones, para que iOS pueda resolverlos como sonido de una notificación local; si la copia falla, SHALL continuar usando el sonido del sistema.

#### Scenario: Primer inicio
- **WHEN** la app inicia y los audios propios todavía no están en `Library/Sounds`
- **THEN** los copia y los marca como disponibles para las notificaciones

#### Scenario: Inicio posterior
- **WHEN** la app inicia y los audios propios ya están instalados
- **THEN** reutiliza la copia existente sin duplicar archivos

#### Scenario: Fallo de instalación
- **WHEN** la copia a `Library/Sounds` falla
- **THEN** la app marca los sonidos propios como no disponibles y los avisos usan el sonido del sistema sin interrumpir la sesión

### Requirement: Selección de sonido por tipo de aviso
La app SHALL usar la campana para los avisos de inicio de round, la matraca de madera para los avisos de últimos 10 segundos y el sonido del sistema para el resto de los avisos cuando los audios propios estén disponibles; si no están disponibles, SHALL usar el sonido del sistema en todos los avisos.

#### Scenario: Campana disponible
- **WHEN** se programa un aviso de inicio de round con sonidos propios disponibles
- **THEN** el aviso se programa con la campana de boxeo

#### Scenario: Matraca disponible
- **WHEN** se programa un aviso de últimos 10 segundos con sonidos propios disponibles
- **THEN** el aviso se programa con la matraca de madera

#### Scenario: Sin sonidos propios
- **WHEN** los audios propios no están disponibles
- **THEN** todos los avisos se programan con el sonido del sistema

### Requirement: Botones de prueba y estado de sonidos
La pantalla de catálogo SHALL mostrar botones para probar la campana y la matraca de últimos 10 segundos con un aviso local a los 5 segundos, y SHALL indicar si los sonidos propios están disponibles o si se está usando el sonido del sistema.

#### Scenario: Probar campana
- **WHEN** el usuario toca "Probar campana"
- **THEN** se programa un aviso local a los 5 segundos con la campana, o con el sonido del sistema si la campana no está disponible

#### Scenario: Probar 10 segundos
- **WHEN** el usuario toca "Probar 10 s"
- **THEN** se programa un aviso local a los 5 segundos con la matraca de madera, o con el sonido del sistema si no está disponible

#### Scenario: Estado visible
- **WHEN** la app determina la disponibilidad de los audios propios
- **THEN** la pantalla de catálogo indica si los sonidos propios están disponibles o si se usa el sonido del sistema

### Requirement: Límites de iOS documentados
El README SHALL documentar que el sonido propio en Expo Go es experimental, que depende de que iOS permita sonidos en notificaciones y de que Silencio o Focus no los supriman, y que un build nativo con el plugin `sounds` es la alternativa oficial.

#### Scenario: Documentación de límites
- **WHEN** se revisa el README
- **THEN** explica que el sonido propio en Expo Go es experimental, cómo funciona el fallback y cuál es la alternativa con un build nativo

#### Scenario: Silencio o Focus
- **WHEN** el iPhone está en Silencio o Focus
- **THEN** iOS puede suprimir o atenuar el sonido de los avisos y la app no lo evade

#### Scenario: Alert and system sounds
- **WHEN** el usuario desactiva "Alert and system sounds" para Roundkeeper o Expo Go
- **THEN** los avisos pueden llegar sin sonido y el README lo advierte
