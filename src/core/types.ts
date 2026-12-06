export type InstrumentId =
  | 'aq50'
  | 'catq'
  | 'rbq2a'
  | 'gqasc'
  | 'eq60'
  | 'raadsr'
  | 'asrs'
  | 'wurs25'
  | 'wfirss'
  | 'gad7'
  | 'phq9'
  | 'lsassr'
  | 'ocir'
  | 'itq'
  | 'msibpd'
  | 'pid5';

export type ScoredScaleId = InstrumentId | 'aq10';

export type BlockId = 'tea' | 'tdah' | 'animo' | 'trauma';

export interface ScaleOption {
  value: number;
  label: string;
  shortLabel?: string;
}

export interface InstrumentItem {
  id: string;
  number: number;
  text: string;
  subscale?: string;
  section?: string;
  reversed?: boolean;
  /** Optional per-item custom options (e.g. RBQ-2A sections or ITQ P vs C anchors) */
  options?: ScaleOption[];
  /** Conditional clinical check question shown when rating >= 2 (ITQ Shevlin et al. 2025) */
  clinicalCheckPrompt?: string;
  /** True for PHQ-9 Item 9 or MSI-BPD Item 2 */
  isSafetyCritical?: boolean;
  /** True if item is filler (e.g. 20 EQ-60 filler items) */
  isFiller?: boolean;
}

export type ResponseFormat =
  | 'likert'
  | 'yesno'
  | 'dual_matrix'
  | 'wfirs'
  | 'itq';

export interface InstrumentDefinition {
  id: InstrumentId;
  code: string;
  name: string;
  shortName: string;
  block: BlockId;
  blockOrder: number;
  estimatedMinutes: number;
  conditionalReason?: 'gqasc_female_phenotype' | 'itq_trauma';
  instructions: string;
  timeframeLabel?: string;
  responseFormat: ResponseFormat;
  defaultOptions: ScaleOption[];
  /** For LSAS-SR dual matrix */
  secondaryOptions?: ScaleOption[];
  /** Optional unscored functional impairment follow-up item (e.g. PHQ-9 Q10) */
  functionalFollowUp?: {
    id: string;
    prompt: string;
    options: ScaleOption[];
  };
  /** Optional block-level ITQ clinical impairment check prompts */
  itqBlockChecks?: {
    ptsdCheckPrompt: string;
    dsoCheckPrompt: string;
  };
  items: InstrumentItem[];
  sourceCitation: string;
}

/** Stored answer values per instrument */
export type StandardAnswerMap = Record<string, number>;
export type WfirsAnswerValue = number | 'na';
export type WfirsAnswerMap = Record<string, WfirsAnswerValue>;
export interface LsasAnswerValue {
  fear: number;
  avoidance: number;
}
export type LsasAnswerMap = Record<string, LsasAnswerValue>;
export interface ItqAnswerValue {
  score: number;
  clinicalCheck?: 'yes' | 'no';
}
export type ItqAnswerMap = Record<string, ItqAnswerValue>;

export interface AllAnswers {
  aq50: StandardAnswerMap;
  catq: StandardAnswerMap;
  rbq2a: StandardAnswerMap;
  gqasc: StandardAnswerMap;
  eq60: StandardAnswerMap;
  raadsr: StandardAnswerMap;
  asrs: StandardAnswerMap;
  wurs25: StandardAnswerMap;
  wfirss: WfirsAnswerMap;
  gad7: StandardAnswerMap;
  phq9: StandardAnswerMap;
  lsassr: LsasAnswerMap;
  ocir: StandardAnswerMap;
  itq: {
    hasTraumaExposure: boolean | null;
    traumaDescription?: string;
    items: ItqAnswerMap;
    ptsdImpairmentCheck?: 'yes' | 'no';
    dsoImpairmentCheck?: 'yes' | 'no';
  };
  msibpd: StandardAnswerMap;
  pid5: StandardAnswerMap;
}

export interface IntakeData {
  alias: string;
  age?: number;
  currentlyWorking: boolean;
  currentlyStudying: boolean;
  includeGqAsc: boolean;
  consentAccepted: boolean;
}

export interface BatteryConfig {
  enabledInstruments: InstrumentId[];
  officePinHash?: string;
  allowPatientSummaryWhenNoPin: boolean;
}

