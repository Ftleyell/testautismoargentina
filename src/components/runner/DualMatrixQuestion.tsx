import type { LsasAnswerValue, ScaleOption } from '../../core/types';

interface DualMatrixQuestionProps {
  fearOptions: ScaleOption[];
  avoidanceOptions: ScaleOption[];
  value: LsasAnswerValue | undefined;
  onChange: (next: LsasAnswerValue) => void;
}

export function DualMatrixQuestion({
  fearOptions,
  avoidanceOptions,
  value,
  onChange,
}: DualMatrixQuestionProps) {
  const current: LsasAnswerValue = value ?? { fear: -1, avoidance: -1 };

  return (
    <div className="grid sm:grid-cols-2 gap-4">
      <div
        className="rounded-xl border p-4 space-y-2.5"
        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
      >
        <div className="text-sm font-semibold">1. Miedo o Ansiedad</div>
        <div className="space-y-2" role="radiogroup" aria-label="Miedo o ansiedad">
          {fearOptions.map((opt) => {
            const active = current.fear === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() =>
                  onChange({
                    fear: opt.value,
                    avoidance: current.avoidance,
                  })
                }
                className="w-full text-left px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer"
                style={{
                  borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="rounded-xl border p-4 space-y-2.5"
        style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
      >
        <div className="text-sm font-semibold">2. Evitación de la situación</div>
        <div className="space-y-2" role="radiogroup" aria-label="Evitación">
          {avoidanceOptions.map((opt) => {
            const active = current.avoidance === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() =>
                  onChange({
                    fear: current.fear,
                    avoidance: opt.value,
                  })
                }
                className="w-full text-left px-3.5 py-2.5 rounded-lg border text-sm cursor-pointer"
                style={{
                  borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                  fontWeight: active ? 600 : 400,
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
