# 05 — Experiencia de usuario y diseño visual

> Objetivo de diseño: **claro, moderno y refinado**. Nada de "plantilla por defecto": la interfaz
> debe transmitir precisión técnica y calma, dejando que las visualizaciones sean las protagonistas.

---

## 1. Principios de diseño

1. **El sonido es la interfaz.** Las visualizaciones y el panel del sintetizador dominan; el texto
   ocupa el espacio justo.
2. **Claridad por encima de ornamentación.** Jerarquía visual fuerte, pocos colores, mucho aire.
3. **Movimiento con intención.** Las animaciones explican causa-efecto, no decoran.
4. **Refinamiento en los detalles.** Tipografía cuidada, alineación, microinteracciones, estados
   vacíos y de error elegantes.
5. **Accesible por defecto.** Contraste AA, enfoque visible, sin depender solo del color.

---

## 2. Sistema de diseño

### 2.1 Paleta

Tema **oscuro por defecto** (idóneo para visualizaciones sobre fondo oscuro), con modo claro.

| Token | Oscuro | Claro | Uso |
|---|---|---|---|
| `--bg` | `#0B0E14` | `#F6F7F9` | Fondo principal |
| `--surface` | `#121722` | `#FFFFFF` | Paneles/cards |
| `--surface-2` | `#1A2130` | `#EDEFF3` | Superficies elevadas |
| `--border` | `#232B3A` | `#DDE1E8` | Bordes sutiles |
| `--text` | `#E8ECF4` | `#141922` | Texto principal |
| `--text-muted` | `#8A94A8` | `#5C6575` | Texto secundario |
| `--accent` | `#5B8CFF` | `#2F66E0` | Acciones/énfasis |
| `--accent-2` | `#34D399` | `#0E9F6E` | Éxito/correcto |
| `--warning` | `#F5A524` | `#B45309` | Avisos |
| `--danger` | `#F26D6D` | `#C53030` | Errores |

**Paleta de señal (visualizaciones):** colores diferenciados y legibles sobre fondo oscuro, con
forma/textura alternativa para daltonismo (no solo color). Ej.: onda = `#5B8CFF`, espectro =
`#34D399`, envolvente = `#F5A524`, modulación = `#C084FC`.

### 2.2 Tipografía

- **UI/cuerpo:** una sans-serif geométrica-humanista (p. ej. *Inter*) para claridad en pantalla.
- **Display/títulos:** opcional una segunda fuente con carácter (p. ej. *Space Grotesk* o similar)
  para titulares, usada con moderación.
- **Mono:** para valores numéricos, unidades y monitores MIDI (p. ej. *JetBrains Mono*).
- **Escala:** base 16 px; jerarquía clara (display 28–40, título 20–24, cuerpo 16, nota 13–14).

### 2.3 Espaciado, radios y sombras

- Espaciado en una escala de 4 px (4/8/12/16/24/32/48).
- Radios: 8 px (controles), 12 px (cards), 16 px (modales).
- Sombras suaves y de baja opacidad (solo donde aportan jerarquía), evitando el "elevado" excesivo.

### 2.4 Iconografía

- Iconos de línea fina, consistentes, con `aria-label`. Un solo set (p. ej. Lucide).
- Los controles del synth usan iconos reconocibles (oscilador = onda, filtro = embudo, etc.).

---

## 3. Layout general

```
┌──────────────────────────────────────────────────────────────────────────┐
│  Top bar:  logo · módulo/lección actual · estado MIDI · tema · ajustes   │
├───────────┬──────────────────────────────────────────────┬───────────────┤
│           │                                              │               │
│  Sidebar  │            Zona principal                     │  Panel        │
│  (naveg.  │   ┌────────────────────────────────────┐      │  lateral      │
│  curso /  │   │  Visualizaciones (osciloscopio,    │      │  (ayuda,      │
│  módulos) │   │  espectro, diagrama de señal)       │      │   fuentes,    │
│           │   └────────────────────────────────────┘      │   feedback)   │
│           │   ┌────────────────────────────────────┐      │               │
│           │   │  Panel del sintetizador (knobs,     │      │               │
│           │   │  secciones por módulo)               │      │               │
│           │   └────────────────────────────────────┘      │               │
│           │   ┌────────────────────────────────────┐      │               │
│           │   │  Lección / paso / ejercicio          │      │               │
│           │   └────────────────────────────────────┘      │               │
└───────────┴──────────────────────────────────────────────┴───────────────┘
```

- **Sidebar izquierda:** navegación del curso (módulos → lecciones), con progreso (checkmarks).
- **Zona central:** (1) visualizaciones arriba, (2) panel del synth, (3) contenido del paso actual.
- **Panel lateral derecho (contextual):** fuente citada, objetivo del paso, feedback del ejercicio,
  estado MIDI detallado. Se oculta en pantallas estrechas.

---

## 4. Pantallas principales (wireframes en texto)

### 4.1 Bienvenida / Onboarding

```
  [ logo Sonoforge ]                              [ continuar → ]
  ─────────────────────────────────────────────────────────────
        "Aprende a diseñar sonidos, desde cero."
        Un sintetizador real en tu navegador, con tu MPK Mini MK3.

        [ ① Conecta tu teclado ]   [ ② Toca tu primera nota ]   [ ③ Ve el sonido ]
  ─────────────────────────────────────────────────────────────
        Estado: ● Sin dispositivo MIDI   [ Buscar dispositivos ]
        Alternativa: [ Usar teclado virtual ]
```

