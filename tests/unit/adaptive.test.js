import { describe, expect, it } from 'vitest';
import { calculateMastery, errorStatus } from '../../src/adaptive/mastery.js';
import { recommendSession } from '../../src/adaptive/recommender.js';

describe('adaptación', () => {
  it('calcula dominio con penalización por ayudas', () => {
    const plain = calculateMastery([{ score: 90, hintsUsed: 0, difficulty: 'medium', createdAt: '2026-07-20' }]);
    const helped = calculateMastery([{ score: 90, hintsUsed: 2, difficulty: 'medium', createdAt: '2026-07-20' }]);
    expect(plain).toBe(90);
    expect(helped).toBeLessThan(plain);
  });

  it('resuelve un error solo tras tres días correctos y lo reabre ante recaída', () => {
    const correct = ['2026-07-18', '2026-07-19', '2026-07-20'].map((date) => ({ correct: true, createdAt: date }));
    expect(errorStatus(correct)).toBe('resolved');
    expect(errorStatus([...correct, { correct: false, createdAt: '2026-07-21' }])).toBe('open');
  });

  it('prioriza reviews antes de errores, objetivos e intereses', () => {
    const recommendation = recommendSession({
      cards: [{ dueAt: '2026-01-01', state: 'review' }],
      errors: [{ status: 'open', occurrences: 9 }],
      goals: { activeSkill: 'speaking' },
      now: new Date('2026-07-21'),
    });
    expect(recommendation.type).toBe('reviews');
  });
});
