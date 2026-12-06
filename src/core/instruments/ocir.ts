import type { InstrumentDefinition } from '../types';

export const ocirInstrument: InstrumentDefinition = {
  id: 'ocir',
  code: 'OCI-R',
  name: 'Inventario Obsesivo-Compulsivo Revisado (OCI-R)',
  shortName: 'OCI-R (TOC / Acumulación)',
  block: 'animo',
  blockOrder: 4,
  estimatedMinutes: 4,
  timeframeLabel: 'Último mes',
  instructions:
    'Las siguientes afirmaciones se refieren a experiencias cotidianas. Seleccione la opción que mejor describa cuánto le ha molestado o perturbado esa experiencia durante el ÚLTIMO MES.',
  responseFormat: 'likert',
  defaultOptions: [
    { value: 0, label: 'Nada en absoluto', shortLabel: '0 Nada' },
    { value: 1, label: 'Un poco', shortLabel: '1 Un poco' },
    { value: 2, label: 'Moderadamente', shortLabel: '2 Moderado' },
    { value: 3, label: 'Mucho', shortLabel: '3 Mucho' },
    { value: 4, label: 'Extremadamente', shortLabel: '4 Extremo' },
  ],
  sourceCitation:
    'Foa, E. B., Huppert, J. D., Leiberg, S., et al. (2002). Psychological Assessment, 14(4), 485–495.',
  items: [
    { id: 'ocir_1', number: 1, text: 'He acumulado tantas cosas que llegan a estorbar o interponerse en mi camino.', subscale: 'acumulacion' },
    { id: 'ocir_2', number: 2, text: 'Reviso o compruebo las cosas con más frecuencia de la necesaria.', subscale: 'comprobacion' },
    { id: 'ocir_3', number: 3, text: 'Me altero si los objetos no están ordenados de manera correcta.', subscale: 'orden' },
    { id: 'ocir_4', number: 4, text: 'Siento la necesidad de contar mientras estoy haciendo cosas.', subscale: 'neutralizacion' },
    { id: 'ocir_5', number: 5, text: 'Me resulta difícil tocar un objeto cuando sé que ha sido tocado por desconocidos o por ciertas personas.', subscale: 'lavado' },
    { id: 'ocir_6', number: 6, text: 'Me resulta difícil controlar mis propios pensamientos.', subscale: 'obsesion' },
    { id: 'ocir_7', number: 7, text: 'Colecciono o guardo cosas que no necesito.', subscale: 'acumulacion' },
    { id: 'ocir_8', number: 8, text: 'Reviso repetidamente puertas, ventanas, cajones, etc.', subscale: 'comprobacion' },
    { id: 'ocir_9', number: 9, text: 'Me altero si otras personas cambian la manera en que ordené las cosas.', subscale: 'orden' },
    { id: 'ocir_10', number: 10, text: 'Siento que tengo que repetir ciertos números.', subscale: 'neutralizacion' },
    { id: 'ocir_11', number: 11, text: 'A veces siento que debo lavarme o limpiarme simplemente porque me siento contaminado/a.', subscale: 'lavado' },
    { id: 'ocir_12', number: 12, text: 'Me perturban pensamientos desagradables que vienen a mi mente en contra de mi voluntad.', subscale: 'obsesion' },
    { id: 'ocir_13', number: 13, text: 'Evito tirar cosas porque temo poder necesitarlas más adelante.', subscale: 'acumulacion' },
    { id: 'ocir_14', number: 14, text: 'Reviso repetidamente las llaves de gas, las canillas de agua y los interruptores de luz después de cerrarlos o apagarlos.', subscale: 'comprobacion' },
    { id: 'ocir_15', number: 15, text: 'Necesito que las cosas estén ordenadas de una manera particular.', subscale: 'orden' },
    { id: 'ocir_16', number: 16, text: 'Siento que existen números buenos y números malos.', subscale: 'neutralizacion' },
    { id: 'ocir_17', number: 17, text: 'Me lavo las manos con más frecuencia y durante más tiempo del necesario.', subscale: 'lavado' },
    { id: 'ocir_18', number: 18, text: 'Con frecuencia tengo pensamientos desagradables o perturbadores y me cuesta deshacerme de ellos.', subscale: 'obsesion' },
  ],
};
