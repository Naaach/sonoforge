# DESIGN — Sonoforge

> Dirección: **«cuaderno de laboratorio luminoso»**. Un instrumento de precisión sobre papel frío:
> mucho aire, tinta azul-noche, un solo acento de señal (ultramar) y gráficas que son las protagonistas.

## Principios

1. **El sonido es la interfaz.** Visualizaciones y controles mandan; el texto ocupa lo justo.
2. **Claro antes que decorado.** Fondo frío casi blanco, superficies blancas, hairlines de 1 px, sin glass ni gradientes.
3. **Un acento con oficio.** El ultramar marca señal, foco y acción; los demás colores (teal, ámbar, violeta) solo
   codifican datos (espectro, envolvente, modulación).
4. **Movimiento con causa.** Se anima lo que cambia por una acción (knob, teclado, puntuación); nada entra «porque sí».
5. **Accesible por defecto.** AA, foco visible, teclado operativo, `prefers-reduced-motion`.

## Tipografía

| Rol | Familia | Uso |
|---|---|---|
| Display | **Bricolage Grotesque Variable** (600) | Titulares, h1/h2, títulos de lección, cifras grandes |
| Texto / UI | **Archivo Variable** (400–650) | Cuerpo, botones, etiquetas, navegación |
| Datos | **JetBrains Mono Variable** | Lecturas (Hz, ms, %), etiquetas de ejes, monitor MIDI |

Autoalojadas con `@fontsource-variable/*` (woff2 en el bundle; sin peticiones a terceros).
Escala: hero clamp(46–86 px, line-height 0.96, tracking −0.035em) · h1 de página ≈ 36–54 px · cuerpo 16–17 px / 1.65 ·
títulos de card 13–14 px · datos 10–12 px. Medida de lectura ≤ 68 ch.

## Tokens (extracto de `src/app.css`)

### Color — tema claro

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#f3f5f9` | Fondo (porcelana fría) |
| `--surface` | `#ffffff` | Paneles, cards |
| `--surface-2` | `#eef1f6` | Rellenos, pestañas, gráficas |
| `--surface-3` | `#e3e8f1` | Pistas de barras, arcos de knobs |
| `--ink` | `#0e1424` | Texto principal; también fondo de bandas invertidas |
| `--ink-2` | `#46516a` | Texto secundario |
| `--ink-3` | `#758096` | Texto auxiliar / ejes |
| `--line` / `--line-strong` | `#dbe1ec` / `#bac5d8` | Hairlines / bordes activos |
| `--accent` / `--accent-strong` / `--accent-soft` | `#2b45ff` / `#1d32d4` / `#e7ecff` | Acción, foco, señal |
| `--ok` / `--ok-soft` | `#0b7a55` / `#ddf3e9` | Éxito / reto conseguido |
| `--warn` / `--danger` | `#965a05` / `#b62a41` | Avisos / error |
| `--viz-wave` `--viz-spectrum` `--viz-envelope` `--viz-mod` | `#2b45ff` `#0a8d80` `#c07a00` `#7a4ddb` | Datos (onda, espectro, envolvente, modulación) |

### Color — tema oscuro (`[data-theme="dark"]`)

`--bg #0b0f18` · `--surface #121a2a` · `--surface-2 #1a2437` · `--ink #edf1fa` · `--ink-2 #a9b5ca` ·
`--accent #8b9cff` (con `--accent-ink #0b0f18`) · `--ok #4ed3a3` · `--viz-wave #93a4ff` ·
`--viz-spectrum #3dd6b5` · `--viz-envelope #f2b55c` · `--viz-mod #b79bff`.

El piano mantiene colores **fijos** (teclas blancas `#ffffff`, negras `#131a2c`) para no invertirse en oscuro.

### Forma y profundidad

- Radios: 8 (controles pequeños) · 10–12 (botones, inputs, chips internos) · 14–18 (cards) · 22–26 (hero / banda de método).
- Sombras solo en elementos flotantes: `--shadow-1` (panel de laboratorio), `--shadow-2` (hero, toasts).
  El resto usa **borde de 1 px**, nunca borde + sombra a la vez.
- Elevación: `--shadow-1: 0 1px 2px … , 0 10px 30px -18px …`; `--shadow-2` equivalente más profunda.
- Pills solo para chips/botones de pestaña; los CTA usan radio 12–14.

## Layout

- Rail lateral de **236 px** (fondo `--surface`, borde derecho), sticky 100vh: marca, navegación (Inicio, Curso,
  Laboratorio, Progreso, Ajustes), estado MIDI y pie «Aprende haciendo». ≤ 900 px se convierte en barra superior
  horizontal con iconos; < 560 px oculta etiquetas (con `aria-label`).
