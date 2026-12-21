import type { Module } from '../types';
import { clean } from '../patches';

export const m09: Module = {
  id: 'm09',
  n: 9,
  title: 'Síntesis FM',
  tagline: 'Un oscilador modula a otro: pocos operadores, infinitos parciales.',
  level: 'avanzado',
  lessons: [
    {
      id: 'm09-l1',
      title: 'Un oscilador modula a otro',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        osc2: { level: 0 },
        fm: { amount: 0, ratio: 2 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'En la **síntesis FM** (*Frequency Modulation*) un oscilador —el **modulador**— cambia la frecuencia de otro —la **portadora**— cientos de veces por segundo. El resultado no suena como dos notas, sino como un timbre completamente nuevo.'
        },
        {
          t: 'p',
          md: 'La magia: unos pocos operadores generan muchísimos parciales, incluso inarmónicos. Es la técnica detrás de la mayoría de campanas, pianos eléctricos, bajos metálicos y efectos «digitales» de los años 80.'
        },
        {
          t: 'challenge',
          id: 'ch-9-1',
          title: 'Activa la FM',
          md: 'Sube la **cantidad de FM** al **30 % o más** y toca. Tu seno limpio se convierte en un timbre brillante y metálico.',
          goal: {
            kind: 'param',
            path: 'fm.amount',
            op: 'gte',
            value: 0.3,
            label: 'Cantidad de FM al 30 % o más'
          },
          hint: 'Pestaña Osc → grupo «Sub · Ruido · FM» → knob «FM · cantidad».'
        },
        {
          t: 'quiz',
          id: 'q-9-1',
          q: '¿En qué consiste la síntesis FM?',
          options: [
            'Un oscilador modula la frecuencia de otro',
            'Se suman senos de distinta frecuencia',
            'Se recorta el espectro con un filtro'
          ],
          answer: 0,
          explain: 'FM = modulación de frecuencia: el modulador varía la frecuencia de la portadora y crea nuevos parciales.'
        }
      ],
      sources: ['chowning', 'roads']
    },
    {
      id: 'm09-l2',
      title: 'El ratio y los timbres metálicos',
      minutes: 5,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        fm: { amount: 0.5, ratio: 2 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'El **ratio** es la relación entre la frecuencia del modulador y la de la portadora. Con ratios **enteros** (1, 2, 3, 4…) los parciales resultantes son armónicos: suenan «musicales». Con ratios **no enteros** (2.5, 3.5…) aparecen parciales inarmónicos: campanas, gongs, metal.'
        },
        {
          t: 'p',
          md: 'En Sonoforge, el índice real es **8 × cantidad ÷ ratio**: si subes el ratio sin tocar la cantidad, el sonido también pierde bandas laterales. Para comparar ratios de forma justa, sube la cantidad en la misma proporción. Con ratio 1 aparecen todos los armónicos; con 2, solo los impares (hueco, como un clarinete); con 3,5, parciales salteados y no enteros: campana.'
        },
        {
          t: 'challenge',
          id: 'ch-9-2',
          title: 'Prueba un ratio inarmónico',
          md: 'Cambia el **Ratio** de la FM a **3,5** y escucha. El timbre se vuelve claramente más «metálico» que con ratios enteros.',
          goal: {
            kind: 'param',
            path: 'fm.ratio',
            op: 'between',
            min: 3.4,
            max: 3.6,
            label: 'Ratio FM de 3,5'
          },
          hint: 'Pestaña Osc → grupo «Sub · Ruido · FM» → knob «FM · ratio» → 3.5.'
        },
        {
          t: 'quiz',
          id: 'q-9-2',
          q: '¿Qué ratio FM produce un timbre más inarmónico y metálico?',
          options: ['Un ratio entero como 2', 'Un ratio no entero como 3.5', 'El ratio no influye'],
          answer: 1,
          explain: 'Los ratios no enteros generan parciales inarmónicos, responsables del carácter metálico o de campana.'
        }
      ],
      sources: ['chowning']
    },
    {
      id: 'm09-l3',
      title: 'El índice como brillo',
      minutes: 4,
      patch: clean({
        osc1: { wave: 'sine', level: 0.8 },
        fm: { amount: 0.15, ratio: 2.5 }
      }),
      note: 57,
      blocks: [
        {
          t: 'p',
          md: 'La **cantidad de FM** (el índice) decide cuánto se desvía la frecuencia de la portadora: a mayor índice, más parciales laterales y más brillo. Si la cantidad es 0, vuelves a tener un seno puro.'
        },
        {
          t: 'p',
          md: 'En un sintetizador FM clásico, una **envolvente** sobre el índice del modulador hace que el brillo caiga después del ataque: es el truco del piano eléctrico o de la campana.'
        },
        {
          t: 'challenge',
          id: 'ch-9-3',
          title: 'Llévalo al extremo',
          md: 'Sube la **cantidad de FM** al **70 % o más** y toca. Después bájala a 0 y compara: la misma nota, dos mundos.',
          goal: {
            kind: 'param',
            path: 'fm.amount',
            op: 'gte',
            value: 0.7,
            label: 'Cantidad de FM al 70 % o más'
          },
          hint: 'Pestaña Osc → grupo «Sub · Ruido · FM» → knob «FM · cantidad».'
        },
        {
          t: 'quiz',
          id: 'q-9-3',
          q: 'Al aumentar el índice (cantidad) de FM, el sonido…',
          options: [
            'Gana parciales laterales y brillo',
            'Se vuelve un seno puro',
            'Pierde todos los armónicos'
          ],
          answer: 0,
          explain: 'Más índice = más desviación de frecuencia = más bandas laterales = timbre más brillante y complejo.'
        }
      ],
      sources: ['chowning', 'roads']
    }
  ]
};
