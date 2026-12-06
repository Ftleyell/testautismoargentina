import { GitCompare } from 'lucide-react';
import type { DifferentialHypothesis } from '../../core/types';

interface DifferentialPanelProps {
  hypotheses: DifferentialHypothesis[];
}

export function DifferentialPanel({ hypotheses }: DifferentialPanelProps) {
  return (
    <div className="space-y-4">
      <div
        className="rounded-xl border p-4 text-xs sm:text-sm"
        style={{ backgroundColor: 'var(--bg-muted)', borderColor: 'var(--border-color)' }}
      >
        <strong>Motor determinístico de síntesis clínica:</strong> las siguientes hipótesis surgen exclusivamente de reglas reproducibles aplicadas sobre los puntajes y subescalas observados. No constituyen diagnóstico y orientan el foco de la entrevista presencial.
      </div>

      {hypotheses.length === 0 ? (
        <div
          className="rounded-2xl border p-6 text-sm text-center"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
        >
          No se activaron patrones convergentes o diferenciales por encima de los umbrales combinados. Revise la tabla individual de puntajes y subescalas.
        </div>
      ) : (
        <div className="space-y-3">
          {hypotheses.map((h) => (
            <article
              key={h.id}
              className="rounded-2xl border p-5 space-y-3"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold text-base flex items-center gap-2">
                  <GitCompare className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  {h.title}
                </h3>
                <span
                  className="text-xs font-semibold px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
                >
                  {h.confidenceLabel}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {h.supportingEvidence.map((ev, i) => (
                  <span
                    key={i}
                    className="text-xs px-2.5 py-1 rounded-md border"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}
                  >
                    {ev}
                  </span>
                ))}
              </div>

              <p className="text-sm">{h.clinicalInterpretation}</p>

              <div
                className="text-xs sm:text-sm rounded-xl p-3 border"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
              >
                <strong>Foco sugerido para entrevista clínica:</strong> {h.suggestedInterviewFocus}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
