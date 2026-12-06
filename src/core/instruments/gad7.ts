import type { InstrumentDefinition } from '../types';

export const gad7Instrument: InstrumentDefinition = {
  id: 'gad7',
  code: 'GAD-7',
  name: 'Escala del Trastorno de Ansiedad Generalizada (GAD-7)',
  shortName: 'GAD-7 (Ansiedad)',
  block: 'animo',
  blockOrder: 1,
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
  sourceCitation:
    'Spitzer, R. L., Kroenke, K., Williams, J. B. W., & Löwe, B. (2006). Archives of Internal Medicine, 166(10), 1092–1097.',
  items: [
    { id: 'gad7_1', number: 1, text: 'Sentirse nervioso/a, ansioso/a o con los nervios de punta.' },
    { id: 'gad7_2', number: 2, text: 'No ser capaz de detener o controlar sus preocupaciones.' },
    { id: 'gad7_3', number: 3, text: 'Preocuparse demasiado por diferentes cosas.' },
    { id: 'gad7_4', number: 4, text: 'Tener dificultad para relajarse.' },
    { id: 'gad7_5', number: 5, text: 'Estar tan inquieto/a que le resulta difícil permanecer quieto/a.' },
    { id: 'gad7_6', number: 6, text: 'Sentirse fácilmente molesto/a, fastidiado/a o irritable.' },
    { id: 'gad7_7', number: 7, text: 'Sentir miedo como si algo terrible pudiera suceder.' },
  ],
};
