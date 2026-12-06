import type {
  BatteryEvaluationReport,
  DifferentialHypothesis,
  ScaleScoreResult,
  ScoredScaleId,
} from '../types';

export function evaluateDifferentialHypotheses(
  scales: Record<ScoredScaleId, ScaleScoreResult>
): DifferentialHypothesis[] {
  const hypotheses: DifferentialHypothesis[] = [];

  const aq50 = scales.aq50;
  const aq10 = scales.aq10;
  const catq = scales.catq;
  const rbq2a = scales.rbq2a;
  const gqasc = scales.gqasc;
  const eq60 = scales.eq60;
  const raadsr = scales.raadsr;
  const asrs = scales.asrs;
  const wurs25 = scales.wurs25;
  const wfirss = scales.wfirss;
  const gad7 = scales.gad7;
  const phq9 = scales.phq9;
  const lsassr = scales.lsassr;
  const ocir = scales.ocir;
  const itq = scales.itq;
  const msibpd = scales.msibpd;
  const pid5 = scales.pid5;

  // 1. Convergencia Nuclear TEA
  const teaEvidence: string[] = [];
  if (aq50.completed && aq50.exceedsCutoff) {
    teaEvidence.push(`AQ-50 = ${aq50.rawScore}/50 (corte ≥ 26/32)`);
  }
  if (aq10.completed && aq10.exceedsCutoff) {
    teaEvidence.push(`AQ-10 derivado = ${aq10.rawScore}/10`);
  }
  if (raadsr.completed && raadsr.exceedsCutoff) {
    teaEvidence.push(`RAADS-R = ${raadsr.rawScore}/240 (corte ≥ 65)`);
  }
  if (eq60.completed && eq60.exceedsCutoff) {
    teaEvidence.push(`EQ-60 = ${eq60.rawScore}/80 (corte ≤ 30)`);
  }
  if (rbq2a.completed && rbq2a.exceedsCutoff) {
    teaEvidence.push(`RBQ-2A media = ${rbq2a.rawScore.toFixed(2)}/3.00`);
  }
  if (gqasc.completed && gqasc.exceedsCutoff) {
    teaEvidence.push(`GQ-ASC = ${gqasc.rawScore}/84 (> 56)`);
  }

  if (teaEvidence.length >= 2) {
    hypotheses.push({
      id: 'perfil_tea_convergente',
      title: 'Perfil convergente de rasgos del Espectro Autista (TEA)',
      confidenceLabel: teaEvidence.length >= 3 ? 'Alta convergencia' : 'Convergencia moderada',
      supportingEvidence: teaEvidence,
      clinicalInterpretation:
        'Múltiples instrumentos nucleares superan los umbrales de cribado en comunicación social, empatía cognitiva/afectiva, intereses circunscritos o conductas repetitivas.',
      suggestedInterviewFocus:
        'Aplicar guía AAA e indagar historia evolutiva temprana (infancia < 12 años, juego simbólico, procesamiento sensorial y desarrollo del lenguaje) junto a un/a informante.',
    });
  }

  // 2. Camuflaje / Fenotipo Compensado
  const gqCamSub = gqasc.subscales.find((s) => s.id === 'camuflaje');
  const highCamouflage =
    (catq.completed && catq.exceedsCutoff) ||
    (gqasc.completed && (gqCamSub?.score ?? 0) >= 12);
  const borderlineClassicalAq =
    aq50.completed && aq50.rawScore >= 20 && aq50.rawScore < 32;
  const preservedEq = eq60.completed && eq60.rawScore > 30;

  if (highCamouflage && (borderlineClassicalAq || preservedEq || gqasc.exceedsCutoff)) {
    const ev: string[] = [];
    if (catq.completed && catq.exceedsCutoff) ev.push(`CAT-Q = ${catq.rawScore}/175 (≥ 100)`);
    if (gqasc.completed) ev.push(`GQ-ASC = ${gqasc.rawScore}/84`);
    if (aq50.completed) ev.push(`AQ-50 = ${aq50.rawScore}/50`);
    if (eq60.completed) ev.push(`EQ-60 = ${eq60.rawScore}/80`);
    hypotheses.push({
      id: 'camuflaje_compensado',
      title: 'Posible fenotipo compensado / camuflaje social intenso',
      confidenceLabel: 'Convergencia moderada',
      supportingEvidence: ev,
      clinicalInterpretation:
        'Se observa un esfuerzo elevado de enmascaramiento, imitación o guionado social que puede atenuar la visibilidad de los rasgos en cuestionarios tradicionales o en una primera impresión clínica.',
      suggestedInterviewFocus:
        'Explorar el costo energético posterior a la socialización, agotamiento crónico (burnout autista), estrategias aprendidas desde la niñez y posibles falsos negativos en escalas clásicas.',
    });
  }

  // 3. TDAH evolutivo (y eventual AuDHD)
  const adhdEv: string[] = [];
  if (asrs.completed && asrs.exceedsCutoff) adhdEv.push(`ASRS Parte A = ${asrs.rawScore}/6`);
  if (wurs25.completed && wurs25.exceedsCutoff) adhdEv.push(`WURS-25 = ${wurs25.rawScore}/100`);
  if (wfirss.completed && wfirss.exceedsCutoff) adhdEv.push(`WFIRS-S = ${wfirss.bandLabel}`);

  if (adhdEv.length >= 2) {
    const coexistsTea = teaEvidence.length >= 2;
    hypotheses.push({
      id: 'perfil_tdah_evolutivo',
      title: coexistsTea
        ? 'Convergencia dual TEA + TDAH (perfil AuDHD potencial)'
        : 'Patrón evolutivo compatible con TDAH en adultos',
      confidenceLabel: adhdEv.length === 3 ? 'Alta convergencia' : 'Convergencia moderada',
      supportingEvidence: adhdEv,
      clinicalInterpretation: coexistsTea
        ? 'Coexisten indicadores de trastorno del espectro autista con síntomas atencionales/ejecutivos actuales, antecedentes infantiles significativos e impacto funcional cotidiano.'
        : 'Los síntomas actuales de inatención/hiperactividad convergen con antecedentes infantiles retrospectivos e impacto funcional en múltiples áreas.',
      suggestedInterviewFocus:
        'Completar entrevista ACE+ v.2 verificando inicio antes de los 12 años, presencia en ≥ 2 ámbitos y diagnóstico diferencial entre disfunción ejecutiva por TDAH, sobrecarga autista o ansiedad.',
    });
  }

  // 4. Diferencial Ansiedad Social vs. TEA
  const aqSocial = aq50.subscales.find((s) => s.id === 'social')?.score ?? 0;
  const aqCom = aq50.subscales.find((s) => s.id === 'comunicacion')?.score ?? 0;
  const lowRepetitive =
    (!rbq2a.completed || !rbq2a.exceedsCutoff) &&
    (!raadsr.completed ||
      ((raadsr.subscales.find((s) => s.id === 'sensoriomotor')?.score ?? 0) < 16 &&
        (raadsr.subscales.find((s) => s.id === 'intereses')?.score ?? 0) < 15));

  if (lsassr.completed && lsassr.rawScore >= 60 && (aqSocial >= 6 || aqCom >= 6) && lowRepetitive) {
    hypotheses.push({
      id: 'diferencial_ansiedad_social_tea',
      title: 'Diagnóstico diferencial: Ansiedad Social generalizada vs. TEA',
      confidenceLabel: 'Consideración diferencial',
      supportingEvidence: [
        `LSAS-SR = ${lsassr.rawScore}/144 (≥ 60)`,
        `AQ-50 Social=${aqSocial}/10, Comunicación=${aqCom}/10`,
        'Baja elevación sensoriomotora/repetitiva',
      ],
      clinicalInterpretation:
        'La evitación y el malestar en situaciones sociales son muy marcados, mientras que los marcadores sensoriomotores y de conductas repetitivas aparecen bajos.',
      suggestedInterviewFocus:
        'Diferenciar si las dificultades sociales se deben al temor a la evaluación negativa y rechazo (fobia social) o a una dificultad primaria en cognición social/pragmática desde la infancia.',
    });
  }

  // 5. Diferencial TOC vs. Conductas Repetitivas TEA
  if (ocir.completed && ocir.exceedsCutoff && rbq2a.completed && rbq2a.exceedsCutoff) {
    hypotheses.push({
      id: 'diferencial_toc_rrb',
      title: 'Diagnóstico diferencial: TOC vs. Conductas repetitivas e invarianza del TEA',
      confidenceLabel: 'Consideración diferencial',
      supportingEvidence: [
        `OCI-R = ${ocir.rawScore}/72`,
        `RBQ-2A media = ${rbq2a.rawScore.toFixed(2)}/3.00`,
      ],
      clinicalInterpretation:
        'Se superponen puntajes altos de orden, comprobación o pensamiento repetitivo con conductas motoras repetitivas e insistencia en la invarianza.',
      suggestedInterviewFocus:
        'Explorar si los rituales buscan neutralizar pensamientos intrusivos egodistónicos generadores de angustia (TOC) o si cumplen una función autorregulatoria, sensorial o de interés genuino (TEA).',
    });
  }

  // 6. Diferencial TEPT Complejo vs. TLP / Trauma en neurodivergencia
  const itqShevlin = itq.subscales.find((s) => s.id === 'shevlin_2025')?.score ?? 0;
  const itqStd = itq.subscales.find((s) => s.id === 'cie11_std')?.score ?? 0;
  const pidNegAff = pid5.subscales.find((s) => s.id === 'afectividad_negativa')?.score ?? 0;

  if ((itqShevlin >= 1 || itqStd >= 1) && (msibpd.exceedsCutoff || pidNegAff >= 3.36)) {
    const ev: string[] = [];
    ev.push(`ITQ (${itqShevlin === 2 || itqStd === 2 ? 'TEPT Complejo' : 'TEPT'})`);
    if (msibpd.completed) ev.push(`MSI-BPD = ${msibpd.rawScore}/10`);
    if (pid5.completed) ev.push(`PID-5 Afectividad Negativa = ${pidNegAff.toFixed(2)}/5.00`);
    hypotheses.push({
      id: 'diferencial_teptc_tlp',
      title: 'Superposición TEPT / TEPT Complejo, desregulación emocional y rasgos límite',
      confidenceLabel: 'Consideración diferencial',
      supportingEvidence: ev,
      clinicalInterpretation:
        'La desregulación afectiva, el autoconcepto negativo y las dificultades interpersonales pueden responder a trauma relacional complejo, a un trastorno límite de la personalidad o al impacto traumático crónico de una neurodivergencia no diagnosticada.',
      suggestedInterviewFocus:
        'Evaluar historia de trauma interpersonal, estabilidad identitaria, miedo al abandono vs. sobrecarga sensorial/social y curso longitudinal de los síntomas.',
    });
  }

  // 7. Modulación por malestar emocional agudo
  if (
    (phq9.completed && phq9.rawScore >= 15) ||
    (gad7.completed && gad7.rawScore >= 15)
  ) {
    const ev: string[] = [];
    if (phq9.completed && phq9.rawScore >= 15) ev.push(`PHQ-9 = ${phq9.rawScore}/27`);
    if (gad7.completed && gad7.rawScore >= 15) ev.push(`GAD-7 = ${gad7.rawScore}/21`);
    hypotheses.push({
      id: 'modulacion_malestar_agudo',
      title: 'Modulación por sintomatología afectiva o ansiosa severa actual',
      confidenceLabel: 'Consideración diferencial',
      supportingEvidence: ev,
      clinicalInterpretation:
        'Los niveles severos de depresión o ansiedad reciente pueden amplificar temporalmente el deterioro funcional (WFIRS-S), el aislamiento social y la percepción de disfunción ejecutiva.',
      suggestedInterviewFocus:
        'Establecer una línea de base previa al episodio actual (infancia y períodos de estabilidad) y priorizar el abordaje clínico del malestar afectivo vigente.',
    });
  }

  return hypotheses;
}