### 4.2 Lección (modo aprendizaje)

```
  [◀ Módulo 3 · Filtros]          Lección 3.4 · Resonancia        [MIDI ✓] [☀] [⚙]
  ──────────────────────────────────────────────────────────────────────────────
  [curso] │  ┌─ Osciloscopio ──────────────┐  ┌─ Espectro ────────────────┐   │
  M0 ✓   │  │                             │  │                            │   │
  M1 ✓   │  └─────────────────────────────┘  └────────────────────────────┘   │
  M2 ✓   │  ┌─ Curva del filtro ──────────┐  ┌─ Envolvente ───────────────┐   │
  M3 ▶   │  │          (cutoff/Q)         │  │          (ADSR)            │   │
  ...    │  └─────────────────────────────┘  └────────────────────────────┘   │
         │  ┌─ Panel synth (sección filtro resaltada) ─────────────────────┐  │
         │  │   cutoff ◉────  Q ◉──   tipo [LP▾]  slope [12▾]              │  │
         │  └──────────────────────────────────────────────────────────────┘  │
         │  ┌─ Contenido del paso ─────────────────────────────────────────┐  │
         │  │  "La resonancia realza el pico en el cutoff..."  [fuente ↩]  │  │
         │  └──────────────────────────────────────────────────────────────┘  │
         │   [← Anterior]                    [Siguiente paso →]              │
```

### 4.3 Ejercicio "replica el sonido"

```
  Objetivo: "Replica este bajo"                    [🔊 Referencia] [▶ Tu sonido]
  ──────────────────────────────────────────────────────────────────────────────
   Puntuación: ████████░░ 78 %     Feedback: "Bien el filtro; sube la resonancia."
  ──────────────────────────────────────────────────────────────────────────────
  [Panel del synth completo para ajustar]      [ Me lo enseñas ]  [ Reintentar ]
```

### 4.4 Sandbox (práctica libre)

```
  [Sandbox]                                          [Preset ▾] [Save] [Init]
  ──────────────────────────────────────────────────────────────────────────────
  Visualizaciones (completas, sin restricciones)
  ──────────────────────────────────────────────────────────────────────────────
  Panel del sintetizador completo (todos los módulos disponibles)
```

---

## 5. Componentes clave

| Componente | Descripción y detalles de refinamiento |
|---|---|
| **Knob** | Arco de valor con relleno sutil, valor numérico al lado, tooltip con unidad. Responde a arrastre/rueda/escritura. Animación al llegar por MIDI (el arco "sigue" al knob físico). |
| **Fader/Slider** | Para envolventes y mezclas; con rejilla suave y marca de valor actual. |
| **Toggle/Selector** | Estados claros (on/off), sin ambigüedad. |
| **Teclado virtual** | Teclas iluminadas por velocity (brillo = fuerza); soporta clic y arrastre (glissando). |
| **Osciloscopio** | Trazo fino y suave, con retícula discreta y etiquetas de ejes. |
| **Espectro** | Barras/área con escala logarítmica; cursor de cutoff sincronizado con el filtro. |
| **Curva de filtro** | Curva de respuesta que se deforma en vivo al mover cutoff/resonancia. |
| **Diagrama de señal** | SVG del patch con "partículas" que fluyen; nodos clicables que abren su sección. |
| **Tarjeta de fuente** | Muestra autor/año/enlace de la fuente citada; discreta, no intrusiva. |

---

## 6. Estados de la interfaz

| Estado | Tratamiento |
|---|---|
| **Sin permiso MIDI** | Aviso claro con instrucciones y botón para reintentar; alternativa de teclado virtual. |
| **Navegador sin Web MIDI** | Mensaje informativo (Chrome/Edge) + teclado virtual activo. |
| **Dispositivo desconectado** | Estado sutil ("MPK Mini MK3 desconectado") sin interrumpir; audio sigue con teclado virtual. |
| **Audio suspendido** | Overlay con "Toca para activar el audio" (política de autoplay). |
| **Carga de contenido** | Esqueletos (skeleton) elegantes. |
| **Vacío (sin progreso)** | Onboarding de bienvenida + sugerencia de primer módulo. |
| **Ejercicio superado** | Celebración discreta y animación de progreso. |
| **Error** | Mensaje claro, sin jerga, con acción de recuperación. |

---

## 7. Microinteracciones

- Al tocar una nota MIDI: breve destello en el teclado virtual + arranque del osciloscopio.
- Al girar un knob físico: el knob virtual y la visualización asociada se mueven en sintonía.
- Al completar un paso: transición suave al siguiente, con indicador de progreso.
- Feedback del ejercicio: barra de puntuación animada + texto de pista.
- `prefers-reduced-motion`: desactiva animaciones no esenciales.

---

## 8. Responsive

- **Escritorio (≥ 1440 px):** layout completo de 3 columnas.
- **Portátil (1024–1439 px):** panel lateral derecho colapsable; sidebar izquierda compacta.
- **Tablet/móvil (< 1024 px):** stack vertical (visualizaciones → synth → contenido); experiencia
  principal es escritorio, móvil es de consulta.

---

## 9. Accesibilidad visual (resumen)

- Contraste AA en texto y ≥ 3:1 en gráficos.
- Enfoque visible y orden de tabulación lógico.
- Visualizaciones con leyendas de texto y diferenciación por forma, no solo color.
- Tooltips con `aria-describedby`; controles etiquetados con unidades.
- Soporte completo de teclado (Tab, flechas, Enter, Esc).
