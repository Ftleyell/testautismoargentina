import type {
  ScaleScoreResult,
  StandardAnswerMap,
  SubscaleResult,
} from '../types';
import { AQ10_SOURCE_MAP, aq50Instrument } from '../instruments/aq50';
import { catqInstrument } from '../instruments/catq';
import { eq60Instrument } from '../instruments/eq60';
import { gqascInstrument } from '../instruments/gqasc';
import { raadsrInstrument } from '../instruments/raadsr';
import { rbq2aInstrument } from '../instruments/rbq2a';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function scoreAq50(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = aq50Instrument.items;
  let answeredCount = 0;
  let total = 0;
  const subSums: Record<string, number> = {
    social: 0,
    atencion_cambio: 0,
    detalle: 0,
    comunicacion: 0,
    imaginacion: 0,
  };

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    // 0 = Tot. acuerdo, 1 = Parc. acuerdo, 2 = Parc. desacuerdo, 3 = Tot. desacuerdo
    const pts = item.reversed ? (val >= 2 ? 1 : 0) : val <= 1 ? 1 : 0;
    total += pts;
    if (item.subscale && subSums[item.subscale] !== undefined) {
      subSums[item.subscale] = (subSums[item.subscale] ?? 0) + pts;
    }
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 26;
  const band =
    total >= 32
      ? 'alto'
      : total >= 26
        ? 'elevado'
        : total >= 20
          ? 'moderado'
          : 'bajo';
  const bandLabel =
    total >= 32
      ? 'Alto (≥ 32 — umbral clínico clásico)'
      : total >= 26
        ? 'Elevado (26–31 — umbral sensible de cribado)'
        : total >= 20
          ? 'Limítrofe (20–25)'
          : 'Bajo (< 20)';

  const subscales: SubscaleResult[] = [
    { id: 'social', label: 'Habilidades sociales', score: subSums.social ?? 0, maxScore: 10 },
    { id: 'atencion_cambio', label: 'Cambio de atención', score: subSums.atencion_cambio ?? 0, maxScore: 10 },
    { id: 'detalle', label: 'Atención al detalle', score: subSums.detalle ?? 0, maxScore: 10 },
    { id: 'comunicacion', label: 'Comunicación', score: subSums.comunicacion ?? 0, maxScore: 10 },
    { id: 'imaginacion', label: 'Imaginación', score: subSums.imaginacion ?? 0, maxScore: 10 },
  ];

  return {
    id: 'aq50',
    name: aq50Instrument.name,
    shortName: 'AQ-50',
    block: 'tea',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 50,
    normalizedPercent: round2((total / 50) * 100),
    cutoffLabel: '≥ 26 (cribado) / ≥ 32 (clásico)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Puntaje total ${total}/50. ${bandLabel}.`,
    subscales,
    flags: total >= 32 ? ['AQ-50 ≥ 32 (alta probabilidad de rasgos TEA)'] : [],
  };
}

