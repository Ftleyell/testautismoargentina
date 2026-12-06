import type { ItqAnswerValue, ScaleOption } from '../../core/types';

interface ItqClinicalCheckQuestionProps {
  options: ScaleOption[];
  value: ItqAnswerValue | undefined;
  clinicalCheckPrompt?: string;
  onChange: (next: ItqAnswerValue) => void;
}

export function ItqClinicalCheckQuestion({
  options,
  value,
  clinicalCheckPrompt,
  onChange,
}: ItqClinicalCheckQuestionProps) {
  const score = value?.score;
  const needsCheck = Boolean(clinicalCheckPrompt && score !== undefined && score >= 2);

  return (
    <div className="space-y-4">
      <div className="space-y-2" role="radiogroup" aria-label="Intensidad del síntoma ITQ">
        {options.map((opt, idx) => {
          const isSelected = score === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() =>
                onChange({
                  score: opt.value,
                  clinicalCheck: opt.value >= 2 ? value?.clinicalCheck : undefined,
                })
              }
              className="w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer"
              style={{
                borderColor: isSelected ? 'var(--accent)' : 'var(--border-color)',
                backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-page)',
                fontWeight: isSelected ? 600 : 400,
              }}
            >
              <span className="text-sm sm:text-base">{opt.label}</span>
              <span
                className="text-xs px-2 py-0.5 rounded-md border"
                style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
              >
                {idx + 1}
              </span>
            </button>
          );
        })}
      </div>

      {needsCheck && clinicalCheckPrompt && (
        <div
          className="rounded-xl border p-4 space-y-3"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--accent)',
          }}
          data-testid="itq-clinical-check-box"
        >
          <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--accent)' }}>
            Verificación clínica (por puntuación ≥ 2)
          </div>
          <p className="text-sm font-medium">{clinicalCheckPrompt}</p>
          <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Verificación clínica Sí o No">
            {(
              [
                { key: 'yes', label: 'Sí' },
                { key: 'no', label: 'No' },
              ] as const
            ).map((opt) => {
              const active = value?.clinicalCheck === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    onChange({
                      score: score!,
                      clinicalCheck: opt.key,
                    })
                  }
                  className="px-4 py-2.5 rounded-lg border font-medium text-sm cursor-pointer"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                    backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-card)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
