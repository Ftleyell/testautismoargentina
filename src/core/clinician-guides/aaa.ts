export interface AaaSymptomItem {
  id: string;
  domain: 'A' | 'B' | 'C' | 'D';
  number: number;
  title: string;
  linkedPrompts: string[];
}

export interface AaaPrerequisiteItem {
  id: string;
  number: number;
  text: string;
}

export const AAA_DOMAIN_REQUIREMENTS = {
  A: { name: 'A. Alteración cualitativa en la interacción social', required: 3, max: 5 },
  B: { name: 'B. Patrones de comportamiento, intereses y actividades restringidos, repetitivos y estereotipados', required: 3, max: 5 },
  C: { name: 'C. Alteraciones cualitativas en la comunicación verbal o no verbal', required: 3, max: 5 },
  D: { name: 'D. Alteraciones en la imaginación', required: 1, max: 3 },
} as const;

export const AAA_SYMPTOMS: AaaSymptomItem[] = [
  // Dominio A (5)
  {
    id: 'aaa_a1',
    domain: 'A',
    number: 1,
    title: 'Alteración marcada en el uso de múltiples conductas no verbales (contacto visual, expresión facial, posturas corporales y gestos) para regular la interacción social.',
    linkedPrompts: ['Observación directa en entrevista e historial evolutivo con informante'],
  },
  {
    id: 'aaa_a2',
    domain: 'A',
    number: 2,
    title: 'Incapacidad o dificultad marcada para desarrollar vínculos con pares apropiados para el nivel de desarrollo.',
    linkedPrompts: ['AQ1', 'AQ15', 'AQ22', 'AQ44', 'EQ12'],
  },
  {
    id: 'aaa_a3',
    domain: 'A',
    number: 3,
    title: 'Falta de interés en agradar a otros o de compartir espontáneamente disfrutes, intereses o logros con otras personas.',
    linkedPrompts: ['Indagar ejemplos de la infancia y adultez con el/la informante'],
  },
  {
    id: 'aaa_a4',
    domain: 'A',
    number: 4,
    title: 'Falta de reciprocidad social o emocional (p. ej., no saber cómo consolar a alguien y/o dificultad empática).',
    linkedPrompts: ['EQ11', 'EQ21', 'EQ26', 'EQ32', 'EQ39', 'EQ43', 'EQ44', 'EQ48', 'EQ49', 'EQ50', 'EQ52', 'EQ59'],
  },
  {
    id: 'aaa_a5',
    domain: 'A',
    number: 5,
    title: 'Dificultades para comprender situaciones sociales y los pensamientos o sentimientos de otras personas.',
    linkedPrompts: ['AQ10', 'AQ11', 'AQ20', 'AQ27', 'AQ35', 'AQ36', 'AQ45', 'EQ8', 'EQ19', 'EQ22', 'EQ25', 'EQ35', 'EQ55', 'EQ57', 'EQ58'],
  },
  // Dominio B (5)
  {
    id: 'aaa_b1',
    domain: 'B',
    number: 1,
    title: 'Preocupación absorbente por uno o más patrones de interés estereotipados y restringidos que resulta atípica en intensidad o foco.',
    linkedPrompts: ['AQ4', 'AQ16', 'AQ41'],
  },
  {
    id: 'aaa_b2',
    domain: 'B',
    number: 2,
    title: 'Adhesión aparentemente inflexible a rutinas o rituales específicos no funcionales.',
    linkedPrompts: ['AQ2', 'AQ25'],
  },
  {
    id: 'aaa_b3',
    domain: 'B',
    number: 3,
    title: 'Manierismos motores estereotipados y repetitivos (p. ej., aleteo o torsión de manos/dedos, o movimientos corporales complejos).',
    linkedPrompts: ['Observación clínica / RBQ-2A / historial evolutivo'],
  },
  {
    id: 'aaa_b4',
    domain: 'B',
    number: 4,
    title: 'Preocupación persistente por partes de objetos o sistemas.',
    linkedPrompts: ['AQ5', 'AQ6', 'AQ9', 'AQ12', 'AQ19', 'AQ23', 'AQ28', 'AQ30'],
  },
  {
    id: 'aaa_b5',
    domain: 'B',
    number: 5,
    title: 'Tendencia a pensar las cuestiones en términos de blanco o negro (p. ej., en política o moralidad), en lugar de considerar múltiples perspectivas con flexibilidad.',
    linkedPrompts: ['EQ10', 'EQ60'],
  },
  // Dominio C (5)
  {
    id: 'aaa_c1',
    domain: 'C',
    number: 1,
    title: 'Tendencia a reconducir cualquier conversación hacia sí mismo/a o hacia su propio tema de interés.',
    linkedPrompts: ['AQ39', 'EQ15', 'EQ37'],
  },
  {
    id: 'aaa_c2',
    domain: 'C',
    number: 2,
    title: 'Alteración marcada en la capacidad de iniciar o sostener una conversación (no le encuentra sentido a la charla social superficial salvo que exista un tema claro o actividad).',
    linkedPrompts: ['AQ17', 'AQ26', 'AQ33', 'AQ38', 'EQ1', 'EQ54'],
  },
  {
    id: 'aaa_c3',
    domain: 'C',
    number: 3,
    title: 'Estilo de habla pedante o inclusión de excesivo nivel de detalle.',
    linkedPrompts: ['Observación clínica en entrevista / RAADS-78'],
  },
  {
    id: 'aaa_c4',
    domain: 'C',
    number: 4,
    title: 'Incapacidad para reconocer cuándo quien escucha está interesado o aburrido.',
    linkedPrompts: ['AQ31', 'EQ41'],
  },
  {
    id: 'aaa_c5',
    domain: 'C',
    number: 5,
    title: 'Tendencia frecuente a decir cosas sin considerar el impacto emocional en el interlocutor (faux pas).',
    linkedPrompts: ['AQ7', 'AQ48', 'EQ14', 'EQ27', 'EQ28', 'EQ29', 'EQ34', 'EQ46'],
  },
  // Dominio D (3)
  {
    id: 'aaa_d1',
    domain: 'D',
    number: 1,
    title: 'Falta de juego simbólico o de ficción variado y espontáneo acorde con el nivel de desarrollo.',
    linkedPrompts: ['AQ40', 'AQ42', 'AQ50'],
  },
  {
    id: 'aaa_d2',
    domain: 'D',
    number: 2,
    title: 'Dificultad para relatar, escribir o generar ficción espontánea sin guiones previos ni copia.',
    linkedPrompts: ['AQ14'],
  },
  {
    id: 'aaa_d3',
    domain: 'D',
    number: 3,
    title: 'Falta de interés en la ficción acorde con el nivel de desarrollo, o interés restringido a su base factual (p. ej., ciencia ficción, historia o aspectos técnicos).',
    linkedPrompts: ['AQ21', 'AQ24'],
  },
];

export const AAA_PREREQUISITES: AaaPrerequisiteItem[] = [
  { id: 'aaa_e1', number: 1, text: 'Los retrasos o el funcionamiento atípico en cada una de las áreas A–D se presentan a lo largo del desarrollo.' },
  { id: 'aaa_e2', number: 2, text: 'La alteración provoca un deterioro clínicamente significativo en las áreas social, laboral u otras áreas importantes del funcionamiento.' },
  { id: 'aaa_e3', number: 3, text: 'No hubo retraso general clínicamente significativo del lenguaje (palabras sueltas antes de los 2 años; frases comunicativas antes de los 3 años).' },
  { id: 'aaa_e4', number: 4, text: 'No hubo retraso clínicamente significativo del desarrollo cognitivo ni de las habilidades de autonomía propias de la edad (salvo las vinculadas a la interacción social).' },
  { id: 'aaa_e5', number: 5, text: 'No se cumplen los criterios para otro Trastorno Generalizado del Desarrollo específico ni para Esquizofrenia.' },
];
