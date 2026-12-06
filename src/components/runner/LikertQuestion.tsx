import type { ScaleOption } from '../../core/types';

interface LikertQuestionProps {
  options: ScaleOption[];
  selectedValue: number | undefined;
  onSelect: (value: number) => void;
}

export function LikertQuestion({
  options,
  selectedValue,
  onSelect,
}: LikertQuestionProps) {
  return (
    <div className="space-y-2.5" role="radiogroup" aria-label="Opciones de respuesta">
      {options.map((opt, idx) => {
        const isSelected = selectedValue === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(opt.value)}
            className="w-full text-left px-4 py-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer"
            style={{
              borderColor: isSelected ? 'var(--accent)' : 'var(--border-color)',
              backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-page)',
              fontWeight: isSelected ? 600 : 400,
            }}
          >
            <span className="text-sm sm:text-base">{opt.label}</span>
            <span
              className="text-xs px-2 py-0.5 rounded-md border shrink-0"
              style={{
                borderColor: 'var(--border-color)',
                color: 'var(--text-muted)',
              }}
            >
              {idx + 1}
            </span>
          </button>
        );
      })}
    </div>
  );
}
