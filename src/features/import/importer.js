import Ajv2020 from 'ajv/dist/2020.js';
import schema from '../../schemas/cards-v1.schema.json';
import { createId } from '../../utils/id.js';

const ajv = new Ajv2020({ allErrors: true, strict: false, formats: { uri: /^https?:\/\//i } });
const validate = ajv.compile(schema);

export function validateImport(payload, existingCards = []) {
  const valid = validate(payload);
  if (!valid) {
    return {
      valid: false,
      rows: [],
      errors: validate.errors.map((error) => ({
        path: error.instancePath || '/',
        message: error.message,
        suggestion: error.keyword === 'required' ? 'Agregá el campo obligatorio indicado.' : 'Corregí el valor y volvé a validar.',
      })),
      duplicates: [],
    };
  }

  const byExternalId = new Map(existingCards.filter((card) => card.externalId).map((card) => [card.externalId, card]));
  const duplicates = [];
  const rows = payload.cards.map((card, index) => {
    const existing = card.external_id ? byExternalId.get(card.external_id) : null;
    if (existing) duplicates.push({ index, externalId: card.external_id, existingId: existing.id });
    return {
      id: createId('card'),
      externalId: card.external_id ?? null,
      type: card.type,
      front: card.front.trim(),
      back: card.back.trim(),
      translation: card.translation?.trim() ?? '',
      definition: card.definition?.trim() ?? '',
      example: card.examples?.[0] ?? '',
      examples: card.examples ?? [],
      context: card.context ?? '',
      notes: card.notes ?? '',
      cefr: card.cefr_level ?? null,
      tags: [...new Set(card.tags ?? [])],
      media: card.media ?? [],
      state: 'new',
      dueAt: null,
      intervalDays: 0,
      ease: 2.5,
      reps: 0,
      lapses: 0,
      importIndex: index,
    };
  });

  return { valid: true, rows, errors: [], duplicates, deck: payload.deck };
}

export function resolveDuplicates(result, existingCards, strategy = 'omit') {
  const existingByExternalId = new Map(existingCards.filter((card) => card.externalId).map((card) => [card.externalId, card]));
  return result.rows.flatMap((card) => {
    const existing = card.externalId ? existingByExternalId.get(card.externalId) : null;
    if (!existing) return [card];
    if (strategy === 'omit') return [];
    if (strategy === 'update') return [{ ...existing, ...card, id: existing.id }];
    return [{ ...card, externalId: `${card.externalId}-copy-${Date.now()}` }];
  });
}

export function exportDeck(deck, cards, { includeLearning = false } = {}) {
  return {
    schema_version: '1.0',
    exported_at: new Date().toISOString(),
    deck: { name: deck.name, description: deck.description ?? '' },
    cards: cards
      .filter((card) => card.deckId === deck.id)
      .map((card) => ({
        external_id: card.externalId ?? card.id,
        type: card.type,
        front: card.front,
        back: card.back,
        translation: card.translation || undefined,
        definition: card.definition || undefined,
        examples: card.examples?.length ? card.examples : card.example ? [card.example] : undefined,
        cefr_level: card.cefr ?? null,
        tags: card.tags ?? [],
        ...(includeLearning
          ? { learning: { state: card.state, due_at: card.dueAt, interval_days: card.intervalDays, ease: card.ease, reps: card.reps, lapses: card.lapses } }
          : {}),
      })),
  };
}
