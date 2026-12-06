import { X } from 'lucide-react';
import { INSTRUMENTS_BY_ID } from '../../core/instruments/registry';
import type {
  EvaluationSession,
  ScaleScoreResult,
  ScoredScaleId,
} from '../../core/types';

interface ScaleDetailDrawerProps {
  scale: ScaleScoreResult;
  session: EvaluationSession;
  onClose: () => void;
}

export function ScaleDetailDrawer({
  scale,
  session,
  onClose,
}: ScaleDetailDrawerProps) {
  const sourceInstrumentId = scale.id === 'aq10' ? 'aq50' : scale.id;
  const inst = INSTRUMENTS_BY_ID[sourceInstrumentId];

  const getAnswerDisplay = (itemId: string): string => {
    if (sourceInstrumentId === 'wfirss') {
      const v = session.answers.wfirss[itemId];
      if (v === undefined) return 'Sin respuesta';
      if (v === 'na') return 'No aplica (N/A)';
      return inst.defaultOptions.find((o) => o.value === v)?.label ?? String(v);
    }
    if (sourceInstrumentId === 'lsassr') {
      const v = session.answers.lsassr[itemId];
      if (!v) return 'Sin respuesta';
      return `Miedo: ${v.fear}/3 · Evitación: ${v.avoidance}/3`;
    }
    if (sourceInstrumentId === 'itq') {
      const v = session.answers.itq.items[itemId];
      if (!v) return 'Sin respuesta';
      const lbl = inst.defaultOptions.find((o) => o.value === v.score)?.label ?? String(v.score);
      if (v.clinicalCheck) {
        return `${lbl} (${v.score}) · Control clínico: ${v.clinicalCheck === 'yes' ? 'Sí' : 'No'}`;
      }
      return `${lbl} (${v.score})`;
    }
    const map = session.answers[sourceInstrumentId];
    const v = map[itemId];
    if (v === undefined) return 'Sin respuesta';
    const item = inst.items.find((i) => i.id === itemId);
    const opts = item?.options ?? inst.defaultOptions;
    const lbl = opts.find((o) => o.value === v)?.label;
    return lbl ? `${lbl} (${v})` : String(v);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${scale.shortName}`}
    >
      <div
        className="w-full max-w-2xl h-full overflow-y-auto p-6 space-y-5 shadow-xl"
        style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-main)' }}
      >
        <div className="flex items-start justify-between gap-3 border-b pb-4" style={{ borderColor: 'var(--border-color)' }}>
          <div>
            <h2 className="text-lg font-bold">{scale.name}</h2>
            <p className="text-sm mt-0.5" style={{ color: 'var(--text-muted)' }}>
              {scale.summaryText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle"
            className="p-2 rounded-lg border cursor-pointer"
            style={{ borderColor: 'var(--border-color)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {scale.subscales.length > 0 && (
          <div className="space-y-2">
            <h3 className="font-semibold text-sm">Subescalas y Dimensiones</h3>
            <div className="grid sm:grid-cols-2 gap-2">
              {scale.subscales.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-xl border p-3 text-xs space-y-1"
                  style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}
                >
                  <div className="font-semibold">{sub.label}</div>
                  <div className="text-sm font-bold">
                    {sub.score}
                    {sub.maxScore !== undefined ? ` / ${sub.maxScore}` : ''}
                    {sub.aboveCutoff ? ' · Sobre umbral' : ''}
                  </div>
                  {sub.detail && <div style={{ color: 'var(--text-muted)' }}>{sub.detail}</div>}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          <h3 className="font-semibold text-sm">
            Auditoría ítem por ítem ({inst.items.length} ítems)
          </h3>
          <div className="divide-y rounded-xl border" style={{ borderColor: 'var(--border-color)' }}>
            {inst.items.map((item) => (
              <div key={item.id} className="p-3 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-semibold mr-1.5">#{item.number}</span>
                  <span>{item.text}</span>
                  {item.reversed && (
                    <span className="ml-1.5 text-[10px] px-1.5 py-0.5 rounded bg-slate-200 text-slate-800">
                      Inv.
                    </span>
                  )}
                </div>
                <div
                  className="text-xs font-medium shrink-0 px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: 'var(--bg-muted)' }}
                >
                  {getAnswerDisplay(item.id)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export type { ScoredScaleId };
