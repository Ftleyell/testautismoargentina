import type {
  EvaluationSession,
  SafetyAlert,
  ScaleScoreResult,
  ScoredScaleId,
} from '../types';
import { wfirssInstrument } from '../instruments/wfirss';

export interface ArgentinaHelpline {
  name: string;
  phone: string;
  coverage: string;
  hours: string;
}

export const ARGENTINA_CRISIS_HELPLINES: ArgentinaHelpline[] = [
  {
    name: 'Centro de Asistencia al Suicida (CAS)',
    phone: '135',
    coverage: 'CABA y GBA (llamada gratuita)',
    hours: '24 horas, todos los días',
  },
  {
    name: 'Línea Nacional de Prevención del Suicidio',
    phone: '0800-345-1435',
    coverage: 'Todo el país (gratuita desde cualquier teléfono)',
    hours: '24 horas, todos los días',
  },
  {
    name: 'Línea Nacional de Salud Mental (Hospital Nacional en Red)',
    phone: '0800-999-0091',
    coverage: 'Todo el país (orientación y contención)',
    hours: '24 horas, todos los días',
  },
  {
    name: 'Emergencias Médicas / Guardia de Salud Mental',
    phone: '911 / 107 (SAME)',
    coverage: 'Urgencias inmediatas en vía pública o domicilio',
    hours: '24 horas',
  },
];

export function evaluateSafetyAlerts(
  session: EvaluationSession,
  _scales: Record<ScoredScaleId, ScaleScoreResult>
): SafetyAlert[] {
  const alerts: SafetyAlert[] = [];

  const phq9Item9 = session.answers.phq9['phq9_9'];
  if (phq9Item9 !== undefined && phq9Item9 > 0) {
    const freqLabel =
      phq9Item9 === 1
        ? 'Varios días (1)'
        : phq9Item9 === 2
          ? 'Más de la mitad de los días (2)'
          : 'Casi todos los días (3)';

    alerts.push({
      id: 'phq9_item9_risk',
      level: 'critical',
      sourceScale: 'PHQ-9 (Ítem 9)',
      title: 'Indicador positivo de ideación de muerte o autolesión',
      description: `La persona marcó "${freqLabel}" en el Ítem 9 del PHQ-9 ("Pensamientos de que estaría mejor muerto/a, o de lastimarse de alguna manera"). El PHQ-9 Ítem 9 funciona como disparador de evaluación clínica y no reemplaza una valoración estructurada de riesgo.`,
      clinicianAction:
        'Realizar evaluación clínica estructurada de riesgo suicida en la entrevista (p. ej. C-SSRS / ASQ), explorar intención, plan, acceso a medios y red de apoyo, y activar protocolo de contención o derivación urgente según criterio profesional.',
    });
  }

  const msiItem2 = session.answers.msibpd['msibpd_2'];
  if (msiItem2 === 1) {
    alerts.push({
      id: 'msibpd_item2_selfharm',
      level: 'warning',
      sourceScale: 'MSI-BPD (Ítem 2)',
      title: 'Antecedente referido de autolesión o intento de suicidio',
      description:
        'La persona respondió "Sí" al Ítem 2 del MSI-BPD (autolesión física deliberada o intento de suicidio previo).',
      clinicianAction:
        'Indagar temporalidad (pasado vs. actual), frecuencia, función regulatoria y riesgo vigente durante la entrevista clínica.',
    });
  }

  const criticalRiskItems = wfirssInstrument.items.filter(
    (item) => item.subscale === 'riesgo' && item.isSafetyCritical
  );
  const elevatedRiskLabels: string[] = [];
  for (const item of criticalRiskItems) {
    const val = session.answers.wfirss[item.id];
    if (typeof val === 'number' && val >= 2) {
      elevatedRiskLabels.push(`#${item.number}: ${item.text}`);
    }
  }

  if (elevatedRiskLabels.length > 0) {
    alerts.push({
      id: 'wfirss_risk_domain',
      level: 'warning',
      sourceScale: 'WFIRS-S (Dominio G — Riesgo)',
      title: `Conductas de riesgo frecuentes en el último mes (${elevatedRiskLabels.length})`,
      description: `Se reportó frecuencia "A menudo" o "Muy a menudo" en: ${elevatedRiskLabels.slice(0, 3).join(' | ')}${elevatedRiskLabels.length > 3 ? ' ...' : ''}`,
      clinicianAction:
        'Explorar consumo problemático, impulsividad conductual, seguridad vial o episodios de agresividad y su impacto en el entorno.',
    });
  }

  return alerts;
}
