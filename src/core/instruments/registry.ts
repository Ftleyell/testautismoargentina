import type { BlockId, InstrumentDefinition, InstrumentId } from '../types';
import { aq50Instrument } from './aq50';
import { catqInstrument } from './catq';
import { rbq2aInstrument } from './rbq2a';
import { gqascInstrument } from './gqasc';
import { eq60Instrument } from './eq60';
import { raadsrInstrument } from './raadsr';
import { asrsInstrument } from './asrs';
import { wurs25Instrument } from './wurs25';
import { wfirssInstrument } from './wfirss';
import { gad7Instrument } from './gad7';
import { phq9Instrument } from './phq9';
import { lsassrInstrument } from './lsassr';
import { ocirInstrument } from './ocir';
import { itqInstrument } from './itq';
import { msibpdInstrument } from './msibpd';
import { pid5Instrument } from './pid5';

export interface BlockMeta {
  id: BlockId;
  number: number;
  title: string;
  subtitle: string;
  gentleBreakMessage: string;
}

export const BLOCKS: BlockMeta[] = [
  {
    id: 'tea',
    number: 1,
    title: 'Bloque 1 — Rasgos del Espectro Autista y Camuflaje',
    subtitle: 'Comunicación social, empatía, rutinas, perfil sensorial y estrategias de camuflaje.',
    gentleBreakMessage:
      'Completó el primer bloque sobre rasgos del espectro y camuflaje. Tómese un momento si necesita tomar agua, descansar la vista o hacer una pausa antes de continuar.',
  },
  {
    id: 'tdah',
    number: 2,
    title: 'Bloque 2 — Atención, Regulación y Funcionamiento Diario',
    subtitle: 'Atención e impulsividad actual, antecedentes en la infancia e impacto en la vida cotidiana.',
    gentleBreakMessage:
      'Completó el segundo bloque sobre atención y funcionamiento diario. Recuerde que su progreso queda guardado automáticamente y puede retomar cuando lo desee.',
  },
  {
    id: 'animo',
    number: 3,
    title: 'Bloque 3 — Estado de Ánimo, Ansiedad y Conductas Obsesivas',
    subtitle: 'Ansiedad general, ánimo reciente, ansiedad social y pensamientos o rituales obsesivos.',
    gentleBreakMessage:
      'Completó el tercer bloque. Ya falta solo el bloque final sobre experiencias traumáticas y estilo de personalidad.',
  },
  {
    id: 'trauma',
    number: 4,
    title: 'Bloque 4 — Trauma y Dimensiones de Personalidad',
    subtitle: 'Impacto de eventos estresantes, regulación emocional y rasgos dimensionales DSM-5.',
    gentleBreakMessage:
      '¡Excelente! Ha completado todos los bloques asignados de la evaluación.',
  },
];

export const INSTRUMENTS: InstrumentDefinition[] = [
  aq50Instrument,
  catqInstrument,
  rbq2aInstrument,
  gqascInstrument,
  eq60Instrument,
  raadsrInstrument,
  asrsInstrument,
  wurs25Instrument,
  wfirssInstrument,
  gad7Instrument,
  phq9Instrument,
  lsassrInstrument,
  ocirInstrument,
  itqInstrument,
  msibpdInstrument,
  pid5Instrument,
];

export const INSTRUMENTS_BY_ID: Record<InstrumentId, InstrumentDefinition> = {
  aq50: aq50Instrument,
  catq: catqInstrument,
  rbq2a: rbq2aInstrument,
  gqasc: gqascInstrument,
  eq60: eq60Instrument,
  raadsr: raadsrInstrument,
  asrs: asrsInstrument,
  wurs25: wurs25Instrument,
  wfirss: wfirssInstrument,
  gad7: gad7Instrument,
  phq9: phq9Instrument,
  lsassr: lsassrInstrument,
  ocir: ocirInstrument,
  itq: itqInstrument,
  msibpd: msibpdInstrument,
  pid5: pid5Instrument,
};

export const ALL_INSTRUMENT_IDS: InstrumentId[] = INSTRUMENTS.map((i) => i.id);

export interface BatteryPreset {
  id: string;
  name: string;
  description: string;
  instruments: InstrumentId[];
}

export const BATTERY_PRESETS: BatteryPreset[] = [
  {
    id: 'completa',
    name: 'Batería Completa (16 escalas)',
    description: 'Evaluación integral de TEA, camuflaje, TDAH, ansiedad, ánimo, TOC, trauma y personalidad.',
    instruments: ALL_INSTRUMENT_IDS,
  },
  {
    id: 'nucleo_tea_tdah',
    name: 'Núcleo Neurodesarrollo (TEA + TDAH + Ánimo base)',
    description: 'AQ-50, CAT-Q, RBQ-2A, GQ-ASC, EQ-60, RAADS-R, ASRS, WURS-25, WFIRS-S, GAD-7 y PHQ-9.',
    instruments: [
      'aq50',
      'catq',
      'rbq2a',
      'gqasc',
      'eq60',
      'raadsr',
      'asrs',
      'wurs25',
      'wfirss',
      'gad7',
      'phq9',
    ],
  },
  {
    id: 'cribado_breve',
    name: 'Cribado Breve Inicial (~20 min)',
    description: 'AQ-50 (+AQ-10), CAT-Q, ASRS-v1.1, GAD-7 y PHQ-9.',
    instruments: ['aq50', 'catq', 'asrs', 'gad7', 'phq9'],
  },
];
