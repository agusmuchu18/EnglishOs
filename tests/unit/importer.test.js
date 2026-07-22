import { describe, expect, it } from 'vitest';
import { exportDeck, resolveDuplicates, validateImport } from '../../src/features/import/importer.js';

const payload = {
  schema_version: '1.0',
  deck: { name: 'Test deck', description: 'Fixture' },
  cards: [{ external_id: 'one', type: 'word', front: 'reliable', back: 'confiable', cefr_level: 'B1', tags: ['work'] }],
};

describe('importador JSON', () => {
  it('valida el contrato y normaliza tarjetas', () => {
    const result = validateImport(payload);
    expect(result.valid).toBe(true);
    expect(result.rows[0]).toMatchObject({ externalId: 'one', type: 'word', state: 'new', ease: 2.5 });
  });

  it('informa ruta y solución para un JSON inválido', () => {
    const result = validateImport({ schema_version: '2.0', deck: {}, cards: [{}] });
    expect(result.valid).toBe(false);
    expect(result.errors.length).toBeGreaterThan(0);
    expect(result.errors[0]).toHaveProperty('suggestion');
  });

  it('resuelve external_id de forma idempotente', () => {
    const existing = [{ id: 'saved', externalId: 'one', front: 'old', back: 'viejo' }];
    const result = validateImport(payload, existing);
    expect(result.duplicates).toHaveLength(1);
    expect(resolveDuplicates(result, existing, 'omit')).toHaveLength(0);
    expect(resolveDuplicates(result, existing, 'update')[0].id).toBe('saved');
  });

  it('conserva significado en round-trip', () => {
    const result = validateImport(payload);
    const cards = result.rows.map((card) => ({ ...card, deckId: 'deck' }));
    const exported = exportDeck({ id: 'deck', name: 'Test deck', description: 'Fixture' }, cards);
    const reimported = validateImport(exported);
    expect(reimported.valid).toBe(true);
    expect(reimported.rows[0]).toMatchObject({ front: 'reliable', back: 'confiable', cefr: 'B1' });
  });
});
