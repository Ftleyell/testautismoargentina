import { describe, expect, it } from 'vitest';
import {
  buildExportFilename,
  parseSessionFromJson,
  serializeSessionToJson,
} from '../../core/storage/jsonCodec';
import { createEmptySession } from '../fixtures';

describe('.autisimo.json Codec & Zod Validation', () => {
  it('round-trips a full session cleanly', () => {
    const session = createEmptySession();
    session.answers.gad7 = { gad7_1: 2, gad7_2: 1 };
    const json = serializeSessionToJson(session);
    const parsed = parseSessionFromJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.session.sessionId).toBe(session.sessionId);
      expect(parsed.session.answers.gad7['gad7_1']).toBe(2);
    }
  });

  it('rejects malformed JSON and invalid schema versions with friendly ES-AR messages', () => {
    const badJson = parseSessionFromJson('{not-json');
    expect(badJson.ok).toBe(false);
    if (!badJson.ok) expect(badJson.error).toContain('JSON válido');

    const badSchema = parseSessionFromJson(JSON.stringify({ schemaVersion: 99 }));
    expect(badSchema.ok).toBe(false);
    if (!badSchema.ok) expect(badSchema.error).toContain('esquema');
  });

  it('generates safe .autisimo.json filenames', () => {
    const name = buildExportFilename('María José Pérez');
    expect(name).toMatch(/^maría-josé-pérez_\d{4}-\d{2}-\d{2}\.autisimo\.json$/);
  });
});
