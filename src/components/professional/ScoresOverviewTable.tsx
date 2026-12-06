import { Eye } from 'lucide-react';
import type { ScaleScoreResult, ScoredScaleId } from '../../core/types';

interface ScoresOverviewTableProps {
  scales: ScaleScoreResult[];
  onInspectScale: (id: ScoredScaleId) => void;
}

export function ScoresOverviewTable({
  scales,
  onInspectScale,
}: ScoresOverviewTableProps) {
  return (
    <div
      className="rounded-2xl border overflow-x-auto"
      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
    >
      <table className="w-full text-left text-xs sm:text-sm border-collapse">
        <thead>
          <tr style={{ backgroundColor: 'var(--bg-muted)' }}>
            <th className="p-3 font-semibold border-b" style={{ borderColor: 'var(--border-color)' }}>Escala</th>
            <th className="p-3 font-semibold border-b" style={{ borderColor: 'var(--border-color)' }}>Estado</th>
            <th className="p-3 font-semibold border-b" style={{ borderColor: 'var(--border-color)' }}>Puntaje</th>
            <th className="p-3 font-semibold border-b" style={{ borderColor: 'var(--border-color)' }}>Umbral / Corte</th>
            <th className="p-3 font-semibold border-b" style={{ borderColor: 'var(--border-color)' }}>Interpretación</th>
            <th className="p-3 font-semibold border-b text-right" style={{ borderColor: 'var(--border-color)' }}>Auditoría</th>
          </tr>
        </thead>
        <tbody>
          {scales.map((s) => {
            const statusText = s.skippedReason
              ? 'Omitido'
              : s.completed
                ? 'Completo'
                : `${s.answeredCount}/${s.totalCount}`;
            return (
              <tr
                key={s.id}
                className="border-b last:border-b-0"
                style={{ borderColor: 'var(--border-color)' }}
              >
                <td className="p-3 font-medium">
                  <div>{s.shortName}</div>
                  {s.flags.length > 0 && (
                    <div className="text-xs text-amber-700 font-normal mt-0.5">
                      {s.flags[0]}
                    </div>
                  )}
                </td>
                <td className="p-3 whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                  {statusText}
                </td>
                <td className="p-3 whitespace-nowrap font-semibold">
                  {s.answeredCount > 0 ? `${s.rawScore} / ${s.maxPossible}` : '—'}
                </td>
                <td className="p-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                  {s.cutoffLabel}
                </td>
                <td className="p-3">
                  {s.skippedReason ? (
                    <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {s.skippedReason}
                    </span>
                  ) : (
                    <span
                      className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
                        s.band === 'critico'
                          ? 'bg-red-100 text-red-900'
                          : s.exceedsCutoff
                            ? 'bg-orange-100 text-orange-900'
                            : 'bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      {s.bandLabel}
                    </span>
                  )}
                </td>
                <td className="p-3 text-right">
                  <button
                    type="button"
                    onClick={() => onInspectScale(s.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium cursor-pointer"
                    style={{ borderColor: 'var(--border-color)' }}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Ver ítems
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
