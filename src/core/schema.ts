import { z } from 'zod';
import type { EvaluationSession } from './types';

export const InstrumentIdSchema = z.enum([
  'aq50',
  'catq',
  'rbq2a',
  'gqasc',
  'eq60',
  'raadsr',
  'asrs',
  'wurs25',
  'wfirss',
  'gad7',
  'phq9',
  'lsassr',
  'ocir',
  'itq',
  'msibpd',
  'pid5',
]);

const StandardAnswerMapSchema = z.record(z.string(), z.number());
const WfirsAnswerMapSchema = z.record(
  z.string(),
  z.union([z.number(), z.literal('na')])
);
const LsasAnswerMapSchema = z.record(
  z.string(),
  z.object({
    fear: z.number(),
    avoidance: z.number(),
  })
);
const ItqAnswerMapSchema = z.record(
  z.string(),
  z.object({
    score: z.number(),
    clinicalCheck: z.enum(['yes', 'no']).optional(),
  })
);

const AcePlusSymptomRatingSchema = z.object({
  childhoodHome: z.boolean(),
  childhoodSchool: z.boolean(),
  adulthoodHome: z.boolean(),
  adulthoodWork: z.boolean(),
  notes: z.string().optional(),
});

export const EvaluationSessionSchema: z.ZodType<EvaluationSession> = z.object({
  schemaVersion: z.literal(1),
  sessionId: z.string().min(1),
  createdAt: z.string().min(1),
  updatedAt: z.string().min(1),
  completedAt: z.string().optional(),
  intake: z.object({
    alias: z.string(),
    age: z.number().int().min(12).max(120).optional(),
    currentlyWorking: z.boolean(),
    currentlyStudying: z.boolean(),
    includeGqAsc: z.boolean(),
    consentAccepted: z.boolean(),
  }),
  config: z.object({
    enabledInstruments: z.array(InstrumentIdSchema),
    officePinHash: z.string().optional(),
    allowPatientSummaryWhenNoPin: z.boolean(),
  }),
  answers: z.object({
    aq50: StandardAnswerMapSchema,
    catq: StandardAnswerMapSchema,
    rbq2a: StandardAnswerMapSchema,
    gqasc: StandardAnswerMapSchema,
    eq60: StandardAnswerMapSchema,
    raadsr: StandardAnswerMapSchema,
    asrs: StandardAnswerMapSchema,
    wurs25: StandardAnswerMapSchema,
    wfirss: WfirsAnswerMapSchema,
    gad7: StandardAnswerMapSchema,
    phq9: StandardAnswerMapSchema,
    lsassr: LsasAnswerMapSchema,
    ocir: StandardAnswerMapSchema,
    itq: z.object({
      hasTraumaExposure: z.boolean().nullable(),
      traumaDescription: z.string().optional(),
      items: ItqAnswerMapSchema,
      ptsdImpairmentCheck: z.enum(['yes', 'no']).optional(),
      dsoImpairmentCheck: z.enum(['yes', 'no']).optional(),
    }),
    msibpd: StandardAnswerMapSchema,
    pid5: StandardAnswerMapSchema,
  }),
  skippedInstruments: z.array(InstrumentIdSchema),
  clinician: z.object({
    aaa: z.object({
      symptoms: z.record(z.string(), z.boolean()),
      prerequisites: z.record(z.string(), z.boolean()),
      examples: z.record(z.string(), z.string()),
      informantConsulted: z.boolean(),
      clinicianConclusion: z.enum([
        'no_cumple',
        'compatible_espectro',
        'indeterminado',
      ]),
      notes: z.string(),
    }),
    acePlus: z.object({
      symptoms: z.record(z.string(), AcePlusSymptomRatingSchema),
      childhoodCriteria: z.object({
        c1MultipleSettings: z.boolean(),
        c2BeforeAge12: z.boolean(),
        c3Impairment: z.boolean(),
        c4BetterExplainedByOther: z.boolean(),
      }),
      adulthoodCriteria: z.object({
        a1ChildhoodCriterionMet: z.boolean(),
        a2MultipleSettings: z.boolean(),
        a3Duration6Months: z.boolean(),
        a4Impairment: z.boolean(),
        a5BetterExplainedByOther: z.boolean(),
      }),
      informantName: z.string(),
      informantRelationship: z.string(),
      comorbiditiesReviewed: z.array(z.string()),
      notes: z.string(),
    }),
    generalNotes: z.string(),
  }),
});
