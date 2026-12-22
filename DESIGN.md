---
name: Roundkeeper
description: Identidad de arena nocturna para el temporizador y la guía de entrenamiento de Roundkeeper.
colors:
  arena-black: "#111214"
  surface: "#1B1D1E"
  concrete-shadow: "#2D2E2C"
  concrete-lit: "#4E4F4B"
  line: "#383936"
  text-muted: "#A6A49C"
  danger-text: "#E3908A"
  error-text: "#E58C86"
  canvas-deep: "#133F4F"
  canvas-mid: "#1E5C70"
  canvas-lit: "#2A7289"
  corner-red: "#8F2426"
  corner-red-deep: "#6B1B1D"
  brass-gold: "#C9A732"
  cream: "#D2D0C8"
  ice-blue: "#6AAEB8"
  leather-bronze: "#8C5A3C"
typography:
  timer:
    fontFamily: "System"
    fontSize: "68px"
    fontWeight: 800
    lineHeight: "74px"
    letterSpacing: "-1.5px"
    fontFeature: "tnum"
  display:
    fontFamily: "System"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: "38px"
    letterSpacing: "-0.6px"
  title:
    fontFamily: "System"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: "32px"
    letterSpacing: "-0.3px"
  heading:
    fontFamily: "System"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: "28px"
  body:
    fontFamily: "System"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: "25px"
  secondary:
    fontFamily: "System"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "21px"
  label:
    fontFamily: "System"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: "16px"
    letterSpacing: "1.2px"
  button:
    fontFamily: "System"
    fontSize: "15px"
    fontWeight: 800
    lineHeight: "20px"
    letterSpacing: "1px"
  pill:
    fontFamily: "System"
    fontSize: "12px"
    fontWeight: 800
    lineHeight: "16px"
    letterSpacing: "1.1px"
rounded:
  sm: "10px"
  md: "16px"
  lg: "20px"
  xl: "28px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "20px"
  xl: "28px"
  screen: "20px"
components:
  button-primary:
    backgroundColor: "{colors.corner-red}"
    textColor: "{colors.cream}"
    rounded: "{rounded.md}"
    height: "56px"
  button-primary-pressed:
    backgroundColor: "{colors.corner-red-deep}"
  button-secondary:
    backgroundColor: "{colors.concrete-shadow}"
    textColor: "{colors.cream}"
    rounded: "{rounded.md}"
    height: "56px"
  button-danger:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.danger-text}"
    rounded: "{rounded.md}"
    height: "56px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.cream}"
    rounded: "{rounded.lg}"
    padding: "18px"
  timer-panel:
    backgroundColor: "{colors.canvas-deep}"
    textColor: "{colors.cream}"
    rounded: "{rounded.xl}"
    padding: "16px"
  chip-punch:
    backgroundColor: "{colors.corner-red}"
    textColor: "{colors.cream}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  chip-move:
    backgroundColor: "{colors.canvas-mid}"
    textColor: "{colors.cream}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  chip-exercise:
    backgroundColor: "{colors.concrete-lit}"
    textColor: "{colors.cream}"
    rounded: "{rounded.sm}"
    padding: "6px 10px"
  pill-phase-work:
    backgroundColor: "{colors.corner-red}"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  pill-phase-prep:
    backgroundColor: "{colors.ice-blue}"
    textColor: "{colors.arena-black}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  pill-phase-rest:
    backgroundColor: "{colors.canvas-mid}"
    textColor: "{colors.cream}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
  pill-phase-transition:
    backgroundColor: "{colors.brass-gold}"
    textColor: "{colors.arena-black}"
    rounded: "{rounded.pill}"
    padding: "6px 12px"
---

# Design System: Roundkeeper

## Overview

**Creative North Star: "La lona de noche"**

