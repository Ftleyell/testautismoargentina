import {
  AAA_DOMAIN_REQUIREMENTS,
  AAA_PREREQUISITES,
  AAA_SYMPTOMS,
} from '../../core/clinician-guides/aaa';
import type {
  AaaClinicianState,
  BatteryEvaluationReport,
} from '../../core/types';

interface AaaChecklistProps {
  aaa: AaaClinicianState;
  report: BatteryEvaluationReport;
  onChange: (updater: (prev: AaaClinicianState) => AaaClinicianState) => void;
}

export function AaaChecklist({ aaa, report, onChange }: AaaChecklistProps) {
  const aqScore = report.scales.aq50;
  const eqScore = report.scales.eq60;
  const summary = report.aaaSummary;

  const toggleSymptom = (id: string) => {
    onChange((prev) => ({
      ...prev,
      symptoms: { ...prev.symptoms, [id]: !prev.symptoms[id] },
    }));
  };

  const togglePrereq = (id: string) => {
    onChange((prev) => ({
      ...prev,
      prerequisites: { ...prev.prerequisites, [id]: !prev.prerequisites[id] },
    }));
  };

  const setExample = (id: string, val: string) => {
    onChange((prev) => ({
      ...prev,
      examples: { ...prev.examples, [id]: val },
    }));
  };

  const domains: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D'];
  const counts = {
    A: summary.domainACount,
    B: summary.domainBCount,
    C: summary.domainCCount,
    D: summary.domainDCount,
  };

  return (
    <div className="space-y-6">
      {/* Linked AQ-50 & EQ-60 Banner */}
      <div
        className="rounded-2xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base">
              Adult Asperger Assessment (AAA) — Guía Clínica de Entrevista
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Vinculada automáticamente con AQ-50 y EQ-60 (Baron-Cohen et al., 2005). Requiere ≥3 síntomas en A, B y C, ≥1 en D y los 5 prerrequisitos E.
            </p>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1.5 rounded-full ${
              summary.meetsStrictAaaCriteria
                ? 'bg-teal-100 text-teal-900'
                : 'bg-slate-100 text-slate-800'
            }`}
          >
            {summary.meetsStrictAaaCriteria
              ? 'Cumple criterios AAA estrictos'
              : `Total síntomas: ${summary.totalSymptoms}/18 (mín. 10) · Prerreq: ${summary.prerequisitesMet}/5`}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <div
            className="rounded-xl border p-3.5"
            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}
          >
            <div className="text-xs font-semibold">AQ-50 vinculado (corte AAA clásico ≥ 32)</div>
            <div className="text-lg font-bold mt-0.5">
              {aqScore.answeredCount > 0 ? `${aqScore.rawScore} / 50` : 'No completado'}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{aqScore.bandLabel}</div>
          </div>

          <div
            className="rounded-xl border p-3.5"
            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}
          >
            <div className="text-xs font-semibold">EQ-60 vinculado (corte AAA ≤ 30)</div>
            <div className="text-lg font-bold mt-0.5">
              {eqScore.answeredCount > 0 ? `${eqScore.rawScore} / 80` : 'No completado'}
            </div>
            <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{eqScore.bandLabel}</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {domains.map((d) => {
            const req = AAA_DOMAIN_REQUIREMENTS[d];
            const met = counts[d] >= req.required;
            return (
              <div
                key={d}
                className="rounded-xl border p-2.5"
                style={{
                  borderColor: met ? 'var(--accent)' : 'var(--border-color)',
                  backgroundColor: met ? 'var(--accent-soft)' : 'var(--bg-page)',
                }}
              >
                <div className="font-semibold">Dominio {d}</div>
                <div className="text-sm font-bold">
                  {counts[d]} / {req.max} (req. ≥{req.required})
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Domains A-D */}
      {domains.map((d) => {
        const req = AAA_DOMAIN_REQUIREMENTS[d];
        const items = AAA_SYMPTOMS.filter((s) => s.domain === d);
        return (
          <section
            key={d}
            className="rounded-2xl border p-5 space-y-4"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
          >
            <div className="flex items-center justify-between gap-2">
              <h4 className="font-bold text-sm sm:text-base">{req.name}</h4>
              <span className="text-xs font-semibold">
                {counts[d]} / {req.max} (mín. {req.required})
              </span>
            </div>

            <div className="space-y-3">
              {items.map((item) => {
                const checked = Boolean(aaa.symptoms[item.id]);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border p-3.5 space-y-2"
                    style={{
                      borderColor: checked ? 'var(--accent)' : 'var(--border-color)',
                      backgroundColor: checked ? 'var(--accent-soft)' : 'var(--bg-page)',
                    }}
                  >
                    <label className="flex items-start gap-2.5 cursor-pointer text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleSymptom(item.id)}
                        className="mt-1"
                      />
                      <span>
                        <strong>{d}{item.number}.</strong> {item.title}
                      </span>
                    </label>
                    <div className="text-xs pl-6" style={{ color: 'var(--text-muted)' }}>
                      Ítems vinculados: {item.linkedPrompts.join(', ')}
                    </div>
                    <div className="pl-6">
                      <input
                        type="text"
                        value={aaa.examples[item.id] ?? ''}
                        onChange={(e) => setExample(item.id, e.target.value)}
                        placeholder="Ejemplos clínicos del consultante / informante..."
                        className="w-full px-3 py-1.5 rounded-lg border text-xs"
                        style={{
                          borderColor: 'var(--border-color)',
                          backgroundColor: 'var(--bg-card)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {/* Prerequisites E */}
      <section
        className="rounded-2xl border p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <h4 className="font-bold text-sm sm:text-base">
          E. Prerrequisitos obligatorios ({summary.prerequisitesMet}/5)
        </h4>
        <div className="space-y-2">
          {AAA_PREREQUISITES.map((p) => (
            <label
              key={p.id}
              className="flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer text-sm"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <input
                type="checkbox"
                checked={Boolean(aaa.prerequisites[p.id])}
                onChange={() => togglePrereq(p.id)}
                className="mt-1"
              />
              <span>
                <strong>E{p.number}.</strong> {p.text}
              </span>
            </label>
          ))}
        </div>

        <div className="grid sm:grid-cols-2 gap-3 pt-2">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={aaa.informantConsulted}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  informantConsulted: e.target.checked,
                }))
              }
            />
            Se contó con informante del desarrollo (madre/padre/pareja)
          </label>

          <label className="block text-sm space-y-1">
            <span className="font-medium text-xs">Conclusión clínica AAA</span>
            <select
              value={aaa.clinicianConclusion}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  clinicianConclusion: e.target.value as AaaClinicianState['clinicianConclusion'],
                }))
              }
              className="w-full px-3 py-2 rounded-lg border text-sm"
              style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
            >
              <option value="indeterminado">Indeterminado / En evaluación</option>
              <option value="compatible_espectro">Compatible con Espectro Autista (AAA)</option>
              <option value="no_cumple">No cumple criterios AAA</option>
            </select>
          </label>
        </div>

        <textarea
          rows={3}
          value={aaa.notes}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, notes: e.target.value }))
          }
          placeholder="Observaciones clínicas de la entrevista AAA..."
          className="w-full px-3 py-2 rounded-xl border text-sm"
          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
        />
      </section>
    </div>
  );
}