export function scoreAq10Derived(
  aq50Answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  let answeredCount = 0;
  let total = 0;

  for (const map of AQ10_SOURCE_MAP) {
    const val = aq50Answers[map.aq50ItemId];
    if (val === undefined) continue;
    answeredCount++;
    const pts = map.scoreOnAgree ? (val <= 1 ? 1 : 0) : val >= 2 ? 1 : 0;
    total += pts;
  }

  const completed = answeredCount === 10 && !skippedReason;
  const exceedsCutoff = total >= 6;
  const band = total >= 6 ? 'alto' : total >= 4 ? 'moderado' : 'bajo';
  const bandLabel =
    total >= 6
      ? 'Positivo (≥ 6 — sugiere derivación especializada)'
      : 'Por debajo del corte (< 6)';

  return {
    id: 'aq10',
    name: 'Cociente del Espectro Autista Breve (AQ-10 — Derivado de AQ-50)',
    shortName: 'AQ-10 (Derivado)',
    block: 'tea',
    completed,
    skippedReason,
    answeredCount,
    totalCount: 10,
    rawScore: total,
    minPossible: 0,
    maxPossible: 10,
    normalizedPercent: round2((total / 10) * 100),
    cutoffLabel: '≥ 6',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Derivado automáticamente de los 10 ítems correspondientes del AQ-50: ${total}/10.`,
    subscales: [],
    flags: exceedsCutoff ? ['AQ-10 ≥ 6 (criterio NICE de derivación)'] : [],
  };
}

export function scoreCatq(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = catqInstrument.items;
  let answeredCount = 0;
  let total = 0;
  const subSums: Record<string, number> = {
    compensacion: 0,
    enmascaramiento: 0,
    asimilacion: 0,
  };

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    const pts = item.reversed ? 8 - val : val;
    total += pts;
    if (item.subscale) {
      subSums[item.subscale] = (subSums[item.subscale] ?? 0) + pts;
    }
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 100;
  const band =
    total >= 120
      ? 'alto'
      : total >= 100
        ? 'elevado'
        : total >= 80
          ? 'moderado'
          : 'bajo';
  const bandLabel =
    total >= 100
      ? 'Camuflaje significativo (≥ 100)'
      : total >= 80
        ? 'Camuflaje moderado (80–99)'
        : 'Camuflaje bajo (< 80)';

  return {
    id: 'catq',
    name: catqInstrument.name,
    shortName: 'CAT-Q',
    block: 'tea',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 25,
    maxPossible: 175,
    normalizedPercent: round2(((total - 25) / 150) * 100),
    cutoffLabel: '≥ 100',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Puntaje total ${total}/175 (rango 25–175). ${bandLabel}.`,
    subscales: [
      { id: 'compensacion', label: 'Compensación (9 ítems)', score: subSums.compensacion ?? 0, minScore: 9, maxScore: 63 },
      { id: 'enmascaramiento', label: 'Enmascaramiento (8 ítems)', score: subSums.enmascaramiento ?? 0, minScore: 8, maxScore: 56 },
      { id: 'asimilacion', label: 'Asimilación (8 ítems)', score: subSums.asimilacion ?? 0, minScore: 8, maxScore: 56 },
    ],
    flags: exceedsCutoff ? ['CAT-Q ≥ 100 (enmascaramiento social elevado)'] : [],
  };
}

export function scoreRbq2a(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = rbq2aInstrument.items;
  let answeredCount = 0;
  let sumAll = 0;

  const rmbIds = [1, 2, 3, 4, 5, 6];
  const isIds = [11, 12, 13, 14, 15, 16, 17, 19];
  const rsmbIds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

  let rmbSum = 0;
  let rmbCount = 0;
  let isSum = 0;
  let isCount = 0;
  let rsmbSum = 0;
  let rsmbCount = 0;

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    sumAll += val;
    if (rmbIds.includes(item.number)) {
      rmbSum += val;
      rmbCount++;
    }
    if (isIds.includes(item.number)) {
      isSum += val;
      isCount++;
    }
    if (rsmbIds.includes(item.number)) {
      rsmbSum += val;
      rsmbCount++;
    }
  }

  const meanAll = answeredCount > 0 ? round2(sumAll / answeredCount) : 0;
  const rmbMean = rmbCount > 0 ? round2(rmbSum / rmbCount) : 0;
  const isMean = isCount > 0 ? round2(isSum / isCount) : 0;
  const rsmbMean = rsmbCount > 0 ? round2(rsmbSum / rsmbCount) : 0;

  const completed = answeredCount === items.length && !skippedReason;
  // Barrett et al. (2015) Study 2: ASD M=1.84 (SD=.45), NT M=1.25 (.19); Study 1 NT M=1.51 (.30)
  const exceedsCutoff = meanAll >= 1.65;
  const band =
    meanAll >= 1.85 ? 'alto' : meanAll >= 1.65 ? 'elevado' : meanAll >= 1.4 ? 'moderado' : 'bajo';
  const bandLabel =
    meanAll >= 1.85
      ? 'Alto (≥ 1.85 — rango promedio grupo TEA)'
      : meanAll >= 1.65
        ? 'Elevado (1.65–1.84)'
        : meanAll >= 1.4
          ? 'Moderado (1.40–1.64)'
          : 'Bajo (< 1.40 — rango normotípico)';

  return {
    id: 'rbq2a',
    name: rbq2aInstrument.name,
    shortName: 'RBQ-2A',
    block: 'tea',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: meanAll,
    minPossible: 1,
    maxPossible: 3,
    normalizedPercent: answeredCount > 0 ? round2(((meanAll - 1) / 2) * 100) : 0,
    cutoffLabel: 'Ref. ≥ 1.65 (media TEA: 1.84)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Media total ${meanAll.toFixed(2)}/3.00 (suma ${sumAll}/60). ${bandLabel}.`,
    subscales: [
      { id: 'rmb', label: 'Conductas motoras repetitivas (RMB, media)', score: rmbMean, minScore: 1, maxScore: 3 },
      { id: 'is', label: 'Insistencia en la invarianza (IS, media)', score: isMean, minScore: 1, maxScore: 3 },
      { id: 'rsmb', label: 'Motoras + sensoriales (RSMB, media)', score: rsmbMean, minScore: 1, maxScore: 3 },
    ],
    flags: exceedsCutoff ? ['Conductas repetitivas / invarianza elevadas (RBQ-2A ≥ 1.65)'] : [],
  };
}

