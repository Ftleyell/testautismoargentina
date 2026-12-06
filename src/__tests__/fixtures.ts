import { ALL_INSTRUMENT_IDS } from '../core/instruments/registry';
import type { EvaluationSession } from '../core/types';

export function createEmptySession(
  overrides?: Partial<EvaluationSession>
): EvaluationSession {
  return {
    schemaVersion: 1,
    sessionId: 'test-session-1',
    createdAt: '2026-12-06T00:00:00.000Z',
    updatedAt: '2026-12-06T00:00:00.000Z',
    intake: {
      alias: 'Paciente Prueba',
      age: 29,
      currentlyWorking: true,
      currentlyStudying: true,
      includeGqAsc: true,
      consentAccepted: true,
    },
    config: {
      enabledInstruments: [...ALL_INSTRUMENT_IDS],
      allowPatientSummaryWhenNoPin: true,
    },
    answers: {
      aq50: {},
      catq: {},
      rbq2a: {},
      gqasc: {},
      eq60: {},
      raadsr: {},
      asrs: {},
      wurs25: {},
      wfirss: {},
      gad7: {},
      phq9: {},
      lsassr: {},
      ocir: {},
      itq: {
        hasTraumaExposure: null,
        items: {},
      },
      msibpd: {},
      pid5: {},
    },
    skippedInstruments: [],
    clinician: {
      aaa: {
        symptoms: {},
        prerequisites: {},
        examples: {},
        informantConsulted: false,
        clinicianConclusion: 'indeterminado',
        notes: '',
      },
      acePlus: {
        symptoms: {},
        childhoodCriteria: {
          c1MultipleSettings: false,
          c2BeforeAge12: false,
          c3Impairment: false,
          c4BetterExplainedByOther: false,
        },
        adulthoodCriteria: {
          a1ChildhoodCriterionMet: false,
          a2MultipleSettings: false,
          a3Duration6Months: false,
          a4Impairment: false,
          a5BetterExplainedByOther: false,
        },
        informantName: '',
        informantRelationship: '',
        comorbiditiesReviewed: [],
        notes: '',
      },
      generalNotes: '',
    },
    ...overrides,
  };
}
