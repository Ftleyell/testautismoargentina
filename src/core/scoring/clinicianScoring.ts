import type {
  AaaClinicianState,
  AcePlusClinicianState,
  BatteryEvaluationReport,
} from '../types';
import { AAA_SYMPTOMS, AAA_PREREQUISITES } from '../clinician-guides/aaa';
import { ACE_PLUS_SYMPTOMS } from '../clinician-guides/acePlus';

export function evaluateAaa(aaa: AaaClinicianState): BatteryEvaluationReport['aaaSummary'] {
  let domainACount = 0;
  let domainBCount = 0;
  let domainCCount = 0;
  let domainDCount = 0;

  for (const s of AAA_SYMPTOMS) {
    if (!aaa.symptoms[s.id]) continue;
    if (s.domain === 'A') domainACount++;
    else if (s.domain === 'B') domainBCount++;
    else if (s.domain === 'C') domainCCount++;
    else if (s.domain === 'D') domainDCount++;
  }

  let prerequisitesMet = 0;
  for (const p of AAA_PREREQUISITES) {
    if (aaa.prerequisites[p.id]) prerequisitesMet++;
  }

  const totalSymptoms = domainACount + domainBCount + domainCCount + domainDCount;
  const meetsStrictAaaCriteria =
    domainACount >= 3 &&
    domainBCount >= 3 &&
    domainCCount >= 3 &&
    domainDCount >= 1 &&
    prerequisitesMet === 5;

  return {
    domainACount,
    domainBCount,
    domainCCount,
    domainDCount,
    totalSymptoms,
    prerequisitesMet,
    meetsStrictAaaCriteria,
  };
}

export function evaluateAcePlus(
  ace: AcePlusClinicianState
): BatteryEvaluationReport['acePlusSummary'] {
  let childInattentionCount = 0;
  let childHyperactivityCount = 0;
  let adultInattentionCount = 0;
  let adultHyperactivityCount = 0;

  for (const s of ACE_PLUS_SYMPTOMS) {
    const rating = ace.symptoms[s.id];
    if (!rating) continue;
    const childMet = rating.childhoodHome || rating.childhoodSchool;
    const adultMet = rating.adulthoodHome || rating.adulthoodWork;

    if (s.domain === 'inatencion') {
      if (childMet) childInattentionCount++;
      if (adultMet) adultInattentionCount++;
    } else {
      if (childMet) childHyperactivityCount++;
      if (adultMet) adultHyperactivityCount++;
    }
  }

  const cc = ace.childhoodCriteria;
  const ac = ace.adulthoodCriteria;

  const childInattDomain = childInattentionCount >= 3;
  const childHyperDomain = childHyperactivityCount >= 3;
  const childAllPrereqs =
    cc.c1MultipleSettings &&
    cc.c2BeforeAge12 &&
    cc.c3Impairment &&
    !cc.c4BetterExplainedByOther;

  const childMetEffective =
    ac.a1ChildhoodCriterionMet || ((childInattDomain || childHyperDomain) && childAllPrereqs);

  const adultInattDomain = adultInattentionCount >= 5;
  const adultHyperDomain = adultHyperactivityCount >= 5;
  const adultAllPrereqs =
    childMetEffective &&
    ac.a2MultipleSettings &&
    ac.a3Duration6Months &&
    ac.a4Impairment &&
    !ac.a5BetterExplainedByOther;

  let classification: BatteryEvaluationReport['acePlusSummary']['classification'] =
    'Sin clasificación completa';

  if (adultAllPrereqs && adultInattDomain && adultHyperDomain) {
    classification = 'Presentación Combinada (DSM-5 / CIE-11 6A05.2)';
  } else if (adultAllPrereqs && adultInattDomain && !adultHyperDomain) {
    classification = 'Presentación Predominantemente Inatenta (DSM-5 / CIE-11 6A05.0)';
  } else if (adultAllPrereqs && !adultInattDomain && adultHyperDomain) {
    classification = 'Presentación Predominantemente Hiperactiva-Impulsiva (DSM-5 / CIE-11 6A05.1)';
  } else if (
    adultInattentionCount > 0 ||
    adultHyperactivityCount > 0 ||
    childInattentionCount > 0 ||
    childHyperactivityCount > 0
  ) {
    classification = 'Criterios parciales / No concluyente';
  }

  return {
    childInattentionCount,
    childHyperactivityCount,
    adultInattentionCount,
    adultHyperactivityCount,
    classification,
  };
}