export interface AaaClinicianState {
  /** Symptom IDs A1..A5, B1..B5, C1..C5, D1..D3 -> boolean */
  symptoms: Record<string, boolean>;
  /** Prerequisites E1..E5 -> boolean */
  prerequisites: Record<string, boolean>;
  examples: Record<string, string>;
  informantConsulted: boolean;
  clinicianConclusion: 'no_cumple' | 'compatible_espectro' | 'indeterminado';
  notes: string;
}

export interface AcePlusSymptomRating {
  childhoodHome: boolean;
  childhoodSchool: boolean;
  adulthoodHome: boolean;
  adulthoodWork: boolean;
  notes?: string;
}

export interface AcePlusClinicianState {
  symptoms: Record<string, AcePlusSymptomRating>;
  childhoodCriteria: {
    c1MultipleSettings: boolean;
    c2BeforeAge12: boolean;
    c3Impairment: boolean;
    c4BetterExplainedByOther: boolean;
  };
  adulthoodCriteria: {
    a1ChildhoodCriterionMet: boolean;
    a2MultipleSettings: boolean;
    a3Duration6Months: boolean;
    a4Impairment: boolean;
    a5BetterExplainedByOther: boolean;
  };
  informantName: string;
  informantRelationship: string;
  comorbiditiesReviewed: string[];
  notes: string;
}

export interface EvaluationSession {
  schemaVersion: 1;
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  intake: IntakeData;
  config: BatteryConfig;
  answers: AllAnswers;
  skippedInstruments: InstrumentId[];
  clinician: {
    aaa: AaaClinicianState;
    acePlus: AcePlusClinicianState;
    generalNotes: string;
  };
}

export type SeverityBand =
  | 'bajo'
  | 'minimo'
  | 'leve'
  | 'moderado'
  | 'elevado'
  | 'alto'
  | 'critico';

export interface SubscaleResult {
  id: string;
  label: string;
  score: number;
  maxScore?: number;
  minScore?: number;
  cutoff?: number;
  cutoffLabel?: string;
  aboveCutoff?: boolean;
  detail?: string;
}

export interface ScaleScoreResult {
  id: ScoredScaleId;
  name: string;
  shortName: string;
  block: BlockId | 'clinician';
  completed: boolean;
  skippedReason?: string;
  answeredCount: number;
  totalCount: number;
  rawScore: number;
  minPossible: number;
  maxPossible: number;
  /** Normalized 0..100 for profile visualization (note: EQ-60 inverted for trait burden if needed, documented clearly) */
  normalizedPercent: number;
  cutoffLabel: string;
  exceedsCutoff: boolean;
  band: SeverityBand;
  bandLabel: string;
  summaryText: string;
  subscales: SubscaleResult[];
  flags: string[];
}

export interface SafetyAlert {
  id: string;
  level: 'critical' | 'warning';
  sourceScale: string;
  title: string;
  description: string;
  clinicianAction: string;
}

export interface DifferentialHypothesis {
  id: string;
  title: string;
  confidenceLabel: 'Alta convergencia' | 'Convergencia moderada' | 'Consideración diferencial';
  supportingEvidence: string[];
  clinicalInterpretation: string;
  suggestedInterviewFocus: string;
}

export interface BatteryEvaluationReport {
  scoredAt: string;
  scales: Record<ScoredScaleId, ScaleScoreResult>;
  orderedScales: ScaleScoreResult[];
  safetyAlerts: SafetyAlert[];
  differentialHypotheses: DifferentialHypothesis[];
  patientOrientativeSummary: {
    headline: string;
    keyThemes: string[];
    closingNote: string;
  };
  aaaSummary: {
    domainACount: number;
    domainBCount: number;
    domainCCount: number;
    domainDCount: number;
    totalSymptoms: number;
    prerequisitesMet: number;
    meetsStrictAaaCriteria: boolean;
  };
  acePlusSummary: {
    childInattentionCount: number;
    childHyperactivityCount: number;
    adultInattentionCount: number;
    adultHyperactivityCount: number;
    classification:
      | 'Sin clasificación completa'
      | 'Presentación Combinada (DSM-5 / CIE-11 6A05.2)'
      | 'Presentación Predominantemente Inatenta (DSM-5 / CIE-11 6A05.0)'
      | 'Presentación Predominantemente Hiperactiva-Impulsiva (DSM-5 / CIE-11 6A05.1)'
      | 'Criterios parciales / No concluyente';
  };
}
