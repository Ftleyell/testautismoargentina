import { useState } from 'react';
import { Shield } from 'lucide-react';

interface ItqTraumaGateProps {
  onSelectYes: (description: string) => void;
  onSelectNo: () => void;
}

export function ItqTraumaGate({ onSelectYes, onSelectNo }: ItqTraumaGateProps) {
  const [desc, setDesc] = useState('');

  return (
    <div className="space-y-5">
      <div
        className="rounded-xl border p-4 flex items-start gap-3 text-sm"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-color)',
        }}
      >
        <Shield className="w-5 h-5 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <div className="space-y-1">
          <div className="font-semibold">
            Filtro previo — Cuestionario Internacional sobre Trauma (ITQ)
          </div>
          <p style={{ color: 'var(--text-muted)' }}>
            Este cuestionario evalúa reacciones posteriores a una experiencia muy perturbadora o traumática. Si usted no identifica ninguna experiencia de ese tipo o prefiere omitir esta sección, puede saltearla con tranquilidad.
          </p>
        </div>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">
          Si desea responderlo, puede anotar brevemente (opcional y solo para su referencia) cuál es el evento que más le perturbó:
        </span>
        <input
          type="text"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Opcional (ej. accidente, situación interpersonal, pérdida...)"
          className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
          style={{
            borderColor: 'var(--border-color)',
            backgroundColor: 'var(--bg-page)',
          }}
        />
      </label>

      <div className="grid sm:grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={() => onSelectYes(desc)}
          className="px-4 py-3.5 rounded-xl text-white font-medium text-sm cursor-pointer hover:opacity-95"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          Sí, viví una experiencia perturbadora — Continuar con ITQ
        </button>
        <button
          type="button"
          onClick={onSelectNo}
          className="px-4 py-3.5 rounded-xl border font-medium text-sm cursor-pointer hover:opacity-85"
          style={{ borderColor: 'var(--border-color)' }}
        >
          No aplica / Prefiero omitir el ITQ
        </button>
      </div>
    </div>
  );
}