Roundkeeper se viste como una arena de boxeo cuando se apagan las luces del público: el fondo es negro profundo, la lona azul petróleo queda iluminada en el centro y las esquinas se marcan en rojo carmesí, ocre y celeste. La interfaz no es un panel de gimnasio genérico ni una app de fitness con tarjetas claras: es un marcador de ring, hecho para leerse a distancia, con el teléfono apoyado en el piso o en una silla y las manos ocupadas.

Todo el sistema es **oscuro por carácter**, no por moda. El entrenamiento suele hacerse de noche o en interiores con luz baja, y la pantalla es la única fuente de luz frente al usuario. El negro `#111214` es el aire alrededor del ring; la lona (`#133F4F` → `#1E5C70` → `#2A7289`) es la superficie protagonista donde vive el temporizador; el carmesí `#8F2426` es la acción y el trabajo; el ocre `#C9A732` marca transición, pausa y los últimos 10 segundos; el celeste `#6AAEB8` ordena preparación, etiquetas y progreso.

La tipografía es San Francisco del sistema, sin fuentes decorativas: pesada y ajustada para títulos y dígitos, con etiquetas en mayúsculas espaciadas que funcionan como cartelera de pelea. El movimiento es mínimo (estados de pulsado, sin animaciones decorativas) porque la app se usa con guantes y a distancia.

**Key Characteristics:**
- Fondo negro arena con tarjetas apenas elevadas por tono y borde, sin sombras difusas.
- Panel de lona azul petróleo compacto como componente firma del temporizador: fase, tiempo grande, título de la fase y progreso en una sola pieza, sin círculo.
- Rojo carmesí reservado a la acción principal y a la fase de trabajo; nunca como decoración suelta.
- Ocre y celeste con significado funcional: transición/últimos 10 s/pausa y preparación/información.
- Texto crema `#D2D0C8`, nunca blanco puro; secundarios en gris cálido derivado.
- Botones de 56 pt, etiquetas en mayúsculas y cifras tabulares.

## Colors

La paleta parte de los códigos aportados por el usuario (arena de noche) y suma cuatro tonos de soporte derivados para superficies, líneas y textos secundarios accesibles sobre fondo oscuro.

### Dominante — Lona azul petróleo
- **Canvas Deep** (`#133F4F`): fondo del panel del temporizador y superficie de descanso.
- **Canvas Mid** (`#1E5C70`): borde del panel de lona, chips de movimiento y píldora de descanso. Contraste con crema: 4.82:1.
- **Canvas Lit** (`#2A7289`): borde de tarjeta de "hoy" y acentos de foco. Es color de luz y estructura, no de texto pequeño.

### Acento principal — Carmesí de esquina
- **Corner Red** (`#8F2426`): fondo del botón primario, píldora de trabajo y chips de golpe. Contraste con crema: 5.55:1.
- **Corner Red Deep** (`#6B1B1D`): estado pulsado del botón primario y bordes de acciones destructivas. Contraste con crema: 7.56:1.

### Acento secundario — Ocre
- **Brass Gold** (`#C9A732`): píldora de transición, estado pausado, indicador de sesión completada, dígito y progreso en los últimos 10 segundos de trabajo, y etiqueta de bloques de fuerza. Contraste con negro: 8.08:1; con `surface`: 7.30:1; sobre `canvas-mid` solo se usa en texto grande (3.21:1).

### Neutros claros
- **Cream** (`#D2D0C8`): texto principal, dígitos del temporizador y texto sobre rojo, lona y concreto. Contraste con `arena-black`: 12.13:1.
- **Text Muted** (`#A6A49C`, derivado): textos secundarios, metadatos y notas. Contraste con `surface`: 6.78:1; con `concrete-shadow`: 5.47:1; con `canvas-deep`: 4.54:1. No se usa sobre `canvas-mid`.
- **Ice Blue** (`#6AAEB8`): etiquetas de sección, píldora de preparación, títulos de "siguiente", progreso normal y enlace de volver. Contraste con negro: 7.46:1; con `surface`: 6.74:1.