export function scoreGqasc(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = gqascInstrument.items;
  let answeredCount = 0;
  let formTotal = 0;
  const subSums: Record<string, number> = {
    imaginacion: 0,
    camuflaje: 0,
    sensorial: 0,
    socializacion: 0,
    intereses: 0,
  };

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    // Page 2 clinical form instruction: sum all response values (cutoff > 56)
    formTotal += val;
    // Table 3 subscales reverse items 1-5 and 18 (5 - val) so higher = stronger autistic-typical profile
    const subVal = item.reversed ? 5 - val : val;
    if (item.subscale) {
      subSums[item.subscale] = (subSums[item.subscale] ?? 0) + subVal;
    }
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = formTotal > 56;
  const band = formTotal >= 63 ? 'alto' : formTotal > 56 ? 'elevado' : formTotal >= 48 ? 'moderado' : 'bajo';
  const bandLabel =
    formTotal > 56
      ? 'Positivo (> 56 — alta probabilidad en fenotipo femenino)'
      : formTotal >= 48
        ? 'Limítrofe (48–56)'
        : 'Bajo (< 48)';

  return {
    id: 'gqasc',
    name: gqascInstrument.name,
    shortName: 'GQ-ASC',
    block: 'tea',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: formTotal,
    minPossible: 21,
    maxPossible: 84,
    normalizedPercent: answeredCount > 0 ? round2(((formTotal - 21) / 63) * 100) : 0,
    cutoffLabel: '> 56 (≥ 57)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Suma directa de formulario ${formTotal}/84 (corte > 56). Subescalas ajustadas según Brown et al. (2020) Tabla 3 (ítems 1–5 y 18 invertidos).`,
    subscales: [
      { id: 'imaginacion', label: 'Imaginación y juego (ítems 1–5 inv.)', score: subSums.imaginacion ?? 0, minScore: 5, maxScore: 20 },
      { id: 'camuflaje', label: 'Camuflaje femenino (ítems 6–9)', score: subSums.camuflaje ?? 0, minScore: 4, maxScore: 16 },
      { id: 'sensorial', label: 'Sensibilidades sensoriales (ítems 10–13)', score: subSums.sensorial ?? 0, minScore: 4, maxScore: 16 },
      { id: 'socializacion', label: 'Socialización (ítems 14–17)', score: subSums.socializacion ?? 0, minScore: 4, maxScore: 16 },
      { id: 'intereses', label: 'Intereses (ítems 18 inv., 19–21)', score: subSums.intereses ?? 0, minScore: 4, maxScore: 16 },
    ],
    flags: exceedsCutoff ? ['GQ-ASC > 56 (fenotipo femenino compatible con TEA)'] : [],
  };
}

