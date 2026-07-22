import { describe, expect, it } from 'vitest';
import { buildDailyQueue, sm2v1 } from '../../src/scheduler/sm2v1.js';

const reviewedAt = new Date('2026-07-21T12:00:00.000Z');

describe('sm2-v1', () => {
  it('usa los pasos iniciales exactos para una tarjeta nueva', () => {
    expect(sm2v1.review({ state: 'new' }, 'again', reviewedAt).dueAt).toBe('2026-07-21T12:01:00.000Z');
    expect(sm2v1.review({ state: 'new' }, 'good', reviewedAt).dueAt).toBe('2026-07-21T12:10:00.000Z');
    const easy = sm2v1.review({ state: 'new' }, 'easy', reviewedAt);
    expect(easy.state).toBe('review');
    expect(easy.intervalDays).toBe(4);
  });

  it('aplica multiplicadores, límites de ease y versión', () => {
    const base = { state: 'review', intervalDays: 10, ease: 2.5, reps: 4, lapses: 0 };
    expect(sm2v1.review(base, 'hard', reviewedAt)).toMatchObject({ intervalDays: 12, ease: 2.35, schedulerVersion: 'sm2-v1' });
    expect(sm2v1.review(base, 'good', reviewedAt).intervalDays).toBe(25);
    expect(sm2v1.review(base, 'easy', reviewedAt)).toMatchObject({ intervalDays: 34, ease: 2.65 });
    expect(sm2v1.review({ ...base, ease: 1.3 }, 'again', reviewedAt).ease).toBe(1.3);
  });

  it('envía un fallo de review a relearning durante diez minutos', () => {
    expect(sm2v1.review({ state: 'review', intervalDays: 8, lapses: 2 }, 'again', reviewedAt)).toMatchObject({
      state: 'relearning',
      intervalDays: 0,
      dueAt: '2026-07-21T12:10:00.000Z',
      lapses: 3,
    });
  });

  it('es determinista para las mismas entradas', () => {
    const input = { state: 'review', intervalDays: 7, ease: 2.45, reps: 3, lapses: 1 };
    expect(sm2v1.review(input, 'good', reviewedAt)).toEqual(sm2v1.review(input, 'good', reviewedAt));
  });

  it('prioriza vencidas, errores y nuevas', () => {
    const cards = [
      { id: 'new', state: 'new' },
      { id: 'future', state: 'review', dueAt: '2027-01-01T00:00:00Z' },
      { id: 'hard', state: 'difficult', dueAt: null },
      { id: 'due', state: 'review', dueAt: '2026-01-01T00:00:00Z' },
    ];
    expect(buildDailyQueue(cards, { now: reviewedAt }).map((card) => card.id)).toEqual(['due', 'hard', 'new']);
  });
});