### Neutros oscuros y estructura
- **Arena Black** (`#111214`): fondo de la app, texto sobre ocre y celeste, y superficies internas oscuras.
- **Surface** (`#1B1D1E`, derivado): fondo de tarjetas, avisos y estado del botón destructivo.
- **Concrete Shadow** (`#2D2E2C`): botón secundario, píldora neutra y bordes de chips.
- **Concrete Lit** (`#4E4F4B`): borde del botón secundario, borde del chip de ejercicio y separadores fuertes. No se usa como texto (2.27:1 sobre negro).
- **Line** (`#383936`, derivado): borde de 1 px de tarjetas y divisores internos.

### Estado
- **Danger Text** (`#E3908A`, derivado del carmesí): texto del botón "Terminar sesión". Contraste con `surface`: 6.95:1.
- **Error Text** (`#E58C86`, derivado): mensajes de error de carga o almacenamiento. Contraste con `surface`: 6.79:1.

### Bronce
- **Leather Bronze** (`#8C5A3C`): tono de cuero reservado para ilustración, iconografía o acentos de identidad a gran escala. No se usa en texto pequeño ni en controles (3.25:1 sobre negro).

### Named Rules
**La Regla de la Lona.** El panel del temporizador siempre es azul petróleo plano y compacto, con el tiempo como protagonista; ninguna otra tarjeta usa ese fondo. Si todo es lona, nada es lona.

**La Regla del Rojo con Oficio.** El carmesí solo aparece en acciones principales, fase de trabajo y chips de golpe. Nunca se usa como adorno, fondo de página ni color de texto sobre negro.

**La Regla del Color con Etiqueta.** Cada color de fase (trabajo, preparación, descanso, transición, pausa) va acompañado siempre de una etiqueta escrita; el color acelera la lectura, no la reemplaza.

## Typography

**Display / Body / Label Fonts:** San Francisco del sistema (`System`). Los títulos y dígitos usan pesos 700–800 con tracking negativo leve; las etiquetas usan 12 px en mayúsculas con tracking de 1.1–1.2 px. No se incorporan fuentes externas.

### Hierarchy
- **Timer** (peso 800, 68 px, línea 74 px, tracking -1.5 px, cifras tabulares `tnum`): único dígito del panel de lona, arriba a la derecha junto a la píldora de fase; se achica automáticamente si el ancho no alcanza y en últimos 10 s de trabajo pasa a ocre.
- **Display** (peso 800, 34 px, línea 38 px, tracking -0.6 px): nombre del día en el detalle, título de la app.
- **Title** (peso 800, 28 px, línea 32 px, tracking -0.3 px): nombre del día en el catálogo, título de la tarjeta de entrenamiento.
- **Heading** (peso 700, 22 px, línea 28 px): títulos de tarjetas y ejercicio actual; también el título de sesión en entrenamiento activo y descanso (22 px, peso 800).
- **Body** (peso 400, 17 px, línea 25 px): descripciones, resúmenes y pasos de la guía.
- **Secondary** (peso 400, 14 px, línea 21 px): duración, equipamiento, notas y textos de apoyo.
- **Label** (peso 700, 12 px, línea 16 px, tracking 1.2 px, mayúsculas): etiquetas de sección, "siguiente", "cardio · informativo", "ejercicio x de y".
- **Button** (peso 800, 15 px, línea 20 px, tracking 1 px, mayúsculas): texto de todos los botones de acción.
- **Pill** (peso 800, 12 px, línea 16 px, tracking 1.1 px, mayúsculas): fases, "hoy", tipo de bloque y "serie x de y".

## Layout

