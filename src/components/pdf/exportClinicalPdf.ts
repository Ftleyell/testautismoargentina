import { createElement, type ReactElement } from 'react';
import { pdf, type DocumentProps } from '@react-pdf/renderer';
import type {
  BatteryEvaluationReport,
  EvaluationSession,
} from '../../core/types';
import { ClinicalReportPdf } from './ClinicalReportPdf';

export async function exportClinicalReportPdf(
  session: EvaluationSession,
  report: BatteryEvaluationReport,
  includeRawAppendix: boolean
): Promise<void> {
  const docElement = createElement(ClinicalReportPdf, {
    session,
    report,
    includeRawAppendix,
  }) as unknown as ReactElement<DocumentProps>;

  const blob = await pdf(docElement).toBlob();

  const safeAlias =
    session.intake.alias
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ_-]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'informe';
  const datePart = new Date().toISOString().slice(0, 10);

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${safeAlias}_informe-clinico_${datePart}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
