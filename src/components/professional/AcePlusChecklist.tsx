import {
  ACE_PLUS_COMORBIDITIES,
  ACE_PLUS_SYMPTOMS,
} from '../../core/clinician-guides/acePlus';
import type {
  AcePlusClinicianState,
  AcePlusSymptomRating,
  BatteryEvaluationReport,
} from '../../core/types';

interface AcePlusChecklistProps {
  acePlus: AcePlusClinicianState;
  report: BatteryEvaluationReport;
  onChange: (updater: (prev: AcePlusClinicianState) => AcePlusClinicianState) => void;
}

const DEFAULT_RATING: AcePlusSymptomRating = {
  childhoodHome: false,
  childhoodSchool: false,
  adulthoodHome: false,
  adulthoodWork: false,
  notes: '',
};

export function AcePlusChecklist({
  acePlus,
  report,
  onChange,
}: AcePlusChecklistProps) {
  const summary = report.acePlusSummary;

  const toggleCell = (
    symptomId: string,
    field: keyof Omit<AcePlusSymptomRating, 'notes'>
  ) => {
    onChange((prev) => {
      const current = prev.symptoms[symptomId] ?? DEFAULT_RATING;
      return {
        ...prev,
        symptoms: {
          ...prev.symptoms,
          [symptomId]: { ...current, [field]: !current[field] },
        },
      };
    });
  };

  const toggleComorbidity = (label: string) => {
    onChange((prev) => {
      const exists = prev.comorbiditiesReviewed.includes(label);
      return {
        ...prev,
        comorbiditiesReviewed: exists
          ? prev.comorbiditiesReviewed.filter((c) => c !== label)
          : [...prev.comorbiditiesReviewed, label],
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Summary Header */}
      <div
        className="rounded-2xl border p-5 space-y-4"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-bold text-base">
              ACE+ v.2 — Entrevista Diagnóstica de TDAH en Adultos (Susan Young)
            </h3>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              Criterios DSM-5 / CIE-11: infancia &lt; 12 años (≥3 síntomas por dominio) y adultez últimos 6 meses (≥5 síntomas por dominio) en ≥2 ámbitos.
            </p>
          </div>
          <span
            className="text-xs font-bold px-3 py-1.5 rounded-full"
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
          >
            {summary.classification}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}>
            <div>Infancia — Inatención</div>
            <div className="text-base font-bold">{summary.childInattentionCount} / 9 (req. ≥3)</div>
          </div>
          <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}>
            <div>Infancia — Hiper/Impuls.</div>
            <div className="text-base font-bold">{summary.childHyperactivityCount} / 9 (req. ≥3)</div>
          </div>
          <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}>
            <div>Adultez — Inatención</div>
            <div className="text-base font-bold">{summary.adultInattentionCount} / 9 (req. ≥5)</div>
          </div>
          <div className="rounded-xl border p-2.5" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-muted)' }}>
            <div>Adultez — Hiper/Impuls.</div>
            <div className="text-base font-bold">{summary.adultHyperactivityCount} / 9 (req. ≥5)</div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          <input
            type="text"
            value={acePlus.informantName}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, informantName: e.target.value }))
            }
            placeholder="Nombre del/de la informante (opcional)"
            className="px-3 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
          />
          <input
            type="text"
            value={acePlus.informantRelationship}
            onChange={(e) =>
              onChange((prev) => ({ ...prev, informantRelationship: e.target.value }))
            }
            placeholder="Vínculo (ej. madre, padre, pareja)"
            className="px-3 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
          />
        </div>
      </div>

      {/* 18 Symptoms Grid */}
      <section
        className="rounded-2xl border p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <h4 className="font-bold text-sm sm:text-base">
          Evaluación de los 18 Síntomas (Infancia vs. Adultez por ámbito)
        </h4>
        <div className="space-y-3">
          {ACE_PLUS_SYMPTOMS.map((item) => {
            const val = acePlus.symptoms[item.id] ?? DEFAULT_RATING;
            return (
              <div
                key={item.id}
                className="rounded-xl border p-3.5 space-y-2"
                style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-medium">
                    <strong>{item.number}.</strong> {item.question}
                  </div>
                  <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--bg-muted)' }}>
                    {item.domain === 'inatencion' ? 'Inatención' : 'Hiperactividad / Impulsividad'}
                  </span>
                </div>
                <div className="text-xs space-y-0.5" style={{ color: 'var(--text-muted)' }}>
                  <div><strong>Hogar:</strong> {item.homeProbe}</div>
                  <div><strong>Trabajo/Escuela:</strong> {item.workProbe}</div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={val.childhoodHome}
                      onChange={() => toggleCell(item.id, 'childhoodHome')}
                    />
                    Infancia · Hogar
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={val.childhoodSchool}
                      onChange={() => toggleCell(item.id, 'childhoodSchool')}
                    />
                    Infancia · Escuela
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={val.adulthoodHome}
                      onChange={() => toggleCell(item.id, 'adulthoodHome')}
                    />
                    Adultez · Hogar
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={val.adulthoodWork}
                      onChange={() => toggleCell(item.id, 'adulthoodWork')}
                    />
                    Adultez · Trabajo/Estudio
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* C1-C4 and A1-A5 Criteria */}
      <div className="grid sm:grid-cols-2 gap-4">
        <section
          className="rounded-2xl border p-5 space-y-2.5 text-sm"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
        >
          <h4 className="font-bold">Criterios Infancia (C1–C4)</h4>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.childhoodCriteria.c1MultipleSettings}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  childhoodCriteria: { ...prev.childhoodCriteria, c1MultipleSettings: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>C1. Presentes en más de un ámbito en la infancia.</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.childhoodCriteria.c2BeforeAge12}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  childhoodCriteria: { ...prev.childhoodCriteria, c2BeforeAge12: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>C2. Inicio antes de los 12 años.</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.childhoodCriteria.c3Impairment}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  childhoodCriteria: { ...prev.childhoodCriteria, c3Impairment: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>C3. Redujeron la calidad del funcionamiento social o escolar.</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.childhoodCriteria.c4BetterExplainedByOther}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  childhoodCriteria: { ...prev.childhoodCriteria, c4BetterExplainedByOther: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>C4. Se explican mejor por otra condición (marcar si SÍ invalida TDAH).</span>
          </label>
        </section>

        <section
          className="rounded-2xl border p-5 space-y-2.5 text-sm"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
        >
          <h4 className="font-bold">Criterios Adultez (A1–A5)</h4>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.adulthoodCriteria.a1ChildhoodCriterionMet}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  adulthoodCriteria: { ...prev.adulthoodCriteria, a1ChildhoodCriterionMet: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>A1. Se cumplió el criterio infantil (o diagnóstico previo en infancia).</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.adulthoodCriteria.a2MultipleSettings}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  adulthoodCriteria: { ...prev.adulthoodCriteria, a2MultipleSettings: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>A2. Presentes actualmente en más de un ámbito.</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.adulthoodCriteria.a3Duration6Months}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  adulthoodCriteria: { ...prev.adulthoodCriteria, a3Duration6Months: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>A3. Duración ≥ 6 meses.</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.adulthoodCriteria.a4Impairment}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  adulthoodCriteria: { ...prev.adulthoodCriteria, a4Impairment: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>A4. Impacto significativo en funcionamiento social, académico o laboral.</span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={acePlus.adulthoodCriteria.a5BetterExplainedByOther}
              onChange={(e) =>
                onChange((prev) => ({
                  ...prev,
                  adulthoodCriteria: { ...prev.adulthoodCriteria, a5BetterExplainedByOther: e.target.checked },
                }))
              }
              className="mt-1"
            />
            <span>A5. Se explican mejor por otra condición (marcar si SÍ invalida TDAH).</span>
          </label>
        </section>
      </div>

      {/* Comorbidities & Notes */}
      <section
        className="rounded-2xl border p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <h4 className="font-bold text-sm sm:text-base">
          Comorbilidades y Diagnósticos Diferenciales Explorados
        </h4>
        <div className="grid sm:grid-cols-3 gap-2 text-xs">
          {ACE_PLUS_COMORBIDITIES.map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={acePlus.comorbiditiesReviewed.includes(c)}
                onChange={() => toggleComorbidity(c)}
              />
              <span>{c}</span>
            </label>
          ))}
        </div>
        <textarea
          rows={3}
          value={acePlus.notes}
          onChange={(e) =>
            onChange((prev) => ({ ...prev, notes: e.target.value }))
          }
          placeholder="Notas de presentación clínica y observaciones durante la entrevista ACE+..."
          className="w-full px-3 py-2 rounded-xl border text-sm"
          style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-page)' }}
        />
      </section>
    </div>
  );
}
