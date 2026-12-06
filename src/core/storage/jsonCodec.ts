import { EvaluationSessionSchema } from '../schema';
import type { EvaluationSession } from '../types';

export interface JsonImportResult {
  ok: true;
  session: EvaluationSession;
}

export interface JsonImportError {
  ok: false;
  error: string;
}

export function serializeSessionToJson(session: EvaluationSession): string {
  return JSON.stringify(session, null, 2);
}

export function parseSessionFromJson(
  rawText: string
): JsonImportResult | JsonImportError {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return {
      ok: false,
      error:
        'El archivo seleccionado no contiene un formato JSON válido. Verifique que sea un archivo .autisimo.json sin modificaciones manuales.',
    };
  }

  const result = EvaluationSessionSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const path = firstIssue?.path.join('.') || 'raíz';
    return {
      ok: false,
      error: `El archivo no coincide con el esquema esperado de la suite (campo "${path}": ${firstIssue?.message ?? 'estructura inválida'}).`,
    };
  }

  return {
    ok: true,
    session: result.data,
  };
}

export function buildExportFilename(alias: string): string {
  const safeAlias =
    alias
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñ_-]+/gi, '-')
      .replace(/^-+|-+$/g, '') || 'evaluacion';
  const datePart = new Date().toISOString().slice(0, 10);
  return `${safeAlias}_${datePart}.autisimo.json`;
}
