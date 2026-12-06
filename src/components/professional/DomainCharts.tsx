import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';
import type { ScaleScoreResult } from '../../core/types';

interface DomainChartsProps {
  scales: ScaleScoreResult[];
}

export function DomainCharts({ scales }: DomainChartsProps) {
  const activeScales = scales.filter((s) => s.answeredCount > 0);

  if (activeScales.length === 0) {
    return (
      <div className="text-sm py-8 text-center" style={{ color: 'var(--text-muted)' }}>
        No hay cuestionarios respondidos para graficar todavía.
      </div>
    );
  }

  const data = activeScales.map((s) => ({
    name: s.shortName,
    percent: Math.round(s.normalizedPercent),
    exceeds: s.exceedsCutoff,
    band: s.bandLabel,
    raw: `${s.rawScore}/${s.maxPossible}`,
  }));

  return (
    <div
      className="rounded-2xl border p-4 sm:p-6 space-y-3"
      style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-base">
            Perfil Multidimensional Normalizado (0–100% de carga sintomática / rasgo)
          </h3>
          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
            En EQ-60 la barra muestra el índice invertido de baja empatía para alinear visualmente la dirección clínica. Color destacado = supera umbral orientativo.
          </p>
        </div>
      </div>

      <div className="w-full" style={{ height: Math.max(300, data.length * 34) }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 8, right: 24, left: 20, bottom: 8 }}
          >
            <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
            <YAxis
              type="category"
              dataKey="name"
              width={130}
              tick={{ fontSize: 11 }}
            />
            <ReferenceLine x={50} stroke="#94a3b8" strokeDasharray="3 3" />
            <Tooltip
              formatter={(value, _name, props) => {
                const payload = props?.payload as { raw?: string; band?: string } | undefined;
                return [`${String(value ?? '')}% (${payload?.raw ?? ''}) — ${payload?.band ?? ''}`, 'Indicador'];
              }}
            />
            <Bar dataKey="percent" radius={[0, 6, 6, 0]}>
              {data.map((entry, idx) => (
                <Cell
                  key={`cell-${idx}`}
                  fill={entry.exceeds ? '#C2410C' : '#2F6F6D'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