- Una sola columna, scroll vertical, padding horizontal de 20 px, superior de 16 px e inferior de 32 px; separación entre bloques de 14 px.
- La jerarquía de cada pantalla es: encabezado (título + contexto), cuerpo (tarjetas o panel de lona) y acciones.
- **Timer anclado abajo:** durante el entrenamiento activo (y el descanso de fuerza/core) la pantalla se divide en un área superior con scroll —título de sesión y guía del round— y un pie fijo en la parte inferior con la fila de controles y debajo el panel de lona. El pie no hace scroll ni tapa el contenido; el área superior queda libre para contenido futuro (video o stream) sin que el temporizador lo oculte.
- En el pie el orden es: controles (pausar/reanudar y terminar) y, abajo de todo, el panel de lona. El pie se separa del área superior con una línea de 1 px en `line`, padding horizontal de 20 px, superior de 12 px e inferior de 12 px.
- **Objetivo de una sola pantalla:** la guía del round debe entrar en el área superior de un iPhone estándar sin desplazarse. Si una guía es excepcionalmente larga, el scroll sigue disponible.
- Los botones de ancho completo se apilan con 10 px de separación; cuando dos acciones comparten fila (pausar/reanudar y terminar), usan la variante compacta de 50 pt de alto y 13 px de texto, con 10 px entre sí.
- Áreas táctiles mínimas de 44 pt; los botones de acción miden 56 pt de alto (50 pt en compacto) y el enlace de volver tiene `hitSlop` de 8 px.
- En iPad/tablet la columna mantiene el mismo orden y crece el ancho disponible; no hay grillas multivista.

## Elevation & Depth

No hay sombras: la profundidad se construye por capas tonales y bordes de 1 px. El negro arena es el nivel 0, las tarjetas usan `surface` con borde `line`, los elementos elevados (botón secundario, píldora neutra) usan `concrete-shadow` y el panel de lona se recorta con borde `canvas-mid`.

**Shadow Vocabulary:** ninguno. No se agregan sombras difusas, halos ni `elevation` en Android.

## Shapes

- Tarjetas: radio 20 px; panel de lona: radio 28 px; botones: radio 16 px; chips: radio 10 px; píldoras y barra de progreso: radio completo.
- Los bordes son de 1 px en tarjetas, panel de lona, botones secundarios y destructivos.
- No se usan barras laterales de color, sombras duras ni degradados: la lona es una superficie plana de color sólido con borde más claro.

## Components

**Botones (`ActionButton`).** Carácter de esquina de ring: altos, de ancho completo, texto en mayúsculas y peso 800. Variantes:
- **Primario**: fondo `corner-red`, borde `corner-red-deep`, texto crema; pulsado `corner-red-deep`. Se usa para iniciar entrenamiento, reanudar, completar serie y reintentar.
- **Secundario**: fondo `concrete-shadow`, borde `concrete-lit`, texto crema; pulsado `#242523`. Se usa para pausar, iniciar bloque, volver al día/catálogo y ver día.
- **Destructivo**: fondo `surface`, borde `corner-red-deep`, texto `danger-text`; pulsado `#1F1415`. Se usa solo para "Terminar sesión".
- **Compacto**: misma forma con alto mínimo de 50 pt, padding horizontal de 10 px y texto de 13 px con tracking de 0.8 px; se usa cuando dos acciones comparten fila (pausar/reanudar y terminar).
- Deshabilitado: opacidad 0.45 y sin respuesta al toque.
- Enlace de volver (`BackLink`): texto `ice-blue` de 16 px con peso 700, alto mínimo 44 pt, prefijo `‹`; pulsado con opacidad 0.6.

**Panel de lona (`TimerPanel`).** Componente firma. Fondo `canvas-deep` con borde `canvas-mid`, radio 28 px y padding de 16 px. Primera fila: píldora de fase a la izquierda y tiempo en crema de 68 px a la derecha (cifras tabulares, se achica si hace falta). Debajo: el título de la fase en crema de 19 px, sin repetir el nombre de la fase cuando ya está en la píldora (por ejemplo, "Preparación · Preparar Soga pliométrica" se muestra como "Preparar Soga pliométrica" bajo la píldora "Preparación"). Al pie: barra de progreso de 6 px con pista crema al 16 % y relleno `ice-blue` (ocre cuando quedan 10 s o menos de trabajo). Durante la pausa los dígitos se congelan y se muestra la píldora "Pausado" en ocre junto al título de sesión.

