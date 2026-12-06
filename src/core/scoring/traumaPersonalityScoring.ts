import type {
  AllAnswers,
  ScaleScoreResult,
  StandardAnswerMap,
} from '../types';
import { itqInstrument } from '../instruments/itq';
import { msibpdInstrument } from '../instruments/msibpd';
import { pid5Instrument } from '../instruments/pid5';

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function scoreItq(
  itqAnswers: AllAnswers['itq'],
  skippedReason?: string
): ScaleScoreResult {
  const items = itqInstrument.items;
  const map = itqAnswers.items;

  if (itqAnswers.hasTraumaExposure === false || skippedReason) {
    return {
      id: 'itq',
      name: itqInstrument.name,
      shortName: 'ITQ (2025)',
      block: 'trauma',
      completed: itqAnswers.hasTraumaExposure === false,
      skippedReason:
        skippedReason ??
        'Omitido automáticamente: sin evento traumático identificado en el filtro previo.',
      answeredCount: 0,
      totalCount: items.length,
      rawScore: 0,
      minPossible: 0,
      maxPossible: 48,
      normalizedPercent: 0,
      cutoffLabel: 'Criterios CIE-11 TEPT / TEPT-C (+ Controles 2025)',
      exceedsCutoff: false,
      band: 'bajo',
      bandLabel: 'No administrado (sin exposición traumática referida)',
      summaryText: 'No se identificó un evento traumático previo en la pantalla de filtro.',
      subscales: [],
      flags: [],
    };
  }

  const getScore = (id: string) => map[id]?.score ?? 0;
  const isAnswered = (id: string) => map[id] !== undefined;

  const stdMet = (id: string) => getScore(id) >= 2;
  const chkMet = (id: string) =>
    getScore(id) >= 2 && map[id]?.clinicalCheck === 'yes';

  let answeredCount = 0;
  for (const item of items) {
    if (isAnswered(item.id)) answeredCount++;
  }

  // Dimensional sums (P1-P6 = TEPT 0..24, C1-C6 = DSO 0..24)
  const reexpSum = getScore('itq_p1') + getScore('itq_p2');
  const avoidSum = getScore('itq_p3') + getScore('itq_p4');
  const threatSum = getScore('itq_p5') + getScore('itq_p6');
  const ptsdSymptomSum = reexpSum + avoidSum + threatSum;

  const adSum = getScore('itq_c1') + getScore('itq_c2');
  const nscSum = getScore('itq_c3') + getScore('itq_c4');
  const drSum = getScore('itq_c5') + getScore('itq_c6');
  const dsoSymptomSum = adSum + nscSum + drSum;

  const totalSymptomSum = ptsdSymptomSum + dsoSymptomSum;

  // Standard ICD-11 categorical rules
  const stdPtsdImp = stdMet('itq_p7') || stdMet('itq_p8') || stdMet('itq_p9');
  const stdPtsd =
    (stdMet('itq_p1') || stdMet('itq_p2')) &&
    (stdMet('itq_p3') || stdMet('itq_p4')) &&
    (stdMet('itq_p5') || stdMet('itq_p6')) &&
    stdPtsdImp;

  const stdDsoImp = stdMet('itq_c7') || stdMet('itq_c8') || stdMet('itq_c9');
  const stdDso =
    (stdMet('itq_c1') || stdMet('itq_c2')) &&
    (stdMet('itq_c3') || stdMet('itq_c4')) &&
    (stdMet('itq_c5') || stdMet('itq_c6')) &&
    stdDsoImp;

  const stdCptsd = stdPtsd && stdDso;

  // Clinical-check-adjusted (Shevlin et al., 2025)
  const chkPtsdImp = stdPtsdImp && itqAnswers.ptsdImpairmentCheck === 'yes';
  const chkPtsd =
    (chkMet('itq_p1') || chkMet('itq_p2')) &&
    (chkMet('itq_p3') || chkMet('itq_p4')) &&
    (chkMet('itq_p5') || chkMet('itq_p6')) &&
    chkPtsdImp;

  const chkDsoImp = stdDsoImp && itqAnswers.dsoImpairmentCheck === 'yes';
  const chkDso =
    (chkMet('itq_c1') || chkMet('itq_c2')) &&
    (chkMet('itq_c3') || chkMet('itq_c4')) &&
    (chkMet('itq_c5') || chkMet('itq_c6')) &&
    chkDsoImp;

  const chkCptsd = chkPtsd && chkDso;

  const completed = answeredCount === items.length && itqAnswers.hasTraumaExposure === true;
  const exceedsCutoff = stdPtsd || stdCptsd || chkPtsd || chkCptsd;

  const stdLabel = stdCptsd
    ? 'TEPT Complejo probable'
    : stdPtsd
      ? 'TEPT probable'
      : stdDso
        ? 'Solo síntomas DSO (sin TEPT completo)'
        : 'Sin criterios categóricos completos';

  const chkLabel = chkCptsd
    ? 'TEPT Complejo probable'
    : chkPtsd
      ? 'TEPT probable'
      : chkDso
        ? 'Solo síntomas DSO (sin TEPT completo)'
        : 'Sin criterios tras controles clínicos';

  const band =
    chkCptsd || stdCptsd
      ? 'alto'
      : chkPtsd || stdPtsd
        ? 'elevado'
        : totalSymptomSum >= 16
          ? 'moderado'
          : 'bajo';

  const flags: string[] = [];
  if (chkCptsd) flags.push('ITQ (con controles clínicos 2025): criterios de TEPT Complejo');
  else if (chkPtsd) flags.push('ITQ (con controles clínicos 2025): criterios de TEPT');
  else if (stdCptsd) flags.push('ITQ estándar CIE-11: criterios de TEPT Complejo (revisar controles clínicos)');
  else if (stdPtsd) flags.push('ITQ estándar CIE-11: criterios de TEPT (revisar controles clínicos)');

  return {
    id: 'itq',
    name: itqInstrument.name,
    shortName: 'ITQ (2025)',
    block: 'trauma',
    completed,
    answeredCount,
    totalCount: items.length,
    rawScore: totalSymptomSum,
    minPossible: 0,
    maxPossible: 48,
    normalizedPercent: round2((totalSymptomSum / 48) * 100),
    cutoffLabel: 'Algoritmo CIE-11 + Controles Clínicos (≥2 + Sí)',
    exceedsCutoff,
    band,
    bandLabel: `Con controles 2025: ${chkLabel}`,
    summaryText: `Suma dimensional síntomas (P1–P6 + C1–C6): ${totalSymptomSum}/48. CIE-11 estándar: ${stdLabel}. Ajustado por controles clínicos (Shevlin 2025): ${chkLabel}.`,
    subscales: [
      { id: 'tept_dim', label: 'Dimensión TEPT (P1–P6)', score: ptsdSymptomSum, maxScore: 24, detail: `Reexp: ${reexpSum}, Evit: ${avoidSum}, Amenaza: ${threatSum}` },
      { id: 'dso_dim', label: 'Dimensión Auto-Organización / DSO (C1–C6)', score: dsoSymptomSum, maxScore: 24, detail: `Desreg: ${adSum}, Autoconc: ${nscSum}, Relac: ${drSum}` },
      { id: 'cie11_std', label: 'Criterio CIE-11 Estándar (0=No, 1=TEPT, 2=TEPT-C)', score: stdCptsd ? 2 : stdPtsd ? 1 : 0, maxScore: 2, detail: stdLabel },
      { id: 'shevlin_2025', label: 'Criterio Controles Clínicos 2025 (0=No, 1=TEPT, 2=TEPT-C)', score: chkCptsd ? 2 : chkPtsd ? 1 : 0, maxScore: 2, detail: chkLabel },
    ],
    flags,
  };
}

