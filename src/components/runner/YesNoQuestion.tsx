import type { ScaleOption } from '../../core/types';

interface YesNoQuestionProps {
  options: ScaleOption[];
  selectedValue: number | undefined;
  onSelect: (value: number) => void;
}

export function YesNoQuestion({
  options,
  selectedValue,
  onSelect,
}: YesNoQuestionProps) {
  return (
    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Respuesta Sí o No">
      {options.map((opt, idx) => {
        const isSelected = selectedValue === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(opt.value)}
            className="px-4 py-4 rounded-xl border text-center font-medium transition-all cursor-pointer"
            style={{
              borderColor: isSelected ? 'var(--accent)' : 'var(--border-color)',
              backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-page)',
            }}
          >
            <div className="text-base">{opt.label}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
              Tecla {idx + 1}
            </div>
          </button>
        );
      })}
    </div>
  );
}
