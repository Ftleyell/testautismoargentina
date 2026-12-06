import type {
  ScaleScoreResult,
  StandardAnswerMap,
  SubscaleResult,
  WfirsAnswerMap,
} from '../types';
import { asrsInstrument } from '../instruments/asrs';
import { wurs25Instrument } from '../instruments/wurs25';
import { wfirssInstrument } from '../instruments/wfirss';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function scoreAsrs(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = asrsInstrument.items;
  let answeredCount = 0;
  let totalSum = 0;
  let partAShadedCount = 0;
  let partBSum = 0;
  let inattentionSum = 0;
  let hyperSum = 0;

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    totalSum += val;

    if (item.number <= 6) {
      // Shaded threshold in WHO ASRS v1.1: items 1-3 >= 2 ("Algunas veces"+), items 4-6 >= 3 ("A menudo"+)
      const threshold = item.number <= 3 ? 2 : 3;
      if (val >= threshold) partAShadedCount++;
    } else {
      partBSum += val;
    }

    if (item.subscale === 'inatencion') inattentionSum += val;
    if (item.subscale === 'hiperactividad') hyperSum += val;
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = partAShadedCount >= 4;
  const band =
    partAShadedCount >= 5
      ? 'alto'
      : partAShadedCount >= 4
        ? 'elevado'
        : partAShadedCount >= 2
          ? 'moderado'
          : 'bajo';
  const bandLabel = exceedsCutoff
    ? `Cribado positivo (${partAShadedCount}/6 en zona sombreada de Parte A)`
    : `Por debajo del umbral (${partAShadedCount}/6 en Parte A)`;

  return {
    id: 'asrs',
    name: asrsInstrument.name,
    shortName: 'ASRS-v1.1',
    block: 'tdah',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: partAShadedCount,
    minPossible: 0,
    maxPossible: 6,
    normalizedPercent: round2((partAShadedCount / 6) * 100),
    cutoffLabel: 'Parte A ≥ 4/6',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Parte A: ${partAShadedCount}/6 criterios sombreados (corte ≥ 4). Suma total 18 ítems: ${totalSum}/72.`,
    subscales: [
      { id: 'parte_a', label: 'Parte A (ítems en zona sombreada)', score: partAShadedCount, maxScore: 6, cutoff: 4, aboveCutoff: exceedsCutoff },
      { id: 'parte_b', label: 'Parte B (suma 12 ítems)', score: partBSum, maxScore: 48 },
      { id: 'inatencion', label: 'Inatención (9 ítems)', score: inattentionSum, maxScore: 36 },
      { id: 'hiperactividad', label: 'Hiperactividad / Impulsividad (9 ítems)', score: hyperSum, maxScore: 36 },
    ],
    flags: exceedsCutoff ? ['ASRS Parte A ≥ 4 (síntomas compatibles con TDAH adulto)'] : [],
  };
}

export function scoreWurs25(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = wurs25Instrument.items;
  let answeredCount = 0;
  let total = 0;

  const subSums: Record<string, { sum: number; count: number }> = {
    animo_disruptivo: { sum: 0, count: 0 },
    inatento_hiperactivo: { sum: 0, count: 0 },
    depresion_ansiedad: { sum: 0, count: 0 },
  };

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    total += val;
    if (item.subscale && subSums[item.subscale]) {
      subSums[item.subscale]!.sum += val;
      subSums[item.subscale]!.count += 1;
    }
  }

  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 36;
  const band = total >= 46 ? 'alto' : total >= 36 ? 'elevado' : total >= 25 ? 'moderado' : 'bajo';
  const bandLabel =
    total >= 46
      ? 'Alto (≥ 46 — alta especificidad TDAH infantil)'
      : total >= 36
        ? 'Elevado (36–45 — umbral sensible ≥ 36)'
        : total >= 25
          ? 'Moderado (25–35)'
          : 'Bajo (< 25)';

  const avg = (k: string) => {
    const entry = subSums[k];
    return entry && entry.count > 0 ? round2(entry.sum / entry.count) : 0;
  };

  return {
    id: 'wurs25',
    name: wurs25Instrument.name,
    shortName: 'WURS-25',
    block: 'tdah',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 100,
    normalizedPercent: round2((total / 100) * 100),
    cutoffLabel: '≥ 36 (sensible) / ≥ 46 (específico)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Puntaje total ${total}/100. ${bandLabel}.`,
    subscales: [
      { id: 'animo_disruptivo', label: 'Ánimo / conducta disruptiva (media 0–4)', score: avg('animo_disruptivo'), maxScore: 4 },
      { id: 'inatento_hiperactivo', label: 'Inatento / hiperactivo (media 0–4)', score: avg('inatento_hiperactivo'), maxScore: 4 },
      { id: 'depresion_ansiedad', label: 'Depresión / ansiedad infantil (media 0–4)', score: avg('depresion_ansiedad'), maxScore: 4 },
    ],
    flags: exceedsCutoff ? [`WURS-25 = ${total} (antecedentes infantiles compatibles con TDAH)`] : [],
  };
}