**Píldoras de fase (`Pill`).** Trabajo: carmesí con crema. Preparación: celeste con negro. Descanso: `canvas-mid` con crema. Transición: ocre con negro. Pausa y "Hoy": ocre con negro. Neutra: `concrete-shadow` con crema. Tipo de bloque: Fuerza en ocre con negro, Core en celeste con negro, Cardio informativo en neutra.

**Tarjetas (`sharedStyles.card`).** Fondo `surface`, borde `line` de 1 px, radio 20 px, padding 18 px, separación interna de 10 px. Título en `heading`; cuerpo en `body`; metadatos en `secondary`. Los divisores internos (bloques incluidos, ejercicios de fuerza) usan borde superior `line` de 1 px.

**Tarjeta de día (catálogo).** Nombre del día en `title`; píldora "Hoy" en ocre si corresponde; foco en crema 16 px; bloques en `secondary`; botón "Ver día" primario para el día de hoy y secundario para el resto; "Ver descanso" siempre secundario. El día de hoy lleva borde `canvas-lit`.

**Guía de round (`RoundGuideCard`).** Tarjeta compacta (padding 16 px, separación 8 px) con encabezado opcional en mayúsculas celestes de 11 px, título de 20 px, chips de pasos (golpe: carmesí; movimiento: `canvas-mid`; ejercicio: `concrete-lit`, todos con texto crema), descripción en crema de 15 px y detalles ("Defensa", "Pies", "Intensidad", "Foco") en el mismo cuerpo con la etiqueta en celeste. La notación queda en 13 px con color secundario.

**Tarjeta de entrenamiento (detalle del día).** Título de sesión en `title`; resumen en `body`; duración y reglas de avance en `secondary`; bloques incluidos numerados (la numeración es la secuencia real) con título crema 17 px y detalles en `secondary`; botón primario "Iniciar entrenamiento".

**Estado completado.** Tarjeta `surface` con etiqueta en mayúsculas: "Sesión completada" en ocre o "Sesión finalizada" en `secondary`, título de la sesión y botón para volver al día.

## Do's and Don'ts

### Do:
- **Do** mantener el fondo `#111214` en todas las pantallas y el panel de lona `#133F4F`/`#1E5C70`/`#2A7289` exclusivamente para el temporizador.
- **Do** usar crema `#D2D0C8` para texto principal y `#A6A49C` para secundario; nunca blanco puro.
- **Do** acompañar cada fase con su píldora escrita y su color correspondiente.
- **Do** mantener el temporizador anclado en la parte inferior de la pantalla durante el entrenamiento activo, con la guía del round arriba en el área con scroll y los controles en fila compacta justo encima del panel de lona.
- **Do** mantener botones de 56 pt de alto (50 pt en compacto), texto en mayúsculas y ancho completo.
- **Do** usar cifras tabulares en el temporizador y en el contador de descanso.
- **Do** escribir en español rioplatense, directo, sin jerga técnica.

### Don't:
- **Don't** usar `PlatformColor` ni colores semánticos claros del sistema: la identidad es oscura y fija.
- **Don't** usar carmesí como texto sobre negro ni como fondo de tarjetas completas.
- **Don't** agregar sombras, degradados, vidrio esmerilado ni animaciones decorativas.
- **Don't** mostrar controles de prueba, URLs de API ni estados técnicos de sonido en la interfaz.
- **Don't** usar bronce `#8C5A3C` en texto pequeño o controles.
- **Don't** meter más de una acción primaria carmesí por tarjeta.
- **Don't** volver a un temporizador circular gigante ni a poner el panel de lona arriba de la guía durante la preparación o los rounds.
