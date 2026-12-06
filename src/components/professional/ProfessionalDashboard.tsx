import { useMemo, useRef, useState } from 'react';
import {
  Download,
  FileText,
  FileUp,
  ArrowLeft,
  Loader2,
} from 'lucide-react';
import { scoreFullBattery } from '../../core/scoring';
import {
  buildExportFilename,
  parseSessionFromJson,
  serializeSessionToJson,
} from '../../core/storage/jsonCodec';
import { useSessionStore } from '../../core/storage/sessionStore';
import type { ScoredScaleId } from '../../core/types';
import { AaaChecklist } from './AaaChecklist';
import { AcePlusChecklist } from './AcePlusChecklist';
import { DifferentialPanel } from './DifferentialPanel';
import { DomainCharts } from './DomainCharts';
import { SafetyAlertsBanner } from './SafetyAlertsBanner';
import { ScaleDetailDrawer } from './ScaleDetailDrawer';
import { ScoresOverviewTable } from './ScoresOverviewTable';

type ProTab = 'resumen' | 'diferencial' | 'escalas' | 'aaa' | 'ace';

export function ProfessionalDashboard() {
  const {
    session,
    externalProSession,
    loadExternalProSession,
    updateClinicianAaa,
    updateClinicianAcePlus,
    updateClinicianGeneralNotes,
    setView,
  } = useSessionStore();

  const activeSession = externalProSession ?? session;
  const report = useMemo(() => scoreFullBattery(activeSession), [activeSession]);

  const [tab, setTab] = useState<ProTab>('resumen');
  const [inspectScaleId, setInspectScaleId] = useState<ScoredScaleId | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [includeRawAppendixInPdf, setIncludeRawAppendixInPdf] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleSaveUpdatedJson = () => {
    const json = serializeSessionToJson(activeSession);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = buildExportFilename(
      `${activeSession.intake.alias || 'caso'}_clinico`
    );
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const f = e.target.files?.[0];
    if (!f) return;
    const text = await f.text();
    const res = parseSessionFromJson(text);
    if (!res.ok) {
      setImportError(res.error);
      return;
    }
    loadExternalProSession(res.session);
  };

  const handleExportPdf = async () => {
    setPdfLoading(true);
    try {
      const { exportClinicalReportPdf } = await import(
        '../pdf/exportClinicalPdf'
      );
      await exportClinicalReportPdf(
        activeSession,
        report,
        includeRawAppendixInPdf
      );
    } finally {
      setPdfLoading(false);
    }
  };

  const completedCount = report.orderedScales.filter(
    (s) => s.id !== 'aq10' && s.completed
  ).length;
  const inspectedScale = inspectScaleId ? report.scales[inspectScaleId] : null;

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div
        className="rounded-2xl border p-5 space-y-4 shadow-sm"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
              Panel Clínico Profesional (Uso Exclusivo Psicólogo/a Matriculado/a)
            </div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Caso: {activeSession.intake.alias || 'Sin alias'}
              {activeSession.intake.age ? ` (${activeSession.intake.age} años)` : ''}
            </h1>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {completedCount} escalas completas · Fecha:{' '}
              {new Date(activeSession.updatedAt).toLocaleDateString('es-AR')} ·{' '}
              {externalProSession ? 'Archivo importado' : 'Sesión local actual'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setView('welcome')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Inicio
            </button>

            <input
              ref={fileRef}
              type="file"
              accept=".json,.autisimo.json,application/json"
              onChange={handleImportFile}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <FileUp className="w-3.5 h-3.5" />
              Cargar otro JSON
            </button>

            <button
              type="button"
              onClick={handleSaveUpdatedJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium cursor-pointer"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <Download className="w-3.5 h-3.5" />
              Guardar Caso JSON
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={pdfLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
              style={{ backgroundColor: 'var(--accent)' }}
              data-testid="export-clinical-pdf"
            >
              {pdfLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
              {pdfLoading ? 'Generando PDF...' : 'Descargar Informe Clínico A4 (.pdf)'}
            </button>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs cursor-pointer" style={{ color: 'var(--text-muted)' }}>
          <input
            type="checkbox"
            checked={includeRawAppendixInPdf}
            onChange={(e) => setIncludeRawAppendixInPdf(e.target.checked)}
          />
          Incluir anexo ítem por ítem completo en el PDF A4
        </label>

        {importError && (
          <div className="rounded-xl border border-red-300 bg-red-50 text-red-900 p-3 text-sm">
            {importError}
          </div>
        )}
      </div>

      {/* Priority Safety Alerts */}
      <SafetyAlertsBanner alerts={report.safetyAlerts} />

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Secciones del panel profesional">
        {(
          [
            { id: 'resumen', label: 'Resumen y Gráficos' },
            { id: 'diferencial', label: `Síntesis Diferencial (${report.differentialHypotheses.length})` },
            { id: 'escalas', label: 'Detalle por Escala (17)' },
            { id: 'aaa', label: 'Guía AAA (TEA)' },
            { id: 'ace', label: 'Entrevista ACE+ v.2 (TDAH)' },
          ] as const
        ).map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className="px-4 py-2 rounded-xl border text-xs sm:text-sm font-medium cursor-pointer"
              style={{
                borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                backgroundColor: active ? 'var(--accent)' : 'var(--bg-card)',
                color: active ? '#FFFFFF' : 'var(--text-main)',
              }}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'resumen' && (
        <div className="space-y-6">
          <DomainCharts scales={report.orderedScales} />

          <div
            className="rounded-2xl border p-5 space-y-2"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
          >
            <label className="block font-semibold text-sm">
              Notas Clínicas Generales del Profesional (se incluyen en el PDF A4)
            </label>
            <textarea
              rows={4}
              value={activeSession.clinician.generalNotes}
              onChange={(e) => updateClinicianGeneralNotes(e.target.value)}
              placeholder="Impresión clínica inicial, observaciones conductuales en entrevista, plan de devolución y recomendaciones..."
              className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
            />
          </div>

          <ScoresOverviewTable
            scales={report.orderedScales}
            onInspectScale={setInspectScaleId}
          />
        </div>
      )}

      {tab === 'diferencial' && (
        <DifferentialPanel hypotheses={report.differentialHypotheses} />
      )}

      {tab === 'escalas' && (
        <ScoresOverviewTable
          scales={report.orderedScales}
          onInspectScale={setInspectScaleId}
        />
      )}

      {tab === 'aaa' && (
        <AaaChecklist
          aaa={activeSession.clinician.aaa}
          report={report}
          onChange={updateClinicianAaa}
        />
      )}

      {tab === 'ace' && (
        <AcePlusChecklist
          acePlus={activeSession.clinician.acePlus}
          report={report}
          onChange={updateClinicianAcePlus}
        />
      )}

      {inspectedScale && (
        <ScaleDetailDrawer
          scale={inspectedScale}
          session={activeSession}
          onClose={() => setInspectScaleId(null)}
        />
      )}
    </div>
  );
}
