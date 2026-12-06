import { Document, Page, StyleSheet, Text, View } from '@react-pdf/renderer';
import { INSTRUMENTS_BY_ID } from '../../core/instruments/registry';
import type {
  BatteryEvaluationReport,
  EvaluationSession,
} from '../../core/types';

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 9.5,
    fontFamily: 'Helvetica',
    color: '#1E242B',
    lineHeight: 1.4,
  },
  header: {
    borderBottomWidth: 1.5,
    borderBottomColor: '#2F6F6D',
    paddingBottom: 10,
    marginBottom: 14,
  },
  title: {
    fontSize: 15,
    fontFamily: 'Helvetica-Bold',
    color: '#2F6F6D',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 9,
    color: '#4F5A65',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F1EFEA',
    padding: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  disclaimer: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    padding: 8,
    borderRadius: 4,
    fontSize: 8.5,
    marginBottom: 12,
  },
  alertCritical: {
    borderWidth: 1.5,
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  alertWarning: {
    borderWidth: 1,
    borderColor: '#D97706',
    backgroundColor: '#FFFBEB',
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 11.5,
    fontFamily: 'Helvetica-Bold',
    color: '#2F6F6D',
    marginTop: 12,
    marginBottom: 6,
    borderBottomWidth: 0.5,
    borderBottomColor: '#CBD5E1',
    paddingBottom: 3,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#E5F1F0',
    paddingVertical: 5,
    paddingHorizontal: 6,
    fontFamily: 'Helvetica-Bold',
    fontSize: 8.5,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
    paddingVertical: 5,
    paddingHorizontal: 6,
    fontSize: 8.5,
  },
  colScale: { width: '22%' },
  colScore: { width: '14%' },
  colCutoff: { width: '20%' },
  colBand: { width: '44%' },
  barTrack: {
    width: '80%',
    height: 4,
    backgroundColor: '#E2E8F0',
    marginTop: 3,
    borderRadius: 2,
  },
  barFillNormal: {
    height: 4,
    backgroundColor: '#2F6F6D',
    borderRadius: 2,
  },
  barFillAlert: {
    height: 4,
    backgroundColor: '#C2410C',
    borderRadius: 2,
  },
  card: {
    borderWidth: 0.75,
    borderColor: '#CBD5E1',
    borderRadius: 4,
    padding: 8,
    marginBottom: 8,
  },
  bold: {
    fontFamily: 'Helvetica-Bold',
  },
  footer: {
    position: 'absolute',
    bottom: 18,
    left: 32,
    right: 32,
    fontSize: 7.5,
    color: '#64748B',
    borderTopWidth: 0.5,
    borderTopColor: '#CBD5E1',
    paddingTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

interface ClinicalReportPdfProps {
  session: EvaluationSession;
  report: BatteryEvaluationReport;
  includeRawAppendix: boolean;
}

export function ClinicalReportPdf({
  session,
  report,
  includeRawAppendix,
}: ClinicalReportPdfProps) {
  const alias = session.intake.alias || 'Evaluado/a (sin alias)';
  const ageText = session.intake.age ? `${session.intake.age} años` : 'No especificada';
  const dateText = new Date(session.updatedAt).toLocaleDateString('es-AR');

  return (
    <Document
      title={`Informe Clínico Orientativo — ${alias}`}
      author="Suite Orientativa TEA y Comorbilidades (AR)"
    >
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>
            Informe Técnico de Pre-Diagnóstico Orientativo (TEA y Comorbilidades)
          </Text>
          <Text style={styles.subtitle}>
            Documento estructurado de apoyo clínico para evaluación por psicólogo/a matriculado/a · Argentina
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View>
            <Text>
              <Text style={styles.bold}>Consultante: </Text>
              {alias}
            </Text>
            <Text>
              <Text style={styles.bold}>Edad: </Text>
              {ageText}
            </Text>
          </View>
          <View>
            <Text>
              <Text style={styles.bold}>Fecha: </Text>
              {dateText}
            </Text>
            <Text>
              <Text style={styles.bold}>ID Sesión: </Text>
              {session.sessionId.slice(0, 12)}
            </Text>
          </View>
        </View>

        <View style={styles.disclaimer}>
          <Text>
            <Text style={styles.bold}>Aviso metodológico: </Text>
            Los puntajes e hipótesis diferenciales incluidos en este informe provienen de instrumentos de cribado/autoinforme y reglas determinísticas. No constituyen un diagnóstico clínico ni reemplazan la entrevista presencial, la anamnesis del desarrollo ni el juicio profesional de un/a psicólogo/a o psiquiatra matriculado/a.
          </Text>
        </View>

        {report.safetyAlerts.length > 0 && (
          <View>
            <Text style={styles.sectionTitle}>Alertas Prioritarias de Seguridad</Text>
            {report.safetyAlerts.map((alert) => (
              <View
                key={alert.id}
                style={alert.level === 'critical' ? styles.alertCritical : styles.alertWarning}
              >
                <Text style={styles.bold}>
                  [{alert.level === 'critical' ? 'CRÍTICA' : 'ADVERTENCIA'}] {alert.sourceScale}: {alert.title}
                </Text>
                <Text>{alert.description}</Text>
                <Text style={{ marginTop: 2 }}>
                  <Text style={styles.bold}>Sugerencia: </Text>
                  {alert.clinicianAction}
                </Text>
              </View>
            ))}
          </View>
        )}

        <Text style={styles.sectionTitle}>Tabla Maestra de Resultados (16 Escalas + AQ-10 Derivado)</Text>
        <View style={styles.tableHeader}>
          <Text style={styles.colScale}>Instrumento</Text>
          <Text style={styles.colScore}>Puntaje</Text>
          <Text style={styles.colCutoff}>Corte / Ref.</Text>
          <Text style={styles.colBand}>Interpretación y Subescalas</Text>
        </View>

        {report.orderedScales.map((s) => {
          const pct = Math.max(0, Math.min(100, Math.round(s.normalizedPercent)));
          const subText =
            s.subscales.length > 0
              ? s.subscales.map((sub) => `${sub.label}: ${sub.score}`).join(' · ')
              : '';
          return (
            <View key={s.id} style={styles.tableRow} wrap={false}>
              <View style={styles.colScale}>
                <Text style={styles.bold}>{s.shortName}</Text>
                <Text style={{ fontSize: 7.5, color: '#64748B' }}>
                  {s.skippedReason ? 'Omitido' : `${s.answeredCount}/${s.totalCount} ítems`}
                </Text>
              </View>
              <View style={styles.colScore}>
                <Text style={styles.bold}>
                  {s.answeredCount > 0 ? `${s.rawScore} / ${s.maxPossible}` : '—'}
                </Text>
                {s.answeredCount > 0 && (
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        s.exceedsCutoff ? styles.barFillAlert : styles.barFillNormal,
                        { width: `${pct}%` },
                      ]}
                    />
                  </View>
                )}
              </View>
              <Text style={styles.colCutoff}>{s.cutoffLabel}</Text>
              <View style={styles.colBand}>
                <Text style={s.exceedsCutoff ? styles.bold : undefined}>
                  {s.skippedReason ? s.skippedReason : s.bandLabel}
                </Text>
                {subText && !s.skippedReason && (
                  <Text style={{ fontSize: 7.5, color: '#4F5A65', marginTop: 2 }}>
                    {subText}
                  </Text>
                )}
              </View>
            </View>
          );
        })}

        <View style={styles.footer} fixed>
          <Text>Suite Orientativa TEA-AR · Documento de uso clínico profesional</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        <Text style={styles.sectionTitle}>Síntesis Clínica e Hipótesis Diferenciales</Text>
        {report.differentialHypotheses.length === 0 ? (
          <View style={styles.card}>
            <Text>
              No se activaron patrones convergentes o diferenciales combinados sobre los umbrales predefinidos.
            </Text>
          </View>
        ) : (
          report.differentialHypotheses.map((h) => (
            <View key={h.id} style={styles.card} wrap={false}>
              <Text style={styles.bold}>
                {h.title} ({h.confidenceLabel})
              </Text>
              <Text style={{ fontSize: 8, color: '#4F5A65', marginVertical: 2 }}>
                Evidencia: {h.supportingEvidence.join(' | ')}
              </Text>
              <Text>{h.clinicalInterpretation}</Text>
              <Text style={{ marginTop: 3 }}>
                <Text style={styles.bold}>Foco en entrevista: </Text>
                {h.suggestedInterviewFocus}
              </Text>
            </View>
          ))
        )}

        <Text style={styles.sectionTitle}>Guías Clínicas Presenciales (AAA y ACE+ v.2)</Text>
        <View style={styles.card} wrap={false}>
          <Text style={styles.bold}>Adult Asperger Assessment (AAA)</Text>
          <Text>
            Dominio A: {report.aaaSummary.domainACount}/5 (mín. 3) · Dominio B:{' '}
            {report.aaaSummary.domainBCount}/5 (mín. 3) · Dominio C:{' '}
            {report.aaaSummary.domainCCount}/5 (mín. 3) · Dominio D:{' '}
            {report.aaaSummary.domainDCount}/3 (mín. 1) · Prerrequisitos:{' '}
            {report.aaaSummary.prerequisitesMet}/5
          </Text>
          <Text>
            Conclusión registrada: {session.clinician.aaa.clinicianConclusion} (
            {report.aaaSummary.meetsStrictAaaCriteria
              ? 'Cumple criterios AAA estrictos'
              : 'No cumple criterios completos'}
            )
          </Text>
          {session.clinician.aaa.notes ? (
            <Text style={{ marginTop: 2 }}>Notas AAA: {session.clinician.aaa.notes}</Text>
          ) : null}
        </View>

        <View style={styles.card} wrap={false}>
          <Text style={styles.bold}>ACE+ v.2 (Entrevista TDAH Adulto)</Text>
          <Text>
            Infancia (&lt;12 años): Inatención {report.acePlusSummary.childInattentionCount}/9 ·
            Hiper/Impulsividad {report.acePlusSummary.childHyperactivityCount}/9
          </Text>
          <Text>
            Adultez (6 meses): Inatención {report.acePlusSummary.adultInattentionCount}/9 ·
            Hiper/Impulsividad {report.acePlusSummary.adultHyperactivityCount}/9
          </Text>
          <Text style={{ marginTop: 2 }}>
            <Text style={styles.bold}>Clasificación orientativa: </Text>
            {report.acePlusSummary.classification}
          </Text>
          {session.clinician.acePlus.notes ? (
            <Text style={{ marginTop: 2 }}>Notas ACE+: {session.clinician.acePlus.notes}</Text>
          ) : null}
        </View>

        {session.clinician.generalNotes ? (
          <View style={styles.card} wrap={false}>
            <Text style={styles.bold}>Notas Clínicas Generales del Profesional</Text>
            <Text style={{ marginTop: 2 }}>{session.clinician.generalNotes}</Text>
          </View>
        ) : null}

        <View style={styles.footer} fixed>
          <Text>Suite Orientativa TEA-AR · Privacidad Ley 25.326</Text>
          <Text
            render={({ pageNumber, totalPages }) =>
              `Página ${pageNumber} de ${totalPages}`
            }
          />
        </View>
      </Page>

      {includeRawAppendix && (
        <Page size="A4" style={styles.page}>
          <Text style={styles.sectionTitle}>Anexo: Respuestas Ítem por Ítem</Text>
          {report.orderedScales
            .filter((s) => s.id !== 'aq10' && s.answeredCount > 0)
            .map((s) => {
              const inst = INSTRUMENTS_BY_ID[s.id as keyof typeof INSTRUMENTS_BY_ID];
              return (
                <View key={s.id} style={{ marginBottom: 10 }}>
                  <Text style={styles.bold}>
                    {inst.code} — {s.rawScore}/{s.maxPossible}
                  </Text>
                  {inst.items.map((item) => {
                    let valText = '—';
                    if (inst.id === 'wfirss') {
                      const v = session.answers.wfirss[item.id];
                      valText = v !== undefined ? String(v) : '—';
                    } else if (inst.id === 'lsassr') {
                      const v = session.answers.lsassr[item.id];
                      valText = v ? `M:${v.fear}/E:${v.avoidance}` : '—';
                    } else if (inst.id === 'itq') {
                      const v = session.answers.itq.items[item.id];
                      valText = v
                        ? `${v.score}${v.clinicalCheck ? ` (${v.clinicalCheck})` : ''}`
                        : '—';
                    } else {
                      const v = session.answers[inst.id][item.id];
                      valText = v !== undefined ? String(v) : '—';
                    }
                    return (
                      <Text key={item.id} style={{ fontSize: 7.5 }}>
                        {item.number}. {item.text} → [{valText}]
                      </Text>
                    );
                  })}
                </View>
              );
            })}
          <View style={styles.footer} fixed>
            <Text>Suite Orientativa TEA-AR · Anexo crudo</Text>
            <Text
              render={({ pageNumber, totalPages }) =>
                `Página ${pageNumber} de ${totalPages}`
              }
            />
          </View>
        </Page>
      )}
    </Document>
  );
}
