import type {
  LsasAnswerMap,
  ScaleScoreResult,
  StandardAnswerMap,
} from '../types';
import { gad7Instrument } from '../instruments/gad7';
import { phq9Instrument } from '../instruments/phq9';
import { lsassrInstrument } from '../instruments/lsassr';
import { ocirInstrument } from '../instruments/ocir';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function scoreGad7(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = gad7Instrument.items;
  let answeredCount = 0;
  let total = 0;
  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    total += val;
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 10;
  const band =
    total >= 15
      ? 'alto'
      : total >= 10
        ? 'elevado'
        : total >= 5
          ? 'leve'
          : 'minimo';
  const bandLabel =
    total >= 15
      ? 'Ansiedad severa (15–21)'
      : total >= 10
        ? 'Ansiedad moderada (10–14 — umbral clínico ≥ 10)'
        : total >= 5
          ? 'Ansiedad leve (5–9)'
          : 'Ansiedad mínima o ausente (0–4)';

  return {
    id: 'gad7',
    name: gad7Instrument.name,
    shortName: 'GAD-7',
    block: 'animo',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 21,
    normalizedPercent: round2((total / 21) * 100),
    cutoffLabel: '≥ 10 (moderada) / ≥ 15 (severa)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Puntaje total ${total}/21. ${bandLabel}.`,
    subscales: [],
    flags: total >= 10 ? [`GAD-7 = ${total} (${bandLabel})`] : [],
  };
}

export function scorePhq9(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = phq9Instrument.items;
  let answeredCount = 0;
  let total = 0;
  let criterionCount = 0;
  let gatewayPresent = false;

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    total += val;

    if (item.number === 9) {
      if (val >= 1) criterionCount++;
    } else if (val >= 2) {
      criterionCount++;
      if (item.number === 1 || item.number === 2) gatewayPresent = true;
    }
  }

  const item9Val = answers['phq9_9'] ?? 0;
  const q10Val = answers['phq9_q10'];
  const q10Labels = [
    'Para nada difícil',
    'Algo difícil',
    'Muy difícil',
    'Extremadamente difícil',
  ];

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 10;
  const band =
    item9Val > 0
      ? 'critico'
      : total >= 20
        ? 'alto'
        : total >= 15
          ? 'elevado'
          : total >= 10
            ? 'moderado'
            : total >= 5
              ? 'leve'
              : 'minimo';

  const bandLabel =
    total >= 20
      ? 'Depresión severa (20–27)'
      : total >= 15
        ? 'Moderadamente severa (15–19)'
        : total >= 10
          ? 'Moderada (10–14 — umbral clínico ≥ 10)'
          : total >= 5
            ? 'Leve (5–9)'
            : 'Mínima (0–4)';

  const flags: string[] = [];
  if (item9Val > 0) {
    flags.push(`ALERTA CRÍTICA: PHQ-9 Ítem 9 = ${item9Val} (requiere evaluación estructurada de riesgo)`);
  }
  if (gatewayPresent && criterionCount >= 5) {
    flags.push('Algoritmo DSM PHQ-9 positivo (≥5 síntomas incluyendo ítem 1 o 2)');
  }

  return {
    id: 'phq9',
    name: phq9Instrument.name,
    shortName: 'PHQ-9',
    block: 'animo',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 27,
    normalizedPercent: round2((total / 27) * 100),
    cutoffLabel: '≥ 10 (alerta inmediata si Ítem 9 > 0)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Puntaje total ${total}/27. ${bandLabel}.${q10Val !== undefined ? ` Dificultad funcional (ítem 10): ${q10Labels[q10Val] ?? q10Val}.` : ''}`,
    subscales: [
      { id: 'criterios_dsm', label: 'Síntomas en frecuencia criterio DSM', score: criterionCount, maxScore: 9 },
      { id: 'item9', label: 'Ítem 9 (pensamientos de muerte/autolesión)', score: item9Val, maxScore: 3, cutoff: 1, aboveCutoff: item9Val > 0 },
    ],
    flags,
  };
}

