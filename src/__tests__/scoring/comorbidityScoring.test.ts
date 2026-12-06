import { describe, expect, it } from 'vitest';
import { scoreAsrs, scoreWfirss, scoreWurs25 } from '../../core/scoring/adhdScoring';
import { scoreGad7, scoreLsassr, scoreOcir, scorePhq9 } from '../../core/scoring/moodAnxietyScoring';
import { scoreItq, scoreMsiBpd, scorePid5 } from '../../core/scoring/traumaPersonalityScoring';
import { evaluateAaa, evaluateAcePlus } from '../../core/scoring/clinicianScoring';
import { wfirssInstrument } from '../../core/instruments/wfirss';
import { pid5Instrument } from '../../core/instruments/pid5';
import { ocirInstrument } from '../../core/instruments/ocir';
import { lsassrInstrument } from '../../core/instruments/lsassr';
import { asrsInstrument } from '../../core/instruments/asrs';
import { wurs25Instrument } from '../../core/instruments/wurs25';
import { createEmptySession } from '../fixtures';
import type { LsasAnswerMap, StandardAnswerMap, WfirsAnswerMap } from '../../core/types';

describe('ADHD, Mood, OCD, Trauma, Personality & Clinician Guides Scoring', () => {
  it('ASRS-v1.1: Part A shaded thresholds (1-3 >= 2, 4-6 >= 3)', () => {
    const map: StandardAnswerMap = {};
    for (const item of asrsInstrument.items) map[item.id] = 0;
    // Set items 1,2,3 = 2 and item 4 = 2 (NOT shaded for item 4!), item 5 = 3 -> total shaded = 4? No, 1,2,3,5 = 4
    map['asrs_1'] = 2;
    map['asrs_2'] = 2;
    map['asrs_3'] = 2;
    map['asrs_4'] = 2; // threshold is 3, so NOT met
    map['asrs_5'] = 2; // threshold is 3, so NOT met
    expect(scoreAsrs(map).rawScore).toBe(3);
    expect(scoreAsrs(map).exceedsCutoff).toBe(false);

    map['asrs_4'] = 3;
    expect(scoreAsrs(map).rawScore).toBe(4);
    expect(scoreAsrs(map).exceedsCutoff).toBe(true);
  });

  it('WURS-25: cutoffs >= 36 (elevado) and >= 46 (alto)', () => {
    const map: StandardAnswerMap = {};
    for (const item of wurs25Instrument.items) map[item.id] = 0;
    for (let i = 1; i <= 9; i++) map[`wurs25_${i}`] = 4; // 36
    const res36 = scoreWurs25(map);
    expect(res36.rawScore).toBe(36);
    expect(res36.exceedsCutoff).toBe(true);
    expect(res36.band).toBe('elevado');

    map['wurs25_10'] = 4;
    map['wurs25_11'] = 4;
    map['wurs25_12'] = 2; // 46
    const res46 = scoreWurs25(map);
    expect(res46.rawScore).toBe(46);
    expect(res46.band).toBe('alto');
  });

  it('WFIRS-S: excludes N/A from mean and skips work/study when not applicable', () => {
    const map: WfirsAnswerMap = {};
    for (const item of wfirssInstrument.items) {
      if (item.subscale === 'trabajo' || item.subscale === 'estudio') continue;
      if (item.subscale === 'familia') {
        map[item.id] = item.number <= 2 ? 3 : 'na'; // 2 valid items scored 3, 6 N/A -> mean 3.00!
      } else {
        map[item.id] = 0;
      }
    }
    const res = scoreWfirss(map, undefined, { skipWork: true, skipSchool: true });
    expect(res.completed).toBe(true);
    expect(res.totalCount).toBe(48); // 69 - 11 work - 10 school
    expect(res.subscales.find((s) => s.id === 'familia')?.score).toBe(3);
    expect(res.subscales.find((s) => s.id === 'trabajo')?.detail).toContain('No aplica');
  });

  it('GAD-7 & PHQ-9: bands and Item 9 safety flag', () => {
    expect(
      scoreGad7({ gad7_1: 2, gad7_2: 2, gad7_3: 2, gad7_4: 2, gad7_5: 2, gad7_6: 0, gad7_7: 0 }).rawScore
    ).toBe(10);
    expect(
      scoreGad7({ gad7_1: 2, gad7_2: 2, gad7_3: 2, gad7_4: 2, gad7_5: 2, gad7_6: 0, gad7_7: 0 }).exceedsCutoff
    ).toBe(true);

    const phq = scorePhq9({
      phq9_1: 1,
      phq9_2: 0,
      phq9_3: 0,
      phq9_4: 0,
      phq9_5: 0,
      phq9_6: 0,
      phq9_7: 0,
      phq9_8: 0,
      phq9_9: 1,
    });
    expect(phq.band).toBe('critico');
    expect(phq.flags.some((f) => f.includes('ALERTA CRÍTICA'))).toBe(true);
  });

  it('LSAS-SR: computes Fear + Avoidance and Performance vs Social split', () => {
    const map: LsasAnswerMap = {};
    for (const item of lsassrInstrument.items) {
      map[item.id] = { fear: 2, avoidance: 1 };
    }
    const res = scoreLsassr(map);
    expect(res.rawScore).toBe(72); // 24 * 3
    expect(res.subscales.find((s) => s.id === 'miedo')?.score).toBe(48);
    expect(res.subscales.find((s) => s.id === 'evitacion')?.score).toBe(24);
    expect(res.subscales.find((s) => s.id === 'desempeno')?.score).toBe(39); // 13*3
    expect(res.subscales.find((s) => s.id === 'social')?.score).toBe(33); // 11*3
  });

  it('OCI-R: reports classic 18 total, OCD-15 without hoarding, and hoarding separately', () => {
    const map: StandardAnswerMap = {};
    for (const item of ocirInstrument.items) {
      map[item.id] = item.subscale === 'acumulacion' ? 3 : 1;
    }
    const res = scoreOcir(map);
    expect(res.rawScore).toBe(24); // 15*1 + 3*3
    expect(res.subscales.find((s) => s.id === 'toc15')?.score).toBe(15);
    expect(res.subscales.find((s) => s.id === 'acumulacion')?.score).toBe(9);
    expect(res.subscales.find((s) => s.id === 'acumulacion')?.aboveCutoff).toBe(true);
  });

  it('ITQ (2025): distinguishes standard ICD-11 CPTSD vs Shevlin clinical-check-adjusted CPTSD', () => {
    const res = scoreItq({
      hasTraumaExposure: true,
      ptsdImpairmentCheck: 'yes',
      dsoImpairmentCheck: 'no', // Fails DSO clinical check!
      items: {
        itq_p1: { score: 3, clinicalCheck: 'yes' },
        itq_p2: { score: 0 },
        itq_p3: { score: 2, clinicalCheck: 'yes' },
        itq_p4: { score: 0 },
        itq_p5: { score: 2, clinicalCheck: 'yes' },
        itq_p6: { score: 0 },
        itq_p7: { score: 2 },
        itq_p8: { score: 0 },
        itq_p9: { score: 0 },
        itq_c1: { score: 3, clinicalCheck: 'yes' },
        itq_c2: { score: 0 },
        itq_c3: { score: 2, clinicalCheck: 'yes' },
        itq_c4: { score: 0 },
        itq_c5: { score: 2, clinicalCheck: 'yes' },
        itq_c6: { score: 0 },
        itq_c7: { score: 3 },
        itq_c8: { score: 0 },
        itq_c9: { score: 0 },
      },
    });
    expect(res.completed).toBe(true);
    // Standard ICD-11 meets CPTSD (2)
    expect(res.subscales.find((s) => s.id === 'cie11_std')?.score).toBe(2);
    // Clinical-check 2025 fails DSO impairment check -> only PTSD (1)
    expect(res.subscales.find((s) => s.id === 'shevlin_2025')?.score).toBe(1);
  });

  it('MSI-BPD & PID-5 (Arg-31): flags MSI item 2 and reverses PID-5 items 15, 19, 27', () => {
    const msi = scoreMsiBpd({
      msibpd_1: 1, msibpd_2: 1, msibpd_3: 1, msibpd_4: 1, msibpd_5: 1,
      msibpd_6: 1, msibpd_7: 1, msibpd_8: 0, msibpd_9: 0, msibpd_10: 0,
    });
    expect(msi.rawScore).toBe(7);
    expect(msi.exceedsCutoff).toBe(true);
    expect(msi.flags.length).toBe(2);

    const pidMax: StandardAnswerMap = {};
    for (const it of pid5Instrument.items) {
      pidMax[it.id] = it.reversed ? 1 : 5;
    }
    const pidRes = scorePid5(pidMax);
    expect(pidRes.rawScore).toBe(5);
    expect(pidRes.subscales.every((s) => s.score === 5)).toBe(true);
  });

  it('AAA & ACE+ v.2 clinician evaluators classify strict thresholds accurately', () => {
    const session = createEmptySession();
    session.clinician.aaa.symptoms = {
      aaa_a1: true, aaa_a2: true, aaa_a3: true,
      aaa_b1: true, aaa_b2: true, aaa_b3: true,
      aaa_c1: true, aaa_c2: true, aaa_c3: true,
      aaa_d1: true,
    };
    session.clinician.aaa.prerequisites = {
      aaa_e1: true, aaa_e2: true, aaa_e3: true, aaa_e4: true, aaa_e5: true,
    };
    expect(evaluateAaa(session.clinician.aaa).meetsStrictAaaCriteria).toBe(true);

    // ACE+ Inattentive presentation
    for (let i = 1; i <= 5; i++) {
      session.clinician.acePlus.symptoms[`ace_${i}`] = {
        childhoodHome: i <= 3,
        childhoodSchool: false,
        adulthoodHome: true,
        adulthoodWork: false,
      };
    }
    session.clinician.acePlus.childhoodCriteria = {
      c1MultipleSettings: true,
      c2BeforeAge12: true,
      c3Impairment: true,
      c4BetterExplainedByOther: false,
    };
    session.clinician.acePlus.adulthoodCriteria = {
      a1ChildhoodCriterionMet: true,
      a2MultipleSettings: true,
      a3Duration6Months: true,
      a4Impairment: true,
      a5BetterExplainedByOther: false,
    };
    expect(evaluateAcePlus(session.clinician.acePlus).classification).toContain(
      'Predominantemente Inatenta'
    );
  });
});
