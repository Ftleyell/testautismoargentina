import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  getActiveInstrumentsForSession,
  useSessionStore,
} from '../../core/storage/sessionStore';
import { INSTRUMENTS_BY_ID } from '../../core/instruments/registry';

export function SmartIntake() {
  const { session, updateIntake, beginRunner, setView } = useSessionStore();
  const { intake } = session;

  const activeIds = getActiveInstrumentsForSession(session);
  const totalMinutes = activeIds.reduce(
    (sum, id) => sum + (INSTRUMENTS_BY_ID[id]?.estimatedMinutes ?? 0),
    0
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!intake.consentAccepted) return;
    beginRunner();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl mx-auto rounded-2xl border p-6 sm:p-8 space-y-6 shadow-sm"
      style={{
        backgroundColor: 'var(--bg-card)',
        borderColor: 'var(--border-color)',
      }}
    >
      <div>
        <h1 className="text-xl sm:text-2xl font-bold">
          Configuración inicial breve
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Estos datos adaptan los cuestionarios a su situación actual para evitar preguntas innecesarias. Todo permanece guardado únicamente en este dispositivo.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">
            Nombre o alias (opcional)
          </span>
          <input
            type="text"
            value={intake.alias}
            onChange={(e) => updateIntake({ alias: e.target.value })}
            placeholder="Ej. M. G. o su nombre"
            className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-page)',
            }}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Edad (opcional)</span>
          <input
            type="number"
            min={12}
            max={110}
            value={intake.age ?? ''}
            onChange={(e) =>
              updateIntake({
                age: e.target.value ? Number(e.target.value) : undefined,
              })
            }
            placeholder="Ej. 28"
            className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: 'var(--bg-page)',
            }}
          />
        </label>
      </div>

      <div className="space-y-3 pt-2">
        <div className="text-sm font-semibold">
          Contexto actual (ajusta las secciones de funcionamiento WFIRS-S)
        </div>

        <label
          className="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <input
            type="checkbox"
            checked={intake.currentlyWorking}
            onChange={(e) =>
              updateIntake({ currentlyWorking: e.target.checked })
            }
            className="mt-1"
          />
          <span className="text-sm">
            <strong>Actualmente trabaja</strong> (remunerado, autónomo o voluntariado). Si no trabaja, omitiremos el bloque laboral.
          </span>
        </label>

        <label
          className="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <input
            type="checkbox"
            checked={intake.currentlyStudying}
            onChange={(e) =>
              updateIntake({ currentlyStudying: e.target.checked })
            }
            className="mt-1"
          />
          <span className="text-sm">
            <strong>Actualmente estudia</strong> (secundario, terciario, universidad o cursos). Si no estudia, omitiremos el bloque académico.
          </span>
        </label>

        {session.config.enabledInstruments.includes('gqasc') && (
          <label
            className="flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer"
            style={{
              borderColor: 'var(--border-color)',
              backgroundColor: intake.includeGqAsc
                ? 'var(--accent-soft)'
                : 'transparent',
            }}
          >
            <input
              type="checkbox"
              checked={intake.includeGqAsc}
              onChange={(e) =>
                updateIntake({ includeGqAsc: e.target.checked })
              }
              className="mt-1"
            />
            <span className="text-sm">
              <strong>Incluir cuestionario GQ-ASC (fenotipo femenino)</strong>: recomendado si usted es mujer (cis o trans) o se identifica con experiencias socializadas como femeninas, ya que capta rasgos de camuflaje menos visibles en escalas clásicas.
            </span>
          </label>
        )}
      </div>

      <div
        className="rounded-xl border p-4 space-y-2 text-sm"
        style={{
          backgroundColor: 'var(--bg-muted)',
          borderColor: 'var(--border-color)',
        }}
      >
        <div className="font-medium">
          Módulos listos para usted: {activeIds.length} cuestionarios (~{totalMinutes} min estimados, sin límite de tiempo).
        </div>
        <label className="flex items-start gap-2.5 cursor-pointer pt-1">
          <input
            type="checkbox"
            required
            checked={intake.consentAccepted}
            onChange={(e) =>
              updateIntake({ consentAccepted: e.target.checked })
            }
            className="mt-1"
          />
          <span>
            Comprendo que esta batería es gratuita y <strong>netamente orientativa (no diagnóstica)</strong>, y que la interpretación clínica corresponderá a un/a psicólogo/a matriculado/a.
          </span>
        </label>
      </div>

      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={() => setView('welcome')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-sm font-medium cursor-pointer"
          style={{ borderColor: 'var(--border-color)' }}
        >
          <ArrowLeft className="w-4 h-4" />
          Volver
        </button>

        <button
          type="submit"
          disabled={!intake.consentAccepted}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-white font-semibold text-sm disabled:opacity-45 cursor-pointer"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          Iniciar Bloque 1
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