export function scoreLsassr(
  answers: LsasAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = lsassrInstrument.items;
  let answeredCount = 0;
  let fearTotal = 0;
  let avoidanceTotal = 0;
  let perfTotal = 0;
  let socialTotal = 0;

  for (const item of items) {
    const val = answers[item.id];
    if (!val) continue;
    answeredCount++;
    fearTotal += val.fear;
    avoidanceTotal += val.avoidance;
    const itemSum = val.fear + val.avoidance;
    if (item.subscale === 'desempeno') perfTotal += itemSum;
    if (item.subscale === 'social') socialTotal += itemSum;
  }

  const total = fearTotal + avoidanceTotal;
  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 30;
  const band =
    total >= 95
      ? 'alto'
      : total >= 65
        ? 'elevado'
        : total >= 50
          ? 'moderado'
          : total >= 30
            ? 'leve'
            : 'bajo';

  const bandLabel =
    total >= 95
      ? 'Ansiedad social muy severa (≥ 95)'
      : total >= 80
        ? 'Ansiedad social severa (80–94)'
        : total >= 65
          ? 'Ansiedad social marcada (65–79)'
          : total >= 50
            ? 'Ansiedad social moderada (50–64)'
            : total >= 30
              ? 'Ansiedad social leve (30–49)'
              : 'Sin ansiedad social significativa (< 30)';

  return {
    id: 'lsassr',
    name: lsassrInstrument.name,
    shortName: 'LSAS-SR',
    block: 'animo',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 144,
    normalizedPercent: round2((total / 144) * 100),
    cutoffLabel: '≥ 30 (probable) / ≥ 60 (generalizada)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Total ${total}/144 (Miedo: ${fearTotal}/72, Evitación: ${avoidanceTotal}/72). ${bandLabel}.`,
    subscales: [
      { id: 'miedo', label: 'Miedo / Ansiedad total', score: fearTotal, maxScore: 72 },
      { id: 'evitacion', label: 'Evitación total', score: avoidanceTotal, maxScore: 72 },
      { id: 'desempeno', label: 'Situaciones de desempeño (13 ítems)', score: perfTotal, maxScore: 78 },
      { id: 'social', label: 'Interacción social (11 ítems)', score: socialTotal, maxScore: 66 },
    ],
    flags: total >= 60 ? ['LSAS-SR ≥ 60 (ansiedad social generalizada)'] : [],
  };
}

export function scoreOcir(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = ocirInstrument.items;
  let answeredCount = 0;
  const subSums: Record<string, number> = {
    lavado: 0,
    obsesion: 0,
    orden: 0,
    comprobacion: 0,
    neutralizacion: 0,
    acumulacion: 0,
  };

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    if (item.subscale) {
      subSums[item.subscale] = (subSums[item.subscale] ?? 0) + val;
    }
  }

  const ocd15 =
    (subSums.lavado ?? 0) +
    (subSums.obsesion ?? 0) +
    (subSums.orden ?? 0) +
    (subSums.comprobacion ?? 0) +
    (subSums.neutralizacion ?? 0);
  const hoarding = subSums.acumulacion ?? 0;
  const total18 = ocd15 + hoarding;

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total18 >= 21 || ocd15 >= 18 || hoarding >= 6;
  const band = total18 >= 28 ? 'alto' : exceedsCutoff ? 'elevado' : total18 >= 14 ? 'moderado' : 'bajo';
  const bandLabel =
    total18 >= 21
      ? 'Significativo (≥ 21 total clásico)'
      : hoarding >= 6
        ? 'Elevación en Acumulación (≥ 6)'
        : 'Por debajo del umbral clínico (< 21)';

  const flags: string[] = [];
  if (total18 >= 21) flags.push('OCI-R Total 18 ≥ 21 (sintomatología obsesivo-compulsiva)');
  if (hoarding >= 6) flags.push(`OCI-R Acumulación = ${hoarding}/12 (≥ 6)`);

  return {
    id: 'ocir',
    name: ocirInstrument.name,
    shortName: 'OCI-R',
    block: 'animo',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total18,
    minPossible: 0,
    maxPossible: 72,
    normalizedPercent: round2((total18 / 72) * 100),
    cutoffLabel: '≥ 21 (18 ítems) / Acumulación ≥ 6',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Total clásico (18 ítems): ${total18}/72. TOC sin acumulación (15 ítems): ${ocd15}/60. Acumulación: ${hoarding}/12.`,
    subscales: [
      { id: 'toc15', label: 'Subtotal TOC sin acumulación (15 ítems)', score: ocd15, maxScore: 60 },
      { id: 'lavado', label: 'Lavado (5, 11, 17)', score: subSums.lavado ?? 0, maxScore: 12 },
      { id: 'obsesion', label: 'Obsesión (6, 12, 18)', score: subSums.obsesion ?? 0, maxScore: 12 },
      { id: 'orden', label: 'Orden (3, 9, 15)', score: subSums.orden ?? 0, maxScore: 12 },
      { id: 'comprobacion', label: 'Comprobación (2, 8, 14)', score: subSums.comprobacion ?? 0, maxScore: 12 },
      { id: 'neutralizacion', label: 'Neutralización (4, 10, 16)', score: subSums.neutralizacion ?? 0, maxScore: 12 },
      { id: 'acumulacion', label: 'Acumulación (1, 7, 13 — DSM-5 separado)', score: hoarding, maxScore: 12, cutoff: 6, aboveCutoff: hoarding >= 6 },
    ],
    flags,
  };
}