export function buildPatientOrientativeSummary(
  scales: Record<ScoredScaleId, ScaleScoreResult>,
  hasCriticalSafetyAlert: boolean
): BatteryEvaluationReport['patientOrientativeSummary'] {
  const keyThemes: string[] = [];

  const teaHigh =
    (scales.aq50.completed && scales.aq50.exceedsCutoff) ||
    (scales.raadsr.completed && scales.raadsr.exceedsCutoff) ||
    (scales.gqasc.completed && scales.gqasc.exceedsCutoff) ||
    (scales.eq60.completed && scales.eq60.exceedsCutoff);

  if (teaHigh) {
    keyThemes.push(
      'Se registran indicadores relevantes en áreas vinculadas con el estilo de comunicación social, procesamiento sensorial o preferencias de rutina (espectro autista).'
    );
  }
  if (scales.catq.completed && scales.catq.exceedsCutoff) {
    keyThemes.push(
      'Se observa un esfuerzo marcado por adaptar o disimular conductas en entornos sociales (camuflaje), lo cual suele asociarse con cansancio social.'
    );
  }
  if (
    (scales.asrs.completed && scales.asrs.exceedsCutoff) ||
    (scales.wurs25.completed && scales.wurs25.exceedsCutoff)
  ) {
    keyThemes.push(
      'Aparecen indicadores vinculados con la atención sostenida, la organización o la inquietud/impulsividad que vale la pena explorar en entrevista.'
    );
  }
  if (
    (scales.gad7.completed && scales.gad7.exceedsCutoff) ||
    (scales.phq9.completed && scales.phq9.exceedsCutoff) ||
    (scales.lsassr.completed && scales.lsassr.rawScore >= 50)
  ) {
    keyThemes.push(
      'Se detecta un nivel significativo de malestar emocional, ansiedad o exigencia en situaciones sociales en las últimas semanas.'
    );
  }
  if (scales.ocir.completed && scales.ocir.exceedsCutoff) {
    keyThemes.push(
      'Se identifican pensamientos intrusivos o necesidades de orden/comprobación que generan malestar.'
    );
  }
  if (scales.itq.completed && scales.itq.exceedsCutoff) {
    keyThemes.push(
      'Persiste impacto emocional asociado a experiencias estresantes o traumáticas previas.'
    );
  }

  if (keyThemes.length === 0) {
    keyThemes.push(
      'En los cuestionarios completados no se superaron los umbrales elevados principales, aunque sus respuestas individuales brindan información valiosa sobre su funcionamiento.'
    );
  }

  return {
    headline: hasCriticalSafetyAlert
      ? 'Gracias por completar la evaluación. Algunas respuestas indican malestar importante que merece acompañamiento cercano.'
      : 'Gracias por completar la batería orientativa.',
    keyThemes,
    closingNote:
      'Este resumen es exclusivamente orientativo y no constituye un diagnóstico médico ni psicológico. El análisis técnico completo y la devolución personalizada serán realizados en persona por un/a psicólogo/a matriculado/a.',
  };
}
