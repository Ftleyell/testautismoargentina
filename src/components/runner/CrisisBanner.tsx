import { HeartHandshake, PhoneCall } from 'lucide-react';
import { ARGENTINA_CRISIS_HELPLINES } from '../../core/synthesis/safetyProtocol';

export function CrisisBanner() {
  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-2xl border-2 border-rose-300 bg-rose-50 text-rose-950 p-5 space-y-3 shadow-sm"
    >
      <div className="flex items-start gap-3">
        <HeartHandshake className="w-6 h-6 text-rose-700 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h3 className="font-bold text-base">
            No tiene que atravesar este momento solo/a
          </h3>
          <p className="text-sm leading-relaxed">
            Notamos que indicó pensamientos de muerte o de lastimarse recientemente. Puede continuar con el cuestionario si lo desea, pero si está pasando por un momento difícil o de urgencia en Argentina, hay equipos gratuitos y confidenciales disponibles las 24 horas:
          </p>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5 pt-1">
        {ARGENTINA_CRISIS_HELPLINES.map((line) => (
          <div
            key={line.phone}
            className="rounded-xl bg-white/90 border border-rose-200 p-3 text-xs space-y-0.5"
          >
            <div className="font-bold text-sm text-rose-900 flex items-center gap-1.5">
              <PhoneCall className="w-3.5 h-3.5" />
              {line.phone}
            </div>
            <div className="font-semibold">{line.name}</div>
            <div className="text-rose-800">{line.coverage} · {line.hours}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
