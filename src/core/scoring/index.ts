import type {
  BatteryEvaluationReport,
  EvaluationSession,
  InstrumentId,
  ScaleScoreResult,
  ScoredScaleId,
} from '../types';
import {
  scoreAq10Derived,
  scoreAq50,
  scoreCatq,
  scoreEq60,
  scoreGqasc,
  scoreRaadsr,
  scoreRbq2a,
} from './autismScoring';
import { scoreAsrs, scoreWfirss, scoreWurs25 } from './adhdScoring';
import { scoreGad7, scoreLsassr, scoreOcir, scorePhq9 } from './moodAnxietyScoring';
import { scoreItq, scoreMsiBpd, scorePid5 } from './traumaPersonalityScoring';
import { evaluateAaa, evaluateAcePlus } from './clinicianScoring';
import { evaluateSafetyAlerts } from '../synthesis/safetyProtocol';
import {
  buildPatientOrientativeSummary,
  evaluateDifferentialHypotheses,
} from '../synthesis/clinicalRules';

export function scoreFullBattery(session: EvaluationSession): BatteryEvaluationReport {
  const skippedSet = new Set<InstrumentId>(session.skippedInstruments);
  const enabledSet = new Set<InstrumentId>(session.config.enabledInstruments);

  const getSkippedReason = (id: InstrumentId): string | undefined => {
    if (!enabledSet.has(id)) return 'No incluido en la configuración de esta batería.';
    if (skippedSet.has(id)) {
      if (id === 'gqasc' && !session.intake.includeGqAsc) {
        return 'No aplicado según perfil inicial (GQ-ASC opt-in).';
      }
      return 'Omitido por el usuario o por salto condicional.';
    }
    if (id === 'gqasc' && !session.intake.includeGqAsc) {
      return 'No aplicado según perfil inicial (GQ-ASC opt-in).';
    }
    return undefined;
  };

  const scales: Record<ScoredScaleId, ScaleScoreResult> = {
    aq50: scoreAq50(session.answers.aq50, getSkippedReason('aq50')),
    aq10: scoreAq10Derived(session.answers.aq50, getSkippedReason('aq50')),
    catq: scoreCatq(session.answers.catq, getSkippedReason('catq')),
    rbq2a: scoreRbq2a(session.answers.rbq2a, getSkippedReason('rbq2a')),
    gqasc: scoreGqasc(session.answers.gqasc, getSkippedReason('gqasc')),
    eq60: scoreEq60(session.answers.eq60, getSkippedReason('eq60')),
    raadsr: scoreRaadsr(session.answers.raadsr, getSkippedReason('raadsr')),
    asrs: scoreAsrs(session.answers.asrs, getSkippedReason('asrs')),
    wurs25: scoreWurs25(session.answers.wurs25, getSkippedReason('wurs25')),
    wfirss: scoreWfirss(session.answers.wfirss, getSkippedReason('wfirss'), {
      skipWork: !session.intake.currentlyWorking,
      skipSchool: !session.intake.currentlyStudying,
    }),
    gad7: scoreGad7(session.answers.gad7, getSkippedReason('gad7')),
    phq9: scorePhq9(session.answers.phq9, getSkippedReason('phq9')),
    lsassr: scoreLsassr(session.answers.lsassr, getSkippedReason('lsassr')),
    ocir: scoreOcir(session.answers.ocir, getSkippedReason('ocir')),
    itq: scoreItq(session.answers.itq, getSkippedReason('itq')),
    msibpd: scoreMsiBpd(session.answers.msibpd, getSkippedReason('msibpd')),
    pid5: scorePid5(session.answers.pid5, getSkippedReason('pid5')),
  };

  const orderedScales: ScaleScoreResult[] = [
    scales.aq50,
    scales.aq10,
    scales.catq,
    scales.rbq2a,
    scales.gqasc,
    scales.eq60,
    scales.raadsr,
    scales.asrs,
    scales.wurs25,
    scales.wfirss,
    scales.gad7,
    scales.phq9,
    scales.lsassr,
    scales.ocir,
    scales.itq,
    scales.msibpd,
    scales.pid5,
  ];

  const safetyAlerts = evaluateSafetyAlerts(session, scales);
  const differentialHypotheses = evaluateDifferentialHypotheses(scales);
  const patientOrientativeSummary = buildPatientOrientativeSummary(
    scales,
    safetyAlerts.some((a) => a.level === 'critical')
  );
  const aaaSummary = evaluateAaa(session.clinician.aaa);
  const acePlusSummary = evaluateAcePlus(session.clinician.acePlus);

  return {
    scoredAt: new Date().toISOString(),
    scales,
    orderedScales,
    safetyAlerts,
    differentialHypotheses,
    patientOrientativeSummary,
    aaaSummary,
    acePlusSummary,
  };
}
