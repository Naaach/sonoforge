# 13 — Controladores MIDI: detección y autoasignación

> **Estado:** implementado en `src/lib/midi-profiles.ts` y `stores/midi.svelte.ts`. Las tablas de CC de esta página
> están marcadas por **cuánto se ha podido verificar**: no se han probado con hardware real salvo que se diga.

## 1. ¿Se puede saber el modelo?

Solo en parte. La Web MIDI API entrega por cada entrada `id`, `name`, `manufacturer`, `state` y `version`. **No** hay
identificador de modelo ni respuesta a «Identity Request» (SysEx, que además exige un permiso aparte y no es
fiable). Por eso la detección es por **texto**: se busca un patrón en «fabricante + nombre» (por ejemplo `/mpk\s*mini/i`).

Consecuencias:

- Funciona con los modelos cuyo nombre incluye algo reconocible; el nombre puede variar por sistema operativo y puerto
  (`MPK mini 3`, `MPK Mini Plus`, `Akai MPK mini MK3 MIDI 1`…).
- Un mismo patrón puede abarcar modelos con CC distintos (un `MPK` a secas cogería también los MPK249/261, que no usan
  los mismos CC). Por eso el patrón exige `mini`.
- Soporte del navegador: Chrome, Edge y Opera sí; Firefox pide permiso; Safari no tiene Web MIDI.

## 2. Estrategia en dos capas

1. **Perfil por nombre** cuando el modelo es conocido **y** su tabla está contrastada (hoy: MPK Mini).
2. **Perfil «Automático»** para todo lo demás: no necesita saber el modelo ni sus CC. Los **primeros ocho CC distintos
   que muevas** se asignan, en orden, a cutoff · resonancia · ataque · release · env. filtro · LFO rate · LFO depth ·
   volumen. Se excluyen CC 1 (rueda de mod), 7 y 10 (volumen/pan de canal), 64 (sustain) y 120+ (modo de canal).
   Lo asignado se guarda y se ve en el aviso inferior; «Restablecer» y MIDI Learn siguen disponibles.

Reglas: la detección nunca pisa asignaciones hechas a mano (solo cambia de perfil si las asignaciones actuales son las
del perfil anterior) ni la elección manual del perfil.

## 3. Controladores habituales

| Controlador | Detección | Knobs de fábrica | Verificación |
|---|---|---|---|
| Akai **MPK Mini** (original, MK2, MK3, Plus) | `/mpk\s*mini/i` | CC 70–77 | Contrastado para MK3 (guía de Omnisphere: knob 1 = CC 70 … knob 8 = CC 77) y el MPK mini original (70–77). Plus: **sin verificar**. Editable con el editor de Akai. |
| Novation **Launchkey Mini** | `/launchkey/i` | CC 21–28 | **Sin verificar** para el Mini MK3: 21–28 es lo documentado para el Launchkey original. Los knobs se reasignan en Novation Components. |
| Arturia **MiniLab 3** | — (cae en Automático) | no verificado | Solo se ha confirmado el encoder principal (CC 114 en modo Arturia, 28 en modo DAW). |
| Native Instruments **Komplete Kontrol M32** | — (Automático) | CC 14… (según un foro) | **Sin verificar**; en modo MIDI solo los encoders mandan CC. |
| M-Audio **Oxygen Pro Mini** y similares | — (Automático) | depende del preset | Los knobs mandan lo que diga el preset activo: no hay tabla única. |
| Alesis V25, Korg nanoKONTROL2/microKEY… | — (Automático) | no consultado | No se pudo contrastar. |

Los modelos sin fila fija **no** se han inventado: caen en «Automático», que funciona igual sin tabla.

## 4. Pendiente

- Probar con hardware real (al menos MPK Mini, Launchkey Mini y un controlador de otra marca).
- Si se verifica un modelo (con su manual o un monitor MIDI), añadir su perfil en `PROFILES` con su patrón y un test.
- Pads: los del MPK mandan notas, normalmente por el canal 10; el aviso (`MidiHud`) los trata así, pero no está verificado
  en todos los modelos.
