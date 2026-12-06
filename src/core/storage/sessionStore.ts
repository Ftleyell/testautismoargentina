import { create } from 'zustand';
import { get as idbGet, set as idbSet, del as idbDel } from 'idb-keyval';
import { ALL_INSTRUMENT_IDS } from '../instruments/registry';
import type {
  AaaClinicianState,
  AcePlusClinicianState,
  AllAnswers,
  BatteryConfig,
  EvaluationSession,
  InstrumentId,
  IntakeData,
  ItqAnswerValue,
  LsasAnswerValue,
  WfirsAnswerValue,
} from '../types';

const STORAGE_KEY = 'autisimo_suite_session_v1';
const PREFS_KEY = 'autisimo_suite_prefs_v1';

export type AppView =
  | 'welcome'
  | 'intake'
  | 'runner'
  | 'completion'
  | 'professional';

export interface SensoryPreferences {
  darkMode: boolean;
  largeText: boolean;
  reducedMotion: boolean;
}

export interface RunnerPosition {
  instrumentIndex: number;
  itemIndex: number;
  showingBreakAfterBlock: string | null;
}

export async function hashPin(pin: string): Promise<string> {
  const normalized = pin.trim();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`autisimo-ar:${normalized}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for non-WebCrypto environments (e.g. legacy jsdom)
  let h = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv1a_${(h >>> 0).toString(16)}`;
}

