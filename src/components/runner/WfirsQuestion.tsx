import type { ScaleOption, WfirsAnswerValue } from '../../core/types';

interface WfirsQuestionProps {
  options: ScaleOption[];
  selectedValue: WfirsAnswerValue | undefined;
  onSelect: (value: WfirsAnswerValue) => void;
}

export function WfirsQuestion({
  options,
  selectedValue,
  onSelect,
}: WfirsQuestionProps) {
  return (
    <div className="space-y-2.5" role="radiogroup" aria-label="Opciones WFIRS-S">
      {options.map((opt, idx) => {
        const isSelected = selectedValue === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => onSelect(opt.value)}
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

      <button
        type="button"
        role="radio"
        aria-checked={selectedValue === 'na'}
        onClick={() => onSelect('na')}
        className="w-full text-left px-4 py-3 rounded-xl border flex items-center justify-between gap-3 cursor-pointer"
        style={{
          borderColor: selectedValue === 'na' ? 'var(--accent)' : 'var(--border-color)',
          backgroundColor: selectedValue === 'na' ? 'var(--accent-soft)' : 'var(--bg-muted)',
          fontWeight: selectedValue === 'na' ? 600 : 400,
        }}
      >
        <span className="text-sm sm:text-base">
          No aplica a mi situación actual (N/A)
        </span>
        <span
          className="text-xs px-2 py-0.5 rounded-md border"
          style={{ borderColor: 'var(--border-color)', color: 'var(--text-muted)' }}
        >
          5
        </span>
      </button>
    </div>
  );
}
