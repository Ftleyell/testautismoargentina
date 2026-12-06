import { ArrowRight, Coffee, Save } from 'lucide-react';
import { BLOCKS } from '../../core/instruments/registry';

interface BlockBreakScreenProps {
  completedBlockId: string;
  onContinue: () => void;
  onPauseToWelcome: () => void;
}

export function BlockBreakScreen({
  completedBlockId,
  onContinue,
  onPauseToWelcome,
}: BlockBreakScreenProps) {
  const block = BLOCKS.find((b) => b.id === completedBlockId);
  const nextBlock = block ? BLOCKS.find((b) => b.number === block.number + 1) : undefined;

  return (
    <div
      className="max-w-2xl mx-auto rounded-2xl border p-6 sm:p-8 text-center space-y-6 shadow-sm"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div
        className="w-12 h-12 rounded-2xl mx-auto flex items-center justify-center"
        style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
      >
        <Coffee className="w-6 h-6" />
      </div>

      <div className="space-y-2">
        <h2 className="text-xl sm:text-2xl font-bold">
          {block ? `${block.title} completado` : 'Bloque completado'}
        </h2>
        <p className="text-sm sm:text-base max-w-lg mx-auto" style={{ color: 'var(--text-muted)' }}>
          {block?.gentleBreakMessage ??
            'Su progreso está guardado automáticamente en este dispositivo.'}
        </p>
      </div>

      {nextBlock && (
        <div
          className="rounded-xl border p-4 text-left text-sm"
          style={{
            backgroundColor: 'var(--bg-muted)',
            borderColor: 'var(--border-color)',
          }}
        >
          <div className="text-xs font-semibold uppercase" style={{ color: 'var(--accent)' }}>
            Próximo bloque
          </div>
          <div className="font-semibold mt-0.5">{nextBlock.title}</div>
          <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
            {nextBlock.subtitle}
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <button
          type="button"
          onClick={onPauseToWelcome}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <Save className="w-4 h-4" />
          Guardar y pausar por ahora
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          Continuar
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
