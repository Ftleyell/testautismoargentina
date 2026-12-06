import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Lock,
  Stethoscope,
  ChevronDown,
  ChevronUp,
  RotateCcw,
} from 'lucide-react';
import { scoreFullBattery } from '../../core/scoring';
import {
  buildExportFilename,
  serializeSessionToJson,
} from '../../core/storage/jsonCodec';
import { hashPin, useSessionStore } from '../../core/storage/sessionStore';
import { CrisisBanner } from '../runner/CrisisBanner';

export function CompletionScreen() {
  const {
    session,
    setView,
    setProUnlocked,
    clearExternalProSession,
    resetEvaluation,
  } = useSessionStore();

  const report = useMemo(() => scoreFullBattery(session), [session]);
  const hasPin = Boolean(session.config.officePinHash);
  const hasCriticalAlert = report.safetyAlerts.some((a) => a.level === 'critical');

  const [showSummary, setShowSummary] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [showProConfirm, setShowProConfirm] = useState(false);

  const handleDownloadJson = () => {
    const content = serializeSessionToJson(session);
    const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildExportFilename(session.intake.alias || 'evaluacion');
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUnlockWithPin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(false);
    const hashed = await hashPin(pinInput);
    if (hashed === session.config.officePinHash) {
      clearExternalProSession();
      setProUnlocked(true);
      setView('professional');
    } else {
      setPinError(true);
    }
  };

  const handleOpenProWithoutPin = () => {
    clearExternalProSession();
    setProUnlocked(true);
    setView('professional');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {hasCriticalAlert && <CrisisBanner />}

      <section
        className="rounded-2xl border p-6 sm:p-8 space-y-5 shadow-sm"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h1 className="text-2xl font-bold">Evaluación finalizada</h1>
            <p className="text-sm sm:text-base" style={{ color: 'var(--text-muted)' }}>
              Sus respuestas fueron guardadas localmente en este dispositivo. Descargue el archivo de resultados y entrégueselo a su psicólogo/a matriculado/a para realizar la interpretación clínica y la devolución orientativa en persona.
            </p>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={handleDownloadJson}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-white font-semibold shadow-sm cursor-pointer hover:opacity-95"
            style={{ backgroundColor: 'var(--accent)' }}
            data-testid="download-session-json"
          >
            <Download className="w-4 h-4" />
            Descargar archivo de resultados (.autisimo.json)
          </button>
        </div>

        {!hasPin && session.config.allowPatientSummaryWhenNoPin && (
          <div
            className="rounded-xl border overflow-hidden"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <button
              type="button"
              onClick={() => setShowSummary((v) => !v)}
              className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-medium cursor-pointer"
              style={{ backgroundColor: 'var(--bg-muted)' }}
            >
              <span>Ver breve orientación general (no diagnóstica)</span>
              {showSummary ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {showSummary && (
              <div className="p-4 space-y-3 text-sm">
                <p className="font-semibold">
                  {report.patientOrientativeSummary.headline}
                </p>
                <ul className="list-disc pl-5 space-y-1.5" style={{ color: 'var(--text-muted)' }}>
                  {report.patientOrientativeSummary.keyThemes.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
                <p
                  className="text-xs pt-2 border-t"
                  style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
                >
                  {report.patientOrientativeSummary.closingNote}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Acceso al Modo Profesional */}
      <section
        className="rounded-2xl border p-6 space-y-4"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex items-center gap-2 font-semibold text-base">
          <Stethoscope className="w-5 h-5" style={{ color: 'var(--accent)' }} />
          Modo Profesional (Psicólogo/a Matriculado/a)
        </div>

        {hasPin ? (
          <form onSubmit={handleUnlockWithPin} className="space-y-3">
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Esta sesión tiene bloqueo de consultorio activado. Ingrese el PIN configurado para acceder a los puntajes crudos, cortes clínicos, síntesis diferencial y generación del PDF A4.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="PIN de consultorio"
                aria-label="PIN de consultorio"
                className="px-3.5 py-2.5 rounded-xl border text-sm w-48"
                style={{
                  borderColor: 'var(--border-color)',
                  backgroundColor: 'var(--bg-page)',
                }}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-medium cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                <Lock className="w-4 h-4" />
                Desbloquear
              </button>
            </div>
            {pinError && (
              <p className="text-sm text-red-600 font-medium" role="alert">
                PIN incorrecto. Intente nuevamente.
              </p>
            )}
          </form>
        ) : showProConfirm ? (
          <div
            className="rounded-xl border p-4 space-y-3 text-sm"
            style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
          >
            <p>
              El panel profesional contiene puntajes crudos, umbrales psicométricos e hipótesis diferenciales técnicas diseñadas para su lectura por un/a profesional de la salud mental. ¿Desea abrirlo ahora?
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleOpenProWithoutPin}
                className="px-4 py-2 rounded-lg text-white text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)' }}
              >
                Sí, abrir Modo Profesional
              </button>
              <button
                type="button"
                onClick={() => setShowProConfirm(false)}
                className="px-4 py-2 rounded-lg border text-xs cursor-pointer"
                style={{ borderColor: 'var(--border-color)' }}
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Para ver puntajes detallados, gráficos clínicos, entrevistas AAA/ACE+ y descargar el PDF A4.
            </p>
            <button
              type="button"
              onClick={() => setShowProConfirm(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <Stethoscope className="w-4 h-4" />
              Abrir Modo Profesional
            </button>
          </div>
        )}
      </section>

      <div className="text-center">
        <button
          type="button"
          onClick={() => {
            void resetEvaluation();
          }}
          className="inline-flex items-center gap-1.5 text-xs hover:underline cursor-pointer"
          style={{ color: 'var(--text-muted)' }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Borrar sesión actual de este navegador e iniciar una nueva
        </button>
      </div>
    </div>
  );
}
