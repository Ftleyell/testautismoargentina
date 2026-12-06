import type { InstrumentDefinition, ScaleOption } from '../types';

const SEC1_OPTIONS: ScaleOption[] = [
  { value: 1, label: 'Nunca o rara vez' },
  { value: 2, label: 'Una o más veces al día' },
  { value: 3, label: '15 o más veces al día' },
];

const SEC2_OPTIONS: ScaleOption[] = [
  { value: 1, label: 'Nunca o rara vez' },
  { value: 2, label: 'Leve u ocasional' },
  { value: 3, label: 'Marcado o notable' },
];

const SEC3_OPTIONS: ScaleOption[] = [
  { value: 1, label: 'Nunca o rara vez' },
  { value: 2, label: 'Leve u ocasional (no afecta a otros)' },
  { value: 3, label: 'Marcado o notable (a veces afecta a otros)' },
];

const SEC4_OPTIONS: ScaleOption[] = [
  { value: 1, label: 'Nunca o rara vez' },
  { value: 2, label: 'Leve u ocasional (no del todo resistente al cambio)' },
  { value: 3, label: 'Marcado o notable (tolera cambios solo cuando es necesario)' },
];

const SEC5_OPTIONS: ScaleOption[] = [
  { value: 1, label: 'Una variedad de actividades diferentes y flexibles elegidas por usted' },
  { value: 2, label: 'Intereses algo variados, aunque suele elegir las mismas actividades' },
  { value: 3, label: 'Casi siempre elige dentro de una gama restringida de actividades repetitivas' },
];

