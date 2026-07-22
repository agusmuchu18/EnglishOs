import { cardSeed, deckSeed, initialErrors } from '../data/demoData.js';
import { grammarCatalog } from '../data/grammarCatalog.js';
import { createId } from '../utils/id.js';
import { toLocalDateKey } from '../utils/date.js';

const STORAGE_KEY = 'english-os-state-v1';

function seedState() {
  return {
    version: 1,
    profile: { id: 'local-user', name: 'Agustín', level: 'B1', timezone: Intl.DateTimeFormat().resolvedOptions().timeZone, dailyMinutes: 20, newLimit: 10, reviewLimit: 100, correctionMode: 'expanded', onboardingComplete: true },
    goals: { activeSkill: 'speaking', objective: 'conversation', dailyMinutes: 20 },
    interests: ['tecnología', 'viajes', 'fitness'],
    decks: deckSeed,
    cards: cardSeed,
    reviews: [],
    sessions: [],
    attempts: [],
    errors: initialErrors,
    completedTopics: [grammarCatalog[0].id, grammarCatalog[1].id, grammarCatalog[5].id],
    streak: 6,
    dailyStats: [
      { date: '2026-07-15', minutes: 12, reviews: 18 },
      { date: '2026-07-16', minutes: 24, reviews: 31 },
      { date: '2026-07-17', minutes: 16, reviews: 20 },
      { date: '2026-07-18', minutes: 28, reviews: 38 },
      { date: '2026-07-19', minutes: 9, reviews: 12 },
      { date: '2026-07-20', minutes: 22, reviews: 27 },
      { date: toLocalDateKey(), minutes: 8, reviews: 6 },
    ],
    settings: { theme: 'system', reducedMotion: false, simpleRatings: false, notifications: false },
  };
}

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (stored?.version === 1) return { ...seedState(), ...stored };
  } catch {
    // A corrupted local snapshot is recoverable; use a deterministic seed.
  }
  return seedState();
}

class AppStore extends EventTarget {
  constructor() {
    super();
    this.state = loadState();
  }

  get snapshot() {
    return structuredClone(this.state);
  }

  update(recipe, event = 'change') {
    const next = structuredClone(this.state);
    recipe(next);
    this.state = next;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    this.dispatchEvent(new CustomEvent(event, { detail: this.snapshot }));
    return this.snapshot;
  }

  reset() {
    this.state = seedState();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.dispatchEvent(new CustomEvent('change', { detail: this.snapshot }));
  }

  replace(snapshot) {
    if (!snapshot || snapshot.version !== 1) throw new Error('La copia sincronizada usa una versión incompatible.');
    this.state = { ...seedState(), ...structuredClone(snapshot) };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    this.dispatchEvent(new CustomEvent('change', { detail: this.snapshot }));
    return this.snapshot;
  }

  addDeck(input) {
    const deck = { id: createId('deck'), color: '#275be8', visibility: 'private', archivedAt: null, ...input };
    this.update((state) => state.decks.push(deck));
    return deck;
  }

  addCard(input) {
    const card = { id: createId('card'), type: 'word', front: '', back: '', state: 'new', dueAt: null, intervalDays: 0, ease: 2.5, reps: 0, lapses: 0, tags: [], ...input };
    this.update((state) => state.cards.push(card));
    return card;
  }

  updateCard(id, patch) {
    this.update((state) => {
      const index = state.cards.findIndex((card) => card.id === id);
      if (index >= 0) state.cards[index] = { ...state.cards[index], ...patch, updatedAt: new Date().toISOString() };
    });
  }

  addReview(review) {
    this.update((state) => {
      state.reviews.push(review);
      const index = state.cards.findIndex((card) => card.id === review.cardId);
      if (index >= 0) state.cards[index] = { ...state.cards[index], ...review.after };
      const today = toLocalDateKey(review.reviewedAt);
      const stats = state.dailyStats.find((item) => item.date === today);
      if (stats) stats.reviews += 1;
      else state.dailyStats.push({ date: today, minutes: 0, reviews: 1 });
    });
  }

  addAttempt(attempt) {
    this.update((state) => state.attempts.push({ id: createId('attempt'), createdAt: new Date().toISOString(), ...attempt }));
  }
}

export const appStore = new AppStore();

