import { SchedulerStrategy } from './SchedulerStrategy.js';

export const RATINGS = ['again', 'hard', 'good', 'easy'];
export const STATES = ['new', 'learning', 'review', 'relearning', 'suspended'];

const DAY_MS = 86_400_000;
const MINUTE_MS = 60_000;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function addMilliseconds(date, milliseconds) {
  return new Date(new Date(date).getTime() + milliseconds).toISOString();
}

function normalizedSchedule(schedule = {}) {
  return {
    state: schedule.state ?? 'new',
    dueAt: schedule.dueAt ?? null,
    intervalDays: schedule.intervalDays ?? 0,
    ease: schedule.ease ?? 2.5,
    reps: schedule.reps ?? 0,
    lapses: schedule.lapses ?? 0,
    schedulerVersion: 'sm2-v1',
  };
}

export class Sm2V1Scheduler extends SchedulerStrategy {
  constructor() {
    super('sm2-v1');
  }

  review(input, rating, reviewedAt = new Date()) {
    if (!RATINGS.includes(rating)) throw new TypeError(`Rating inválido: ${rating}`);
    const schedule = normalizedSchedule(input);
    if (schedule.state === 'suspended') return { ...schedule, reviewedAt: new Date(reviewedAt).toISOString() };

    let { state, intervalDays, ease, reps, lapses } = schedule;
    reps += 1;
    if (rating === 'again') ease -= 0.2;
    if (rating === 'hard') ease -= 0.15;
    if (rating === 'easy') ease += 0.15;
    ease = clamp(Number(ease.toFixed(2)), 1.3, 3);

    let dueAt;
    if (state === 'new' || state === 'learning') {
      if (rating === 'again') {
        state = 'learning';
        intervalDays = 0;
        dueAt = addMilliseconds(reviewedAt, MINUTE_MS);
      } else if (rating === 'hard') {
        state = 'learning';
        intervalDays = 0;
        dueAt = addMilliseconds(reviewedAt, 6 * MINUTE_MS);
      } else if (rating === 'good') {
        if (state === 'new') {
          state = 'learning';
          intervalDays = 0;
          dueAt = addMilliseconds(reviewedAt, 10 * MINUTE_MS);
        } else {
          state = 'review';
          intervalDays = 1;
          dueAt = addMilliseconds(reviewedAt, DAY_MS);
        }
      } else {
        state = 'review';
        intervalDays = 4;
        dueAt = addMilliseconds(reviewedAt, 4 * DAY_MS);
      }
    } else if (state === 'relearning') {
      if (rating === 'again') {
        intervalDays = 0;
        dueAt = addMilliseconds(reviewedAt, 10 * MINUTE_MS);
      } else {
        state = 'review';
        intervalDays = rating === 'easy' ? Math.max(4, schedule.intervalDays || 1) : Math.max(1, schedule.intervalDays || 1);
        dueAt = addMilliseconds(reviewedAt, intervalDays * DAY_MS);
      }
    } else if (rating === 'again') {
      state = 'relearning';
      lapses += 1;
      intervalDays = 0;
      dueAt = addMilliseconds(reviewedAt, 10 * MINUTE_MS);
    } else {
      const current = Math.max(1, intervalDays);
      if (rating === 'hard') intervalDays = Math.max(1, Math.round(current * 1.2));
      if (rating === 'good') intervalDays = Math.max(1, Math.round(current * ease));
      if (rating === 'easy') intervalDays = Math.max(4, Math.round(current * ease * 1.3));
      state = 'review';
      dueAt = addMilliseconds(reviewedAt, intervalDays * DAY_MS);
    }

    return {
      ...schedule,
      state,
      dueAt,
      intervalDays,
      ease,
      reps,
      lapses,
      lastRating: rating,
      reviewedAt: new Date(reviewedAt).toISOString(),
      schedulerVersion: this.version,
    };
  }
}

export const sm2v1 = new Sm2V1Scheduler();

export function buildDailyQueue(cards, { newLimit = 10, reviewLimit = 100, now = new Date() } = {}) {
  const due = cards
    .filter((card) => card.state !== 'new' && card.state !== 'suspended' && card.dueAt && new Date(card.dueAt) <= now)
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  const difficult = cards.filter((card) => card.state === 'difficult' && !due.some((item) => item.id === card.id));
  const fresh = cards.filter((card) => card.state === 'new').slice(0, newLimit);
  return [...due, ...difficult].slice(0, reviewLimit).concat(fresh);
}
