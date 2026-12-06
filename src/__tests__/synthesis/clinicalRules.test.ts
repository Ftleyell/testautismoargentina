import { describe, expect, it } from 'vitest';
import { scoreFullBattery } from '../../core/scoring';
import { aq50Instrument } from '../../core/instruments/aq50';
import { raadsrInstrument } from '../../core/instruments/raadsr';
import { catqInstrument } from '../../core/instruments/catq';
import { asrsInstrument } from '../../core/instruments/asrs';
import { wurs25Instrument } from '../../core/instruments/wurs25';
import { wfirssInstrument } from '../../core/instruments/wfirss';
import { createEmptySession } from '../fixtures';

describe('Clinical Synthesis & Safety Protocol', () => {
  it('triggers critical Argentina safety alert when PHQ-9 Item 9 > 0', () => {
    const session = createEmptySession();
    session.answers.phq9 = {
      phq9_1: 2, phq9_2: 2, phq9_3: 1, phq9_4: 1, phq9_5: 1,
      phq9_6: 1, phq9_7: 1, phq9_8: 1, phq9_9: 2,
    };
    const report = scoreFullBattery(session);
    expect(report.safetyAlerts.some((a) => a.level === 'critical' && a.id === 'phq9_item9_risk')).toBe(
      true
    );
    expect(report.patientOrientativeSummary.headline).toContain('acompañamiento');
  });

  it('detects convergent TEA + Camouflage + Developmental ADHD (AuDHD)', () => {
    const session = createEmptySession();
    for (const item of aq50Instrument.items) {
      session.answers.aq50[item.id] = item.reversed ? 3 : 0; // 50/50
    }
    for (const item of raadsrInstrument.items) {
      session.answers.raadsr[item.id] = item.reversed ? 0 : 3; // 240/240
    }
    for (const item of catqInstrument.items) {
      session.answers.catq[item.id] = item.reversed ? 1 : 7; // 175
    }
    // Make EQ-60 borderline/preserved (or AQ borderline) and ASRS+WURS+WFIRS positive
    for (const item of asrsInstrument.items) {
      session.answers.asrs[item.id] = 3;
    }
    for (const item of wurs25Instrument.items) {
      session.answers.wurs25[item.id] = 3;
    }
    for (const item of wfirssInstrument.items) {
      session.answers.wfirss[item.id] = 2;
    }

    const report = scoreFullBattery(session);
    const ids = report.differentialHypotheses.map((h) => h.id);
    expect(ids).toContain('perfil_tea_convergente');
    expect(ids).toContain('perfil_tdah_evolutivo');
    expect(
      report.differentialHypotheses.find((h) => h.id === 'perfil_tdah_evolutivo')?.title
    ).toContain('AuDHD');
  });
});
