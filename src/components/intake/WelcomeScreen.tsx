import { useRef, useState } from 'react';
import {
  ArrowRight,
  FileUp,
  Lock,
  Play,
  RotateCcw,
  Settings2,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  BATTERY_PRESETS,
  INSTRUMENTS,
} from '../../core/instruments/registry';
import { parseSessionFromJson } from '../../core/storage/jsonCodec';
import {
  countAnsweredInSession,
  hashPin,
  useSessionStore,
} from '../../core/storage/sessionStore';
import type { InstrumentId } from '../../core/types';

export function WelcomeScreen() {
  const {
    hasSavedSession,
    session,
    startIntake,
    resumeSavedSession,
    resetEvaluation,
    updateConfig,
    loadExternalProSession,
  } = useSessionStore();

  const [showOfficeConfig, setShowOfficeConfig] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinSavedNotice, setPinSavedNotice] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const answeredCount = countAnsweredInSession(session);

  const handleApplyPreset = (instruments: InstrumentId[]) => {
    updateConfig({ enabledInstruments: instruments });
  };

  const handleToggleInstrument = (id: InstrumentId) => {
    const exists = session.config.enabledInstruments.includes(id);
    const next = exists
      ? session.config.enabledInstruments.filter((x) => x !== id)
      : [...session.config.enabledInstruments, id];
    if (next.length > 0) {
      updateConfig({ enabledInstruments: next });
    }
  };

  const handleSavePin = async () => {
    if (!pinInput.trim()) {
      updateConfig({ officePinHash: undefined });
      setPinSavedNotice(true);
      setTimeout(() => setPinSavedNotice(false), 2500);
      return;
    }
    const hashed = await hashPin(pinInput);
    updateConfig({ officePinHash: hashed });
    setPinInput('');
    setPinSavedNotice(true);
    setTimeout(() => setPinSavedNotice(false), 2500);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseSessionFromJson(text);
    if (!parsed.ok) {
      setImportError(parsed.error);
      return;
    }
    loadExternalProSession(parsed.session);
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <section
        className="rounded-2xl border p-6 sm:p-8 shadow-sm space-y-5"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="inline-flex items-center gap-2 text-xs font-medium px-3 py-1 rounded-full"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Batería Integral Orientativa · Gratuita y Local
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          Evaluación Orientativa de Espectro Autista y Comorbilidades
        </h1>

        <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
          Esta suite reúne <strong>16 cuestionarios psicométricos</strong> (con derivación automática del AQ-10) organizados en 4 bloques continuos para explorar rasgos del espectro autista, camuflaje social, TDAH, ansiedad, estado de ánimo, sintomatología obsesiva, trauma y rasgos de personalidad.
        </p>

        <div
          className="rounded-xl border p-4 text-sm space-y-1.5"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="font-semibold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
            Alcance orientativo y privacidad
          </div>
          <p style={{ color: 'var(--text-muted)' }}>
            Esta aplicación <strong>no emite diagnósticos médicos ni psicológicos</strong>. Sus respuestas se guardan únicamente en este dispositivo (sin envío a servidores) y al finalizar podrá descargar un archivo para entregarlo a un/a <strong>psicólogo/a matriculado/a</strong>, quien realizará la devolución orientativa en persona.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          {hasSavedSession ? (
            <>
              <button
                type="button"
                onClick={resumeSavedSession}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-white font-medium shadow-sm cursor-pointer hover:opacity-95"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Play className="w-4 h-4" />
                {session.completedAt
                  ? 'Ver cierre de evaluación guardada'
                  : `Retomar evaluación (${answeredCount} respuestas)`}
              </button>
              <button
                type="button"
                onClick={async () => {
                  await resetEvaluation();
                  startIntake();
                }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl border font-medium cursor-pointer hover:opacity-85"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <RotateCcw className="w-4 h-4" />
                Comenzar una nueva
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startIntake}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-white font-semibold shadow-sm cursor-pointer hover:opacity-95"
              style={{ backgroundColor: 'var(--accent)' }}
            >
              Comenzar evaluación
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Profesional: Importar JSON */}
      <section
        className="rounded-2xl border p-5 sm:p-6 space-y-3"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-base">
              Acceso para Profesionales (Psicólogo/a Matriculado/a)
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Importe el archivo <code>.autisimo.json</code> entregado por el/la consultante para visualizar el panel clínico completo, síntesis diferencial, guías AAA / ACE+ v.2 y generar el PDF A4.
            </p>
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.autisimo.json,application/json"
              onChange={handleFileChange}
              className="hidden"
              data-testid="pro-json-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-sm cursor-pointer hover:opacity-85"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <FileUp className="w-4 h-4" />
              Importar .autisimo.json
            </button>
          </div>
        </div>
        {importError && (
          <div className="rounded-lg border border-red-300 bg-red-50 text-red-900 p-3 text-sm">
            {importError}
          </div>
        )}
      </section>

      {/* Configuración de Consultorio */}
      <section
        className="rounded-2xl border overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--border-color)',
        }}
      >
        <button
          type="button"
          onClick={() => setShowOfficeConfig((v) => !v)}
          className="w-full px-5 py-4 flex items-center justify-between text-left font-medium text-sm cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Settings2 className="w-4 h-4" />
            Configuración de Consultorio (Opcional: presets y PIN profesional)
          </span>
          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
            {showOfficeConfig ? 'Ocultar' : 'Desplegar'}
          </span>
        </button>

        {showOfficeConfig && (
          <div
            className="px-5 pb-5 pt-2 border-t space-y-5 text-sm"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <div className="space-y-2">
              <div className="font-semibold">1. Seleccionar preset o escalas activas</div>
              <div className="grid sm:grid-cols-3 gap-2">
                {BATTERY_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset.instruments)}
                    className="text-left p-3 rounded-xl border cursor-pointer hover:opacity-90"
                    style={{
                      borderColor: 'var(--border-color)',
                      backgroundColor: 'var(--bg-muted)',
                    }}
                  >
                    <div className="font-medium text-xs">{preset.name}</div>
                    <div className="text-xs mt-1" style={{ color: 'var(--text-muted)' }}>
                      {preset.description}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {INSTRUMENTS.map((inst) => {
                  const checked = session.config.enabledInstruments.includes(inst.id);
                  return (
                    <label
                      key={inst.id}
                      className="flex items-center gap-2 text-xs p-2 rounded-lg border cursor-pointer"
                      style={{ borderColor: 'var(--border-color)' }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleInstrument(inst.id)}
                      />
                      <span>{inst.code}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t" style={{ borderColor: 'var(--border-color)' }}>
              <div className="font-semibold flex items-center gap-2">
                <Lock className="w-4 h-4" />
                2. PIN de Consultorio (Opcional)
              </div>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                Si define un PIN, al finalizar la evaluación se ocultarán los puntajes y el resumen orientativo en pantalla para que solo el/la profesional pueda desbloquearlos en consultorio. Dejar vacío desactiva el bloqueo.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Ej. 1234"
                  className="px-3 py-2 rounded-lg border text-sm w-40"
                  style={{
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-page)',
                  }}
                />
                <button
                  type="button"
                  onClick={handleSavePin}
                  className="px-4 py-2 rounded-lg text-white text-xs font-medium cursor-pointer"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  {session.config.officePinHash && !pinInput
                    ? 'Quitar PIN actual'
                    : 'Guardar PIN'}
                </button>
                {session.config.officePinHash && (
                  <span className="text-xs text-emerald-700 font-medium">
                    PIN activo configurado
                  </span>
                )}
                {pinSavedNotice && (
                  <span className="text-xs font-medium" style={{ color: 'var(--accent)' }}>
                    Configuración guardada
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