export function scoreMsiBpd(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = msibpdInstrument.items;
  let answeredCount = 0;
  let total = 0;
  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    total += val === 1 ? 1 : 0;
  }

  const item2Positive = answers['msibpd_2'] === 1;
  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = total >= 7;
  const band = total >= 7 ? 'alto' : total >= 5 ? 'moderado' : 'bajo';
  const bandLabel = exceedsCutoff
    ? `Cribado positivo (≥ 7/10)`
    : total >= 5
      ? `Rasgos moderados (5–6/10)`
      : `Bajo (< 5/10)`;

  const flags: string[] = [];
  if (exceedsCutoff) flags.push(`MSI-BPD = ${total}/10 (cribado TLP positivo)`);
  if (item2Positive) {
    flags.push('MSI-BPD Ítem 2 = Sí (antecedente de autolesión física deliberada / intento de suicidio)');
  }

  return {
    id: 'msibpd',
    name: msibpdInstrument.name,
    shortName: 'MSI-BPD',
    block: 'trauma',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: total,
    minPossible: 0,
    maxPossible: 10,
    normalizedPercent: round2((total / 10) * 100),
    cutoffLabel: '≥ 7',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Puntaje total ${total}/10. ${bandLabel}.`,
    subscales: [],
    flags,
  };
}

export function scorePid5(
  answers: StandardAnswerMap,
  skippedReason?: string
): ScaleScoreResult {
  const items = pid5Instrument.items;
  let answeredCount = 0;
  let overallSum = 0;

  const factorBuckets: Record<
    string,
    { label: string; sum: number; count: number; argCutoff: number; argRef: string }
  > = {
    afectividad_negativa: { label: 'Afectividad Negativa (9 ítems)', sum: 0, count: 0, argCutoff: 3.36, argRef: 'M=2.63, DE=0.73' },
    desapego: { label: 'Desapego (6 ítems)', sum: 0, count: 0, argCutoff: 2.88, argRef: 'M=2.11, DE=0.77' },
    antagonismo: { label: 'Antagonismo (4 ítems)', sum: 0, count: 0, argCutoff: 3.14, argRef: 'M=2.31, DE=0.83' },
    desinhibicion: { label: 'Desinhibición (6 ítems)', sum: 0, count: 0, argCutoff: 2.71, argRef: 'M=2.01, DE=0.70' },
    psicoticismo: { label: 'Psicoticismo (6 ítems)', sum: 0, count: 0, argCutoff: 2.67, argRef: 'M=1.88, DE=0.79' },
  };

  for (const item of items) {
    const val = answers[item.id];
    if (val === undefined) continue;
    answeredCount++;
    const pts = item.reversed ? 6 - val : val;
    overallSum += pts;
    if (item.subscale && factorBuckets[item.subscale]) {
      factorBuckets[item.subscale]!.sum += pts;
      factorBuckets[item.subscale]!.count += 1;
    }
  }

  const overallMean = answeredCount > 0 ? round2(overallSum / answeredCount) : 0;
  const subscales = Object.entries(factorBuckets).map(([id, b]) => {
    const mean = b.count > 0 ? round2(b.sum / b.count) : 0;
    return {
      id,
      label: b.label,
      score: mean,
      minScore: 1,
      maxScore: 5,
      cutoff: b.argCutoff,
      aboveCutoff: mean >= b.argCutoff,
      detail: `Baremo AR (Sánchez 2020): ${b.argRef}; +1 DE ≥ ${b.argCutoff.toFixed(2)}`,
    };
  });

  const elevatedFactors = subscales.filter((s) => s.aboveCutoff);
  const completed = answeredCount === items.length && !skippedReason;
  const exceedsCutoff = elevatedFactors.length > 0;
  const band =
    elevatedFactors.length >= 2
      ? 'alto'
      : elevatedFactors.length === 1
        ? 'elevado'
        : overallMean >= 2.5
          ? 'moderado'
          : 'bajo';
  const bandLabel =
    elevatedFactors.length > 0
      ? `${elevatedFactors.length} factor(es) ≥ +1 DE respecto a baremo argentino`
      : 'Todos los factores dentro de ±1 DE del baremo argentino';

  return {
    id: 'pid5',
    name: pid5Instrument.name,
    shortName: 'PID-5 (AR-31)',
    block: 'trauma',
    completed,
    skippedReason,
    answeredCount,
    totalCount: items.length,
    rawScore: overallMean,
    minPossible: 1,
    maxPossible: 5,
    normalizedPercent: answeredCount > 0 ? round2(((overallMean - 1) / 4) * 100) : 0,
    cutoffLabel: 'Baremo AR (+1 DE por factor, escala 1–5)',
    exceedsCutoff,
    band,
    bandLabel,
    summaryText: `Media general ${overallMean.toFixed(2)}/5.00. ${bandLabel}.`,
    subscales,
    flags: elevatedFactors.map((f) => `PID-5 ${f.label}: ${f.score.toFixed(2)} (≥ +1 DE AR)`),
  };
}
