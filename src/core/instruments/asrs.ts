import type { InstrumentDefinition } from '../types';

export const asrsInstrument: InstrumentDefinition = {
  id: 'asrs',
  code: 'ASRS-v1.1',
  name: 'Escala de Autoinforme para TDAH en Adultos (ASRS-v1.1)',
  shortName: 'ASRS-v1.1 (TDAH Adulto)',
  block: 'tdah',
  blockOrder: 1,
  estimatedMinutes: 4,
  timeframeLabel: 'Últimos 6 meses',
  instructions:
    'Por favor, responda las siguientes preguntas evaluándose a sí mismo/a según cómo se ha sentido y comportado durante los últimos 6 meses.',
  responseFormat: 'likert',
  defaultOptions: [
    { value: 0, label: 'Nunca', shortLabel: '0 Nunca' },
    { value: 1, label: 'Raramente', shortLabel: '1 Raramente' },
    { value: 2, label: 'Algunas veces', shortLabel: '2 Algunas veces' },
    { value: 3, label: 'A menudo', shortLabel: '3 A menudo' },
    { value: 4, label: 'Muy frecuentemente', shortLabel: '4 Muy frec.' },
  ],
  sourceCitation:
    'Kessler, R. C., Adler, L., Ames, M., et al. (2005). World Health Organization Adult ADHD Self-Report Scale (ASRS-v1.1).',
  items: [
    { id: 'asrs_1', number: 1, text: '¿Con qué frecuencia tiene dificultades para terminar los detalles finales de un proyecto, una vez que ya ha completado las partes más difíciles?', section: 'Parte A — Cribado inicial', subscale: 'inatencion' },
    { id: 'asrs_2', number: 2, text: '¿Con qué frecuencia tiene dificultad para poner las cosas en orden cuando debe realizar una tarea que requiere organización?', section: 'Parte A — Cribado inicial', subscale: 'inatencion' },
    { id: 'asrs_3', number: 3, text: '¿Con qué frecuencia tiene problemas para recordar citas u obligaciones?', section: 'Parte A — Cribado inicial', subscale: 'inatencion' },
    { id: 'asrs_4', number: 4, text: 'Cuando tiene una tarea que requiere mucho esfuerzo mental, ¿con qué frecuencia la evita o retrasa comenzarla?', section: 'Parte A — Cribado inicial', subscale: 'inatencion' },
    { id: 'asrs_5', number: 5, text: '¿Con qué frecuencia se mueve o se inquieta con las manos o los pies cuando tiene que permanecer sentado/a durante mucho tiempo?', section: 'Parte A — Cribado inicial', subscale: 'hiperactividad' },
    { id: 'asrs_6', number: 6, text: '¿Con qué frecuencia se siente excesivamente activo/a y con la necesidad de hacer cosas, como si estuviera "impulsado/a por un motor"?', section: 'Parte A — Cribado inicial', subscale: 'hiperactividad' },
    { id: 'asrs_7', number: 7, text: '¿Con qué frecuencia comete errores por descuido cuando tiene que trabajar en un proyecto aburrido o difícil?', section: 'Parte B — Síntomas adicionales', subscale: 'inatencion' },
    { id: 'asrs_8', number: 8, text: '¿Con qué frecuencia tiene dificultad para mantener la atención cuando realiza un trabajo aburrido o repetitivo?', section: 'Parte B — Síntomas adicionales', subscale: 'inatencion' },
    { id: 'asrs_9', number: 9, text: '¿Con qué frecuencia tiene dificultad para concentrarse en lo que las personas le dicen, incluso cuando le están hablando directamente?', section: 'Parte B — Síntomas adicionales', subscale: 'inatencion' },
    { id: 'asrs_10', number: 10, text: '¿Con qué frecuencia pierde cosas o tiene dificultad para encontrarlas en su casa o en el trabajo?', section: 'Parte B — Síntomas adicionales', subscale: 'inatencion' },
    { id: 'asrs_11', number: 11, text: '¿Con qué frecuencia se distrae por la actividad o el ruido que hay a su alrededor?', section: 'Parte B — Síntomas adicionales', subscale: 'inatencion' },
    { id: 'asrs_12', number: 12, text: '¿Con qué frecuencia se levanta de su asiento en reuniones u otras situaciones en las que se espera que permanezca sentado/a?', section: 'Parte B — Síntomas adicionales', subscale: 'hiperactividad' },
    { id: 'asrs_13', number: 13, text: '¿Con qué frecuencia se siente inquieto/a o nervioso/a?', section: 'Parte B — Síntomas adicionales', subscale: 'hiperactividad' },
    { id: 'asrs_14', number: 14, text: '¿Con qué frecuencia tiene dificultad para relajarse y descansar cuando dispone de tiempo para sí mismo/a?', section: 'Parte B — Síntomas adicionales', subscale: 'hiperactividad' },
    { id: 'asrs_15', number: 15, text: '¿Con qué frecuencia nota que habla demasiado cuando está en situaciones sociales?', section: 'Parte B — Síntomas adicionales', subscale: 'hiperactividad' },
    { id: 'asrs_16', number: 16, text: 'Cuando está en una conversación, ¿con qué frecuencia se sorprende terminando las frases de las personas con las que habla antes de que ellas mismas las terminen?', section: 'Parte B — Síntomas adicionales', subscale: 'hiperactividad' },
    { id: 'asrs_17', number: 17, text: '¿Con qué frecuencia tiene dificultad para esperar su turno en situaciones en las que se requiere hacerlo?', section: 'Parte B — Síntomas adicionales', subscale: 'hiperactividad' },
    { id: 'asrs_18', number: 18, text: '¿Con qué frecuencia interrumpe a otras personas cuando están ocupadas?', section: 'Parte B — Síntomas adicionales', subscale: 'hiperactividad' },
  ],
};