export function scoreWfirss(
  answers: WfirsAnswerMap,
  skippedReason?: string,
  domainSkipFlags?: { skipWork?: boolean; skipSchool?: boolean }
): ScaleScoreResult {
  const items = wfirssInstrument.items;
  const domainOrder: Array<{ id: string; label: string }> = [
    { id: 'familia', label: 'A. Familia' },
    { id: 'trabajo', label: 'B. Trabajo' },
    { id: 'estudio', label: 'C. Estudio' },
    { id: 'habilidades_vida', label: 'D. Habilidades de vida' },
    { id: 'autoconcepto', label: 'E. Autoconcepto' },
    { id: 'social', label: 'F. Social' },
    { id: 'riesgo', label: 'G. Riesgo' },
  ];

  const stats: Record<
    string,
    { sum: number; validCount: number; ge2Count: number; eq3Count: number; naCount: number }
  > = {};
  for (const d of domainOrder) {
    stats[d.id] = { sum: 0, validCount: 0, ge2Count: 0, eq3Count: 0, naCount: 0 };
  }

  let answeredCount = 0;
  let totalValidSum = 0;
  let totalValidCount = 0;
  let totalGe2Count = 0;
  let riskSafetyItems: number[] = [];

  for (const item of items) {
    const val = answers[item.id];
    const dom = item.subscale ?? 'familia';
    if (dom === 'trabajo' && domainSkipFlags?.skipWork) continue;
    if (dom === 'estudio' && domainSkipFlags?.skipSchool) continue;

    if (val === undefined) continue;
    answeredCount++;
    const bucket = stats[dom]!;
    if (val === 'na') {
      bucket.naCount++;
      continue;
    }
    bucket.validCount++;
    bucket.sum += val;
    totalValidCount++;
    totalValidSum += val;
    if (val >= 2) {
      bucket.ge2Count++;
      totalGe2Count++;
      if (item.subscale === 'riesgo' && item.isSafetyCritical) {
        riskSafetyItems.push(item.number);
      }
    }
    if (val === 3) {
      bucket.eq3Count++;
    }
  }

  const expectedCount = items.filter((item) => {
    if (item.subscale === 'trabajo' && domainSkipFlags?.skipWork) return false;
    if (item.subscale === 'estudio' && domainSkipFlags?.skipSchool) return false;
    return true;
  }).length;

  const overallMean = totalValidCount > 0 ? round2(totalValidSum / totalValidCount) : 0;
  const subscales: SubscaleResult[] = [];
  let impairedDomainsCount = 0;

  for (const d of domainOrder) {
    const isSkippedDomain =
      (d.id === 'trabajo' && domainSkipFlags?.skipWork) ||
      (d.id === 'estudio' && domainSkipFlags?.skipSchool);
    if (isSkippedDomain) {
      subscales.push({
        id: d.id,
        label: `${d.label} (Omitido: no aplica)`,
        score: 0,
        maxScore: 3,
        detail: 'No aplica según perfil inicial',
      });
      continue;
    }
    const b = stats[d.id]!;
    const mean = b.validCount > 0 ? round2(b.sum / b.validCount) : 0;
    const impaired = b.ge2Count >= 2 || b.eq3Count >= 1 || mean >= 1.5;
    if (impaired) impairedDomainsCount++;
    subscales.push({
      id: d.id,
      label: d.label,
      score: mean,
      maxScore: 3,
      cutoff: 1.5,
      aboveCutoff: impaired,
      detail: `${b.ge2Count} ítem(s) ≥2 (${b.validCount} válidos, ${b.naCount} N/A)`,
    });
  }

  const completed = answeredCount === expectedCount && !skippedReason;
  const exceedsCutoff = impairedDomainsCount >= 2 || overallMean >= 1.0;
  const band =
    impairedDomainsCount >= 3 || overallMean >= 1.5
      ? 'alto'
      : exceedsCutoff
        ? 'elevado'
        : totalGe2Count >= 2
          ? 'moderado'
          : 'bajo';
  const bandLabel =
    impairedDomainsCount >= 2
      ? `Deterioro significativo en ${impairedDomainsCount} dominio(s)`
      : exceedsCutoff
        ? 'Impacto funcional elevado'
        : 'Impacto funcional bajo o acotado';

  const flags: string[] = [];
  if (impairedDomainsCount >= 2) {
    flags.push(`Deterioro clínico en ${impairedDomainsCount} dominios de WFIRS-S`);
  }
  if (riskSafetyItems.length > 0) {
    flags.push(`Ítems críticos de Riesgo elevados en WFIRS-S (${riskSafetyItems.length})`);
  }

  return {
    id: 'wfirss',
    name: wfirssInstrument.name,
    shortName: 'WFIRS-S',
    block: 'tdah',
    completed,
    skippedReason,
    answeredCount,
    totalCount: expectedCount,
    rawScore: overallMean,
    minPossible: 0,
    maxPossible: 3,
    normalizedPercent: round2((overallMean / 3) * 100),
    cutoffLabel: '≥ 2 dominios con deterioro (≥2 ítems ≥2 o media ≥1.5)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Media global ${overallMean.toFixed(2)}/3.00 sobre ${totalValidCount} ítems válidos. ${bandLabel}.`,
    subscales,
    flags,
  };
}