export function createInitialSession(): EvaluationSession {
  const now = new Date().toISOString();
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `ses_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  return {
    schemaVersion: 1,
    sessionId: id,
    createdAt: now,
    updatedAt: now,
    intake: {
      alias: '',
      currentlyWorking: true,
      currentlyStudying: false,
      includeGqAsc: false,
      consentAccepted: false,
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
  };
}

async function persistSession(session: EvaluationSession): Promise<void> {
  const serialized = JSON.stringify(session);
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // ignore quota errors
  }
  try {
    if (typeof indexedDB !== 'undefined') {
      await idbSet(STORAGE_KEY, session);
    }
  } catch {
    // ignore idb errors in restricted contexts
  }
}

async function loadPersistedSession(): Promise<EvaluationSession | null> {
  try {
    if (typeof indexedDB !== 'undefined') {
      const fromIdb = await idbGet<EvaluationSession>(STORAGE_KEY);
      if (fromIdb && fromIdb.schemaVersion === 1) return fromIdb;
    }
  } catch {
    // fallback to localStorage
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as EvaluationSession;
    return parsed?.schemaVersion === 1 ? parsed : null;
  } catch {
    return null;
  }
}

async function clearPersistedSession(): Promise<void> {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  try {
    if (typeof indexedDB !== 'undefined') {
      await idbDel(STORAGE_KEY);
    }
  } catch {
    // ignore
  }
}

function loadPrefs(): SensoryPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) return JSON.parse(raw) as SensoryPreferences;
  } catch {
    // ignore
  }
  return { darkMode: false, largeText: false, reducedMotion: false };
}

interface SessionState {
  hydrated: boolean;
  hasSavedSession: boolean;
  view: AppView;
  preferences: SensoryPreferences;
  session: EvaluationSession;
  externalProSession: EvaluationSession | null;
  proUnlocked: boolean;
  runnerPos: RunnerPosition;

  hydrate: () => Promise<void>;
  setView: (view: AppView) => void;
  togglePreference: (key: keyof SensoryPreferences) => void;
  updateConfig: (partial: Partial<BatteryConfig>) => void;
  updateIntake: (partial: Partial<IntakeData>) => void;
  startIntake: () => void;
  beginRunner: () => void;
  resumeSavedSession: () => void;
  setRunnerPos: (pos: Partial<RunnerPosition>) => void;

  setStandardAnswer: (
    instrumentId: Exclude<InstrumentId, 'wfirss' | 'lsassr' | 'itq'>,
    itemId: string,
    value: number
  ) => void;
  setWfirsAnswer: (itemId: string, value: WfirsAnswerValue) => void;
  setLsasAnswer: (itemId: string, value: LsasAnswerValue) => void;
  setItqExposure: (hasExposure: boolean, description?: string) => void;
  setItqItemAnswer: (itemId: string, value: ItqAnswerValue) => void;
  setItqImpairmentCheck: (which: 'ptsd' | 'dso', value: 'yes' | 'no') => void;

  markInstrumentSkipped: (id: InstrumentId) => void;
  completeEvaluation: () => void;

  loadExternalProSession: (session: EvaluationSession) => void;
  clearExternalProSession: () => void;
  setProUnlocked: (unlocked: boolean) => void;

  updateClinicianAaa: (updater: (prev: AaaClinicianState) => AaaClinicianState) => void;
  updateClinicianAcePlus: (
    updater: (prev: AcePlusClinicianState) => AcePlusClinicianState
  ) => void;
  updateClinicianGeneralNotes: (notes: string) => void;

  resetEvaluation: () => Promise<void>;
}

export function getActiveInstrumentsForSession(session: EvaluationSession): InstrumentId[] {
  return session.config.enabledInstruments.filter((id) => {
    if (id === 'gqasc' && !session.intake.includeGqAsc) return false;
    return true;
  });
}

export function countAnsweredInSession(session: EvaluationSession): number {
  const a = session.answers;
  return (
    Object.keys(a.aq50).length +
    Object.keys(a.catq).length +
    Object.keys(a.rbq2a).length +
    Object.keys(a.gqasc).length +
    Object.keys(a.eq60).length +
    Object.keys(a.raadsr).length +
    Object.keys(a.asrs).length +
    Object.keys(a.wurs25).length +
    Object.keys(a.wfirss).length +
    Object.keys(a.gad7).length +
    Object.keys(a.phq9).length +
    Object.keys(a.lsassr).length +
    Object.keys(a.ocir).length +
    Object.keys(a.itq.items).length +
    Object.keys(a.msibpd).length +
    Object.keys(a.pid5).length
  );
}

export const useSessionStore = create<SessionState>((set, get) => ({
  hydrated: false,
  hasSavedSession: false,
  view: 'welcome',
  preferences: loadPrefs(),
  session: createInitialSession(),
  externalProSession: null,
  proUnlocked: false,
  runnerPos: {
    instrumentIndex: 0,
    itemIndex: 0,
    showingBreakAfterBlock: null,
  },

  hydrate: async () => {
    const saved = await loadPersistedSession();
    if (saved) {
      const answered = countAnsweredInSession(saved);
      set({
        hydrated: true,
        hasSavedSession: answered > 0 || Boolean(saved.completedAt) || saved.intake.consentAccepted,
        session: saved,
      });
    } else {
      set({ hydrated: true, hasSavedSession: false });
    }
  },

  setView: (view) => set({ view }),

  togglePreference: (key) => {
    const next = { ...get().preferences, [key]: !get().preferences[key] };
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    set({ preferences: next });
  },

  updateConfig: (partial) => {
    const next: EvaluationSession = {
      ...get().session,
      updatedAt: new Date().toISOString(),
      config: { ...get().session.config, ...partial },
    };
    void persistSession(next);
    set({ session: next });
  },

  updateIntake: (partial) => {
    const next: EvaluationSession = {
      ...get().session,
      updatedAt: new Date().toISOString(),
      intake: { ...get().session.intake, ...partial },
    };
    void persistSession(next);
    set({ session: next });
  },

  startIntake: () => set({ view: 'intake' }),

  beginRunner: () => {
    const cur = get().session;
    const nextSkipped = cur.intake.includeGqAsc
      ? cur.skippedInstruments.filter((id) => id !== 'gqasc')
      : Array.from(new Set([...cur.skippedInstruments, 'gqasc' as InstrumentId]));
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      skippedInstruments: nextSkipped,
    };
    void persistSession(next);
    set({
      session: next,
      hasSavedSession: true,
      view: 'runner',
      runnerPos: { instrumentIndex: 0, itemIndex: 0, showingBreakAfterBlock: null },
    });
  },

  resumeSavedSession: () => {
    const s = get().session;
    if (s.completedAt) {
      set({ view: 'completion' });
      return;
    }
    if (!s.intake.consentAccepted) {
      set({ view: 'intake' });
      return;
    }
    set({ view: 'runner' });
  },

  setRunnerPos: (pos) =>
    set((state) => ({
      runnerPos: { ...state.runnerPos, ...pos },
    })),

  setStandardAnswer: (instrumentId, itemId, value) => {
    const cur = get().session;
    const prevMap = cur.answers[instrumentId] as AllAnswers['aq50'];
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      answers: {
        ...cur.answers,
        [instrumentId]: { ...prevMap, [itemId]: value },
      },
    };
    void persistSession(next);
    set({ session: next, hasSavedSession: true });
  },

  setWfirsAnswer: (itemId, value) => {
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      answers: {
        ...cur.answers,
        wfirss: { ...cur.answers.wfirss, [itemId]: value },
      },
    };
    void persistSession(next);
    set({ session: next, hasSavedSession: true });
  },

  setLsasAnswer: (itemId, value) => {
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      answers: {
        ...cur.answers,
        lsassr: { ...cur.answers.lsassr, [itemId]: value },
      },
    };
    void persistSession(next);
    set({ session: next, hasSavedSession: true });
  },

  setItqExposure: (hasExposure, description) => {
    const cur = get().session;
    const skipped = hasExposure
      ? cur.skippedInstruments.filter((id) => id !== 'itq')
      : Array.from(new Set([...cur.skippedInstruments, 'itq' as InstrumentId]));
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      skippedInstruments: skipped,
      answers: {
        ...cur.answers,
        itq: {
          ...cur.answers.itq,
          hasTraumaExposure: hasExposure,
          traumaDescription: description ?? cur.answers.itq.traumaDescription,
        },
      },
    };
    void persistSession(next);
    set({ session: next, hasSavedSession: true });
  },

  setItqItemAnswer: (itemId, value) => {
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      answers: {
        ...cur.answers,
        itq: {
          ...cur.answers.itq,
          items: { ...cur.answers.itq.items, [itemId]: value },
        },
      },
    };
    void persistSession(next);
    set({ session: next, hasSavedSession: true });
  },

  setItqImpairmentCheck: (which, value) => {
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      answers: {
        ...cur.answers,
        itq: {
          ...cur.answers.itq,
          ...(which === 'ptsd'
            ? { ptsdImpairmentCheck: value }
            : { dsoImpairmentCheck: value }),
        },
      },
    };
    void persistSession(next);
    set({ session: next });
  },

  markInstrumentSkipped: (id) => {
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      skippedInstruments: Array.from(new Set([...cur.skippedInstruments, id])),
    };
    void persistSession(next);
    set({ session: next });
  },

  completeEvaluation: () => {
    const cur = get().session;
    const now = new Date().toISOString();
    const next: EvaluationSession = {
      ...cur,
      updatedAt: now,
      completedAt: cur.completedAt ?? now,
    };
    void persistSession(next);
    set({ session: next, view: 'completion' });
  },

  loadExternalProSession: (externalSession) =>
    set({
      externalProSession: externalSession,
      proUnlocked: true,
      view: 'professional',
    }),

  clearExternalProSession: () => set({ externalProSession: null }),

  setProUnlocked: (unlocked) => set({ proUnlocked: unlocked }),

  updateClinicianAaa: (updater) => {
    const ext = get().externalProSession;
    if (ext) {
      set({
        externalProSession: {
          ...ext,
          updatedAt: new Date().toISOString(),
          clinician: { ...ext.clinician, aaa: updater(ext.clinician.aaa) },
        },
      });
      return;
    }
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      clinician: { ...cur.clinician, aaa: updater(cur.clinician.aaa) },
    };
    void persistSession(next);
    set({ session: next });
  },

  updateClinicianAcePlus: (updater) => {
    const ext = get().externalProSession;
    if (ext) {
      set({
        externalProSession: {
          ...ext,
          updatedAt: new Date().toISOString(),
          clinician: { ...ext.clinician, acePlus: updater(ext.clinician.acePlus) },
        },
      });
      return;
    }
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      clinician: { ...cur.clinician, acePlus: updater(cur.clinician.acePlus) },
    };
    void persistSession(next);
    set({ session: next });
  },

  updateClinicianGeneralNotes: (notes) => {
    const ext = get().externalProSession;
    if (ext) {
      set({
        externalProSession: {
          ...ext,
          updatedAt: new Date().toISOString(),
          clinician: { ...ext.clinician, generalNotes: notes },
        },
      });
      return;
    }
    const cur = get().session;
    const next: EvaluationSession = {
      ...cur,
      updatedAt: new Date().toISOString(),
      clinician: { ...cur.clinician, generalNotes: notes },
    };
    void persistSession(next);
    set({ session: next });
  },

  resetEvaluation: async () => {
    await clearPersistedSession();
    set({
      hasSavedSession: false,
      view: 'welcome',
      session: createInitialSession(),
      externalProSession: null,
      proUnlocked: false,
      runnerPos: { instrumentIndex: 0, itemIndex: 0, showingBreakAfterBlock: null },
    });
  },
}));
