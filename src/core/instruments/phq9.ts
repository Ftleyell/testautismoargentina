import type { InstrumentDefinition } from '../types';

export const phq9Instrument: InstrumentDefinition = {
  id: 'phq9',
  code: 'PHQ-9',
  name: 'Cuestionario sobre la Salud del Paciente (PHQ-9)',
  shortName: 'PHQ-9 (Estado de Ánimo)',
  block: 'animo',
  blockOrder: 2,
  estimatedMinutes: 2,
  timeframeLabel: 'Últimas 2 semanas',
  instructions:
    'Durante las últimas 2 semanas, ¿con qué frecuencia le han molestado los siguientes problemas?',
  responseFormat: 'likert',
  defaultOptions: [
    { value: 0, label: 'Nunca', shortLabel: '0 Nunca' },
    { value: 1, label: 'Varios días', shortLabel: '1 Varios días' },
    { value: 2, label: 'Más de la mitad de los días', shortLabel: '2 > Mitad días' },
    { value: 3, label: 'Casi todos los días', shortLabel: '3 Casi diario' },
  ],
  functionalFollowUp: {
    id: 'phq9_q10',
    prompt:
      'Si señaló alguno de los problemas anteriores, ¿qué tan difícil le ha resultado cumplir con su trabajo, encargarse de las tareas del hogar o llevarse bien con otras personas a causa de ellos?',
    options: [
      { value: 0, label: 'Para nada difícil' },
      { value: 1, label: 'Algo difícil' },
      { value: 2, label: 'Muy difícil' },
      { value: 3, label: 'Extremadamente difícil' },
    ],
  },
  sourceCitation:
    'Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). Journal of General Internal Medicine, 16(9), 606–613.',
  items: [
    { id: 'phq9_1', number: 1, text: 'Poco interés o placer en hacer cosas.' },
    { id: 'phq9_2', number: 2, text: 'Sentirse desanimado/a, deprimido/a o sin esperanza.' },
    { id: 'phq9_3', number: 3, text: 'Dificultad para conciliar o mantener el sueño, o dormir demasiado.' },
    { id: 'phq9_4', number: 4, text: 'Sentirse cansado/a o tener poca energía.' },
    { id: 'phq9_5', number: 5, text: 'Falta de apetito o comer en exceso.' },
    { id: 'phq9_6', number: 6, text: 'Sentirse mal consigo mismo/a, o sentir que es un fracaso o que le ha fallado a usted mismo/a o a su familia.' },
    { id: 'phq9_7', number: 7, text: 'Dificultad para concentrarse en cosas tales como leer o mirar televisión.' },
    { id: 'phq9_8', number: 8, text: 'Moverse o hablar tan lento que otras personas podrían haberlo notado; o lo contrario, estar tan inquieto/a o agitado/a que se ha estado moviendo mucho más de lo habitual.' },
    { id: 'phq9_9', number: 9, text: 'Pensamientos de que estaría mejor muerto/a, o de lastimarse de alguna manera.', isSafetyCritical: true },
  ],
};
