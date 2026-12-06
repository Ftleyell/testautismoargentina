import type { InstrumentDefinition } from '../types';

export const msibpdInstrument: InstrumentDefinition = {
  id: 'msibpd',
  code: 'MSI-BPD',
  name: 'Instrumento de Cribado McLean para Trastorno Límite de la Personalidad (MSI-BPD)',
  shortName: 'MSI-BPD (Regulación / TLP)',
  block: 'trauma',
  blockOrder: 2,
  estimatedMinutes: 2,
  instructions:
    'Por favor, responda "Sí" o "No" a cada una de las siguientes preguntas de acuerdo con lo mejor de su criterio sobre su experiencia personal.',
  responseFormat: 'yesno',
  defaultOptions: [
    { value: 1, label: 'Sí' },
    { value: 0, label: 'No' },
  ],
  sourceCitation:
    'Zanarini, M. C., Vujanovic, A. A., Parachini, E. A., et al. (2003). Journal of Personality Disorders, 17(6), 568–573.',
  items: [
    { id: 'msibpd_1', number: 1, text: '¿Alguno de sus vínculos más cercanos se ha visto afectado por muchas discusiones o rupturas repetidas?' },
    { id: 'msibpd_2', number: 2, text: '¿Se ha lastimado físicamente de manera deliberada (por ejemplo, golpeándose, cortándose o quemándose)? ¿O ha realizado algún intento de suicidio?', isSafetyCritical: true },
    { id: 'msibpd_3', number: 3, text: '¿Ha tenido al menos otros dos problemas relacionados con la impulsividad (por ejemplo, atracones de comida, gastos desmedidos, consumo excesivo de alcohol o exabruptos verbales)?' },
    { id: 'msibpd_4', number: 4, text: '¿Ha tenido cambios de ánimo extremadamente bruscos?' },
    { id: 'msibpd_5', number: 5, text: '¿Se ha sentido muy enojado/a gran parte del tiempo? ¿O ha actuado con frecuencia de manera enojada o sarcástica?' },
    { id: 'msibpd_6', number: 6, text: '¿Ha desconfiado con frecuencia de otras personas?' },
    { id: 'msibpd_7', number: 7, text: '¿Se ha sentido con frecuencia irreal o como si las cosas a su alrededor fueran irreales?' },
    { id: 'msibpd_8', number: 8, text: '¿Se ha sentido crónicamente vacío/a?' },
    { id: 'msibpd_9', number: 9, text: '¿Ha sentido con frecuencia que no tenía idea de quién es usted o que carece de identidad?' },
    { id: 'msibpd_10', number: 10, text: '¿Ha hecho esfuerzos desesperados para evitar sentirse abandonado/a o ser abandonado/a (por ejemplo, llamar repetidamente a alguien para asegurarse de que aún le importa, rogarle que no lo/a deje o aferrarse físicamente a esa persona)?' },
  ],
};
