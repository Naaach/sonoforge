# 02 — Requisitos no funcionales

Los requisitos no funcionales describen *cómo de bien* debe comportarse la aplicación. Se organizan
por categoría con criterios medibles siempre que sea posible.

---

## 1. Rendimiento y latencia

| ID | Requisito | Criterio |
|---|---|---|
| RNF-PER-1 | **Latencia de audio** al tocar por MIDI | ≤ 12 ms de ida y vuelta (objetivo); ≤ 20 ms aceptable en hardware modesto. |
| RNF-PER-2 | **Polifonía sin artefactos** | ≥ 8 voces simultáneas con < 1 % de "clicks" audibles. |
| RNF-PER-3 | **Fluidez visual** | Visualizaciones a ≥ 60 fps en un portátil de gama media; nunca bloquear el hilo de audio. |
| RNF-PER-4 | **Carga inicial** | ≤ 3 s en una conexión normal; ≤ 5 s en 4G. |
| RNF-PER-5 | **Uso de CPU/GPU** | El audio y las visualizaciones no deben impedir la interacción (sin jank perceptible). |
| RNF-PER-6 | **Aislamiento audio/UI** | La generación de audio corre en el **AudioWorklet** (hilo dedicado); la UI jamás bloquea el audio. |

**Estrategia:** el motor de audio vive en un `AudioWorklet` (no en el hilo principal); las
visualizaciones usan `requestAnimationFrame` y `AnalyserNode`; el renderizado gráfico se hace en
Canvas/WebGL con renderizado por lotes.

## 2. Compatibilidad

| ID | Requisito | Criterio |
|---|---|---|
| RNF-COM-1 | Navegadores objetivo | **Chrome / Edge (Chromium)** con soporte completo de Web MIDI + Web Audio. |
| RNF-COM-2 | Navegadores sin Web MIDI (Safari, Firefox) | Funcionalidad plena **sin MIDI** (teclado virtual + ratón), con aviso claro. |
| RNF-COM-3 | Sistemas operativos | Windows, macOS y Linux (escritorio). |
| RNF-COM-4 | Dispositivos de entrada | Cualquier teclado/controlador MIDI class-compliant, no solo el MPK Mini MK3. |
| RNF-COM-5 | Resolución | Responsive desde 1280 px de ancho; óptimo en 1440 px+. |
| RNF-COM-6 | Modo offline/PWA | La app debe poder funcionar sin conexión una vez cargada (cache de assets). |

## 3. Usabilidad y accesibilidad

| ID | Requisito | Criterio |
|---|---|---|
| RNF-ACC-1 | Estándar | **WCAG 2.1 nivel AA**. |
| RNF-ACC-2 | Navegación por teclado | Todos los controles operables sin ratón (focus visible y orden lógico). |
| RNF-ACC-3 | Contraste | Relación de contraste ≥ 4.5:1 para texto (≥ 3:1 para gráficos y UI). |
| RNF-ACC-4 | Daltonismo | La información de las visualizaciones no depende solo del color (forma/textura/posición). |
| RNF-ACC-5 | Reducción de movimiento | Respetar `prefers-reduced-motion`. |
| RNF-ACC-6 | Ayuda contextual | Tooltips y descripciones accesibles (ARIA) en todos los controles. |
| RNF-ACC-7 | Aprendizaje de la interfaz | Un usuario nuevo entiende el panel en ≤ 5 min (test de usabilidad). |

## 4. Fiabilidad y robustez

| ID | Requisito | Criterio |
|---|---|---|
| RNF-FIA-1 | Sin bloqueos en desconexión MIDI | Desconectar el teclado en plena sesión no rompe la app ni el audio. |
| RNF-FIA-2 | Recuperación de estado | Restaurar el último estado (preset, mapeo, lección) tras recargar la página. |
| RNF-FIA-3 | Manejo de errores de audio | Si el `AudioContext` se suspende, reanudarlo con una acción del usuario y avisar. |
| RNF-FIA-4 | Validación de datos | Los datos locales corruptos no impiden arrancar (migración/reset seguro). |
| RNF-FIA-5 | Límites de parámetros | Todo parámetro con rango acotado y saneamiento (sin valores NaN/Inf). |

## 5. Seguridad y privacidad

| ID | Requisito | Criterio |
|---|---|---|
| RNF-SEG-1 | **Sin backend** | No se recoge ni transmite ningún dato del usuario; 100 % local. |
| RNF-SEG-2 | Permisos | Solo se pide permiso MIDI y de audio cuando el usuario inicia la interacción. |
| RNF-SEG-3 | Sin rastreadores | Nada de analíticas de terceros ni cookies de seguimiento en v1. |
| RNF-SEG-4 | Datos exportados | El JSON exportado no contiene identificadores personales. |
| RNF-SEG-5 | Contenido de terceros | Las fuentes externas se enlazan (no se incrustan) para no cargar código ajeno. |

## 6. Mantenibilidad y calidad

| ID | Requisito | Criterio |
|---|---|---|
| RNF-MAN-1 | Lenguaje | TypeScript estricto (`strict: true`) en todo el código. |
| RNF-MAN-2 | Test | Cobertura ≥ 80 % en la lógica de audio/análisis y en el motor de validación de ejercicios. |
| RNF-MAN-3 | Arquitectura modular | Módulos desacoplados (audio / midi / ui / contenido) con contratos claros. |
| RNF-MAN-4 | Contenido declarativo | Las lecciones se definen como **datos** (JSON/TS), no código, para añadir contenido sin tocar lógica. |
| RNF-MAN-5 | Documentación | README, decisiones (ADR) y documentación del motor de audio. |

## 7. Escalabilidad

| ID | Requisito | Criterio |
|---|---|---|
| RNF-ESC-1 | Nuevo contenido sin recompilar | Añadir una lección/módulo = añadir un archivo de contenido, no reescribir componentes. |
| RNF-ESC-2 | Nuevos sintetizadores | La arquitectura del motor permite añadir FM, wavetable, granular como módulos. |
| RNF-ESC-3 | i18n | Textos de UI y de contenido con sistema de traducción preparado (aunque v1 sea solo ES). |
| RNF-ESC-4 | Backend futuro | La capa de persistencia abstrae el almacenamiento para migrar a servidor sin reescribir la app. |

## 8. Localización

| ID | Requisito | Criterio |
|---|---|---|
| RNF-LOC-1 | Idioma v1 | Español (con glosario ES↔EN para términos técnicos). |
| RNF-LOC-2 | Unidades | Sistema con unidades correctas (Hz, s, ms, dB, semitonos, %). |
| RNF-LOC-3 | Notación musical | Notas en notación internacional (C4 = Do central) con ayuda visual. |

---

## Resumen de umbrales clave

| Métrica | Objetivo | Aceptable |
|---|---|---|
| Latencia MIDI→audio | ≤ 12 ms | ≤ 20 ms |
| FPS visualización | ≥ 60 | ≥ 45 |
| Carga inicial | ≤ 3 s | ≤ 5 s |
| Voces simultáneas | ≥ 8 | ≥ 6 |
| Accesibilidad | WCAG 2.1 AA | — |
| Privacidad | 100 % local | — |
