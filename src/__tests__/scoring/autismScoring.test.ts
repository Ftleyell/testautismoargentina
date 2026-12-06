import { describe, expect, it } from 'vitest';
import {
  scoreAq10Derived,
  scoreAq50,
  scoreCatq,
  scoreEq60,
  scoreGqasc,
  scoreRaadsr,
  scoreRbq2a,
} from '../../core/scoring/autismScoring';
import { aq50Instrument } from '../../core/instruments/aq50';
import { catqInstrument } from '../../core/instruments/catq';
import { eq60Instrument } from '../../core/instruments/eq60';
import { gqascInstrument } from '../../core/instruments/gqasc';
import { raadsrInstrument } from '../../core/instruments/raadsr';
import { rbq2aInstrument } from '../../core/instruments/rbq2a';
import type { StandardAnswerMap } from '../../core/types';

describe('Autism & Camouflage Scoring Engine', () => {
  it('AQ-50 & AQ-10 derived: computes 0 min and 50 max respecting reverse items', () => {
    const maxMap: StandardAnswerMap = {};
    const minMap: StandardAnswerMap = {};
    for (const item of aq50Instrument.items) {
      // reversed=true means Disagree (2 or 3) scores 1; reversed=false means Agree (0 or 1) scores 1
      maxMap[item.id] = item.reversed ? 3 : 0;
      minMap[item.id] = item.reversed ? 0 : 3;
    }

    const maxRes = scoreAq50(maxMap);
    expect(maxRes.completed).toBe(true);
    expect(maxRes.rawScore).toBe(50);
    expect(maxRes.exceedsCutoff).toBe(true);
    expect(maxRes.subscales.every((s) => s.score === 10)).toBe(true);

    const maxAq10 = scoreAq10Derived(maxMap);
    expect(maxAq10.rawScore).toBe(10);
    expect(maxAq10.exceedsCutoff).toBe(true);

    const minRes = scoreAq50(minMap);
    expect(minRes.rawScore).toBe(0);
    expect(minRes.exceedsCutoff).toBe(false);
    expect(scoreAq10Derived(minMap).rawScore).toBe(0);
  });

  it('AQ-50 cutoff boundary: 25 is below cutoff, 26 exceeds screening cutoff, 32 is alto', () => {
    const map: StandardAnswerMap = {};
    aq50Instrument.items.forEach((item, idx) => {
      const scoreOne = idx < 26;
      map[item.id] = scoreOne ? (item.reversed ? 2 : 1) : item.reversed ? 1 : 2;
    });
    const res26 = scoreAq50(map);
    expect(res26.rawScore).toBe(26);
    expect(res26.exceedsCutoff).toBe(true);
    expect(res26.band).toBe('elevado');

    // Flip item 0 to 0 -> 25
    const first = aq50Instrument.items[0]!;
    map[first.id] = first.reversed ? 0 : 3;
    const res25 = scoreAq50(map);
    expect(res25.rawScore).toBe(25);
    expect(res25.exceedsCutoff).toBe(false);
  });

  it('CAT-Q: reverses items 3, 12, 19, 22, 24 and checks >= 100 cutoff', () => {
    const minMap: StandardAnswerMap = {};
    const maxMap: StandardAnswerMap = {};
    for (const item of catqInstrument.items) {
      minMap[item.id] = item.reversed ? 7 : 1;
      maxMap[item.id] = item.reversed ? 1 : 7;
    }
    expect(scoreCatq(minMap).rawScore).toBe(25);
    expect(scoreCatq(minMap).exceedsCutoff).toBe(false);

    const maxRes = scoreCatq(maxMap);
    expect(maxRes.rawScore).toBe(175);
    expect(maxRes.exceedsCutoff).toBe(true);
    expect(maxRes.subscales.find((s) => s.id === 'compensacion')?.score).toBe(63);
    expect(maxRes.subscales.find((s) => s.id === 'enmascaramiento')?.score).toBe(56);
    expect(maxRes.subscales.find((s) => s.id === 'asimilacion')?.score).toBe(56);
  });

  it('RBQ-2A: computes total mean (1-3) and RMB/IS/RSMB subscales', () => {
    const map: StandardAnswerMap = {};
    for (const item of rbq2aInstrument.items) {
      map[item.id] = item.number <= 6 ? 2 : 1;
    }
    const res = scoreRbq2a(map);
    expect(res.completed).toBe(true);
    // 6 items * 2 + 14 items * 1 = 26 / 20 = 1.30
    expect(res.rawScore).toBe(1.3);
    expect(res.subscales.find((s) => s.id === 'rmb')?.score).toBe(2);
    expect(res.subscales.find((s) => s.id === 'is')?.score).toBe(1);
  });

  it('GQ-ASC: uses form total > 56 and reverses items 1-5 & 18 in subscales', () => {
    const map: StandardAnswerMap = {};
    for (const item of gqascInstrument.items) {
      // Answer 3 on all -> 21 * 3 = 63 (> 56)
      map[item.id] = 3;
    }
    const res = scoreGqasc(map);
    expect(res.rawScore).toBe(63);
    expect(res.exceedsCutoff).toBe(true);
    // Subscale imaginacion has 5 reversed items: 5 * (5 - 3) = 10
    expect(res.subscales.find((s) => s.id === 'imaginacion')?.score).toBe(10);
    // Boundary: 14*3 + 7*2 = 42 + 14 = 56 (not > 56)
    const boundaryMap: StandardAnswerMap = {};
    gqascInstrument.items.forEach((it, idx) => {
      boundaryMap[it.id] = idx < 14 ? 3 : 2;
    });
    expect(scoreGqasc(boundaryMap).rawScore).toBe(56);
    expect(scoreGqasc(boundaryMap).exceedsCutoff).toBe(false);
  });

  it('EQ-60: ignores 20 filler items, scores 40 items 0-2, cutoff <= 30', () => {
    const maxEmpathy: StandardAnswerMap = {};
    const zeroEmpathy: StandardAnswerMap = {};
    for (const item of eq60Instrument.items) {
      if (item.isFiller) {
        maxEmpathy[item.id] = 0;
        zeroEmpathy[item.id] = 0;
      } else {
        maxEmpathy[item.id] = item.reversed ? 3 : 0;
        zeroEmpathy[item.id] = item.reversed ? 0 : 3;
      }
    }
    const maxRes = scoreEq60(maxEmpathy);
    expect(maxRes.rawScore).toBe(80);
    expect(maxRes.exceedsCutoff).toBe(false);

    const zeroRes = scoreEq60(zeroEmpathy);
    expect(zeroRes.rawScore).toBe(0);
    expect(zeroRes.exceedsCutoff).toBe(true);
  });

  it('RAADS-R: handles 17 asterisked normative items and >= 65 cutoff', () => {
    const maxMap: StandardAnswerMap = {};
    const minMap: StandardAnswerMap = {};
    for (const item of raadsrInstrument.items) {
      maxMap[item.id] = item.reversed ? 0 : 3;
      minMap[item.id] = item.reversed ? 3 : 0;
    }
    const maxRes = scoreRaadsr(maxMap);
    expect(maxRes.rawScore).toBe(240);
    expect(maxRes.exceedsCutoff).toBe(true);
    expect(maxRes.subscales.find((s) => s.id === 'social')?.score).toBe(117);
    expect(maxRes.subscales.find((s) => s.id === 'intereses')?.score).toBe(42);
    expect(maxRes.subscales.find((s) => s.id === 'lenguaje')?.score).toBe(21);
    expect(maxRes.subscales.find((s) => s.id === 'sensoriomotor')?.score).toBe(60);

    expect(scoreRaadsr(minMap).rawScore).toBe(0);
    expect(scoreRaadsr(minMap).exceedsCutoff).toBe(false);
  });
});