- Topbar de 56 px, sticky: migaja (título de página/lección), chip de audio, botón de tema.
- Contenido: `max-width 1240px`, padding 32 px (20/14 en móvil).
- **Lección**: rejilla `minmax(0,1fr) 392px` (gap 40). Columna izquierda: título, bloques, fuentes, pie de navegación.
  Derecha: `LabPanel` sticky (top 74 px, `max-height: calc(100vh - 92px)` con scroll interno).
  ≤ 1024 px: una columna (laboratorio al final).
- **Laboratorio**: cabecera con select de preset + Guardar + Init; **banco de trabajo a dos paneles** — a la izquierda
  módulos por etapa (Generador → osciloscopio + osc; Filtro → curva interactiva + filtro; Envolvente → ADSR interactiva
  + envolventes; Modulación/FX/Voz), a la derecha el **espectro interactivo** y el **teclado** fijos (sticky).
- **Inicio**: hero a dos columnas (titular gigante + instrumento vivo con osciloscopio y teclado), lista de
  14 módulos, banda oscura de método (Toca · Modela · Comprueba), sección Akai con tabla de mapeo.

## Componentes

- **Knob**: SVG de 50 px; arco de 270° (pista `--surface-3`, valor `--accent`), puntero; lectura en mono;
  etiqueta debajo. Interacción: arrastre vertical (150 px = rango completo; Shift = fino), rueda, flechas,
  Inicio/Fin. `role="slider"` + ARIA. Cursor `ns-resize`/`grabbing`.
- **Segmented**: grupo de botones con fondo `--surface-2`; activo blanco con sombra mínima.
- **Cards de ejercicio**: borde 1 px y radio 14; quiz (opciones + estado correcto/error con soft-tints),
  reto (etiqueta Reto → estado; fondo `--ok-soft` cuando se cumple), réplica (puntuación grande + 4 barras +
  pista), prueba (borde discontinuo).
- **Piano**: teclas blancas en flex y negras absolutas; activo en `--accent`; etiqueta C en mono.
- **Canvas**: osciloscopio/espctro sobre `--surface-2` con retícula tenue; colores leídos por tema.
- **SVG**: curva de filtro con relleno al 9 %, línea de 0 dB discontinua, línea de cutoff ámbar; envolvente
  rellena (ámbar 10 %) con forma exponencial, fases A D S R, envolvente de filtro discontinua violeta.

## Estados y movimiento

- Hover: solo cambio de color/fondo (sin sombras nuevas). `:active` translateY(1px).
- Foco: `outline: 2px solid var(--focus-ring); outline-offset: 2px`.
- Toasts: abajo a la derecha, `--ink` de fondo, entrada `timbre-pop` 0.22 s.
- `prefers-reduced-motion` desactiva animaciones/transiciones; `scroll-behavior` pasa a auto.
- Selección de texto y scrollbars con los tokens del sistema.
- Estados vacíos: onboarding en Inicio, lección no encontrada, sin MIDI, etc.

## Accesibilidad

WCAG AA perseguido: cuerpo `--ink` sobre `--surface`/`--bg`; textos secundarios `--ink-2` (no gris plano);
`--ink-3` solo para metadatos; gráficas con etiquetas de texto (no solo color); iconos decorativos `aria-hidden`;
teclado operable (knobs, piano con Enter/Espacio, navegación, skip-link); `lang="es"`; `prefers-reduced-motion`.

## Lo que se evitó a propósito

Glassmorphism decorativo, gradientes de texto, sombras duras, eyebrows en mayúsculas, tarjetas idénticas
todas iguales, grillas decorativas, números sin secuencia real, emoji como iconos (se usa Lucide),
tipo de sistema como display, y motivos de «sinte analógico» de neón sobre negro.

## Capturas de referencia

`docs/capturas/inicio.png` · `leccion.png` · `laboratorio.png` · `replica-superada.png` · `inicio-oscuro.png` · `movil.png`


## Rama `ascii-ui` — estética terminal

- Todo en JetBrains Mono; títulos con marcas de markdown (`#`, `##`), botones `[ así ]`, esquinas `+` en las cajas, barras de progreso de bloques, separadores punteados y cursor parpadeante en la marca.
- Sin blancos ni negros puros: papel de ceniza `#e6e4da` / tinta `#272a26` (claro) y fósforo suave `#16181a` / `#cfd2c7` (oscuro). Acento verde apagado.
- Capa estructural en `src/ascii.css` (carga después de `app.css`); la paleta vive en los tokens de `app.css`.

- Iconos: caracteres de texto (`Ico.svelte`), sin SVG ni `lucide-svelte`. Logo en ASCII puro con `#` (`src/lib/ascii-logo.ts`) y pantalla de arranque una vez por sesión (`Boot.svelte`, desactivada con «reducir movimiento»).
- MIDI: perfiles de controlador (Akai MPK Mini MK3, Novation Launchkey Mini, Genérico) con detección por nombre del dispositivo; MIDI Learn para cualquier otro teclado.