export const rbq2aInstrument: InstrumentDefinition = {
  id: 'rbq2a',
  code: 'RBQ-2A',
  name: 'Cuestionario de Conductas Repetitivas para Adultos (RBQ-2A)',
  shortName: 'RBQ-2A (Conductas Repetitivas)',
  block: 'tea',
  blockOrder: 3,
  estimatedMinutes: 4,
  instructions:
    'Indique con qué frecuencia o intensidad realiza actualmente las siguientes conductas o preferencias en su vida cotidiana.',
  responseFormat: 'likert',
  defaultOptions: SEC2_OPTIONS,
  sourceCitation:
    'Barrett, S. L., Uljarević, M., Baker, E. K., Richdale, A. L., Jones, C. R. G., & Leekam, S. R. (2015). Journal of Autism and Developmental Disorders, 45(11), 3680–3692.',
  items: [
    // Section 1: 1-5 (RMB)
    { id: 'rbq2a_1', number: 1, text: '¿Suele acomodar objetos en filas o siguiendo patrones?', section: 'Sección 1 — Frecuencia diaria', subscale: 'rmb', options: SEC1_OPTIONS },
    { id: 'rbq2a_2', number: 2, text: '¿Manipula objetos de forma repetitiva (p. ej., girar, dar vueltas, golpear, tamborilear, retorcer o chasquear algo reiteradamente)?', section: 'Sección 1 — Frecuencia diaria', subscale: 'rmb', options: SEC1_OPTIONS },
    { id: 'rbq2a_3', number: 3, text: '¿Gira sobre sí mismo/a dando vueltas una y otra vez?', section: 'Sección 1 — Frecuencia diaria', subscale: 'rmb', options: SEC1_OPTIONS },
    { id: 'rbq2a_4', number: 4, text: '¿Se balancea hacia adelante y hacia atrás, o de un lado a otro, estando sentado/a o de pie?', section: 'Sección 1 — Frecuencia diaria', subscale: 'rmb', options: SEC1_OPTIONS },
    { id: 'rbq2a_5', number: 5, text: '¿Camina de un lado a otro de manera repetitiva (p. ej., ir y venir por una habitación o recorrer el mismo camino)?', section: 'Sección 1 — Frecuencia diaria', subscale: 'rmb', options: SEC1_OPTIONS },
    // Section 2: 6-12
    { id: 'rbq2a_6', number: 6, text: '¿Realiza movimientos repetitivos con las manos y/o los dedos (p. ej., aletear, agitar o mover los dedos reiteradamente)?', section: 'Sección 2 — Movimientos e intereses sensoriales', subscale: 'rmb', options: SEC2_OPTIONS },
    { id: 'rbq2a_7', number: 7, text: '¿Siente fascinación por objetos específicos (p. ej., trenes, señales de tránsito u otros elementos)?', section: 'Sección 2 — Movimientos e intereses sensoriales', subscale: 'otros', options: SEC2_OPTIONS },
    { id: 'rbq2a_8', number: 8, text: '¿Le gusta observar objetos desde ángulos particulares o inusuales?', section: 'Sección 2 — Movimientos e intereses sensoriales', subscale: 'otros', options: SEC2_OPTIONS },
    { id: 'rbq2a_9', number: 9, text: '¿Tiene un interés especial por el olor de las personas o de los objetos?', section: 'Sección 2 — Movimientos e intereses sensoriales', subscale: 'otros', options: SEC2_OPTIONS },
    { id: 'rbq2a_10', number: 10, text: '¿Tiene un interés especial por la textura o el tacto de distintas superficies?', section: 'Sección 2 — Movimientos e intereses sensoriales', subscale: 'otros', options: SEC2_OPTIONS },
    { id: 'rbq2a_11', number: 11, text: '¿Tiene algún objeto especial que le guste llevar consigo a todas partes?', section: 'Sección 2 — Movimientos e intereses sensoriales', subscale: 'is', options: SEC2_OPTIONS },
    { id: 'rbq2a_12', number: 12, text: '¿Colecciona o acumula objetos de algún tipo?', section: 'Sección 2 — Movimientos e intereses sensoriales', subscale: 'is', options: SEC2_OPTIONS },
    // Section 3: 13-16 (IS)
    { id: 'rbq2a_13', number: 13, text: '¿Insiste en que las cosas en su casa permanezcan iguales (p. ej., los muebles en el mismo lugar o los objetos guardados y ordenados siempre de cierta forma)?', section: 'Sección 3 — Invarianza y detalles', subscale: 'is', options: SEC3_OPTIONS },
    { id: 'rbq2a_14', number: 14, text: '¿Se altera ante cambios mínimos en los objetos (p. ej., pequeñas manchas en la ropa o rayones menores en un objeto)?', section: 'Sección 3 — Invarianza y detalles', subscale: 'is', options: SEC3_OPTIONS },
    { id: 'rbq2a_15', number: 15, text: '¿Insiste en que ciertos aspectos de su rutina diaria permanezcan sin cambios?', section: 'Sección 3 — Invarianza y detalles', subscale: 'is', options: SEC3_OPTIONS },
    { id: 'rbq2a_16', number: 16, text: '¿Insiste en hacer las cosas de una manera determinada o en rehacerlas hasta que queden "exactamente bien"?', section: 'Sección 3 — Invarianza y detalles', subscale: 'is', options: SEC3_OPTIONS },
    // Section 4: 17-19
    { id: 'rbq2a_17', number: 17, text: '¿Reproduce la misma música, juego o video, o lee el mismo libro una y otra vez?', section: 'Sección 4 — Rutinas de consumo y vestimenta', subscale: 'is', options: SEC4_OPTIONS },
    { id: 'rbq2a_18', number: 18, text: '¿Insiste en usar la misma ropa o se niega a usar ropa nueva?', section: 'Sección 4 — Rutinas de consumo y vestimenta', subscale: 'otros', options: SEC4_OPTIONS },
    { id: 'rbq2a_19', number: 19, text: '¿Insiste en comer los mismos alimentos, o una variedad muy reducida de comidas, en cada ocasión?', section: 'Sección 4 — Rutinas de consumo y vestimenta', subscale: 'is', options: SEC4_OPTIONS },
    // Section 5: 20
    { id: 'rbq2a_20', number: 20, text: 'Si dispone de tiempo libre para ocuparse por su cuenta, ¿qué tipo de actividad suele elegir?', section: 'Sección 5 — Elección de actividades', subscale: 'otros', options: SEC5_OPTIONS },
  ],
};