export function scoreEq60(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = eq60Instrument.items;
  let answeredCount = 0;
  let total = 0;

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    if (item.isFiller) continue;
    // 0=Tot. acuerdo, 1=Parc. acuerdo, 2=Parc. desacuerdo, 3=Tot. desacuerdo
    if (!item.reversed) {
      total += val === 0 ? 2 : val === 1 ? 1 : 0;
    } else {
      total += val === 3 ? 2 : val === 2 ? 1 : 0;
    }
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total <= 30;
  const band = total <= 20 ? 'alto' : total <= 30 ? 'elevado' : total <= 40 ? 'moderado' : 'bajo';
  const bandLabel =
    total <= 30
      ? 'Baja empatía (≤ 30 — umbral clínico TEA)'
      : total <= 40
        ? 'Empatía moderada-baja (31–40)'
        : 'Empatía dentro de rango típico (> 40)';

  return {
    id: 'eq60',
    name: eq60Instrument.name,
    shortName: 'EQ-60',
    block: 'tea',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 80,
    // Inverted clinical burden % so profile charts consistently show higher bar = higher trait indicator
    normalizedPercent: round2(((80 - total) / 80) * 100),
    cutoffLabel: '≤ 30 (baja empatía)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Cociente de Empatía: ${total}/80 (40 ítems puntuables; 20 de relleno excluidos). ${bandLabel}.`,
    subscales: [],
    flags: exceedsCutoff ? ['EQ-60 ≤ 30 (emisión empática reducida; alimenta criterio AAA)'] : [],
  };
}

export function scoreRaadsr(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = raadsrInstrument.items;
  let answeredCount = 0;
  let total = 0;
  const subSums: Record<string, number> = {
    social: 0,
    intereses: 0,
    lenguaje: 0,
    sensoriomotor: 0,
  };

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    const pts = item.reversed ? 3 - val : val;
    total += pts;
    if (item.subscale) {
      subSums[item.subscale] = (subSums[item.subscale] ?? 0) + pts;
    }
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 65;
  const band =
    total >= 130
      ? 'alto'
      : total >= 65
        ? 'elevado'
        : total >= 50
          ? 'moderado'
          : 'bajo';
  const bandLabel =
    total >= 130
      ? 'Muy elevado (≥ 130 — media clínica TEA)'
      : total >= 65
        ? 'Positivo (≥ 65 — umbral diagnóstico Ritvo)'
        : total >= 50
          ? 'Limítrofe (50–64)'
          : 'Bajo (< 50)';

  return {
    id: 'raadsr',
    name: raadsrInstrument.name,
    shortName: 'RAADS-R',
    block: 'tea',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 240,
    normalizedPercent: round2((total / 240) * 100),
    cutoffLabel: '≥ 65',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Puntaje total ${total}/240. ${bandLabel}.`,
    subscales: [
      { id: 'social', label: 'Relación social (≥ 31)', score: subSums.social ?? 0, maxScore: 117, cutoff: 31, aboveCutoff: (subSums.social ?? 0) >= 31 },
      { id: 'intereses', label: 'Intereses circunscritos (≥ 15)', score: subSums.intereses ?? 0, maxScore: 42, cutoff: 15, aboveCutoff: (subSums.intereses ?? 0) >= 15 },
      { id: 'lenguaje', label: 'Lenguaje (≥ 4)', score: subSums.lenguaje ?? 0, maxScore: 21, cutoff: 4, aboveCutoff: (subSums.lenguaje ?? 0) >= 4 },
      { id: 'sensoriomotor', label: 'Sensoriomotor (≥ 16)', score: subSums.sensoriomotor ?? 0, maxScore: 60, cutoff: 16, aboveCutoff: (subSums.sensoriomotor ?? 0) >= 16 },
    ],
    flags: exceedsCutoff ? ['RAADS-R ≥ 65 (perfil evolutivo compatible con TEA)'] : [],
  };
}
