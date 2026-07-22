import { escapeHTML, progressBar } from '../../components/html.js';
import { buildDailyQueue } from '../../scheduler/sm2v1.js';

export function getStudyQueue(state) {
  return buildDailyQueue(state.cards, { newLimit: state.profile.newLimit, reviewLimit: state.profile.reviewLimit });
}

export function renderStudy(state, session) {
  const queue = session?.queue ?? getStudyQueue(state);
  const index = session?.index ?? 0;
  if (!queue.length || index >= queue.length) return renderStudySummary(session);
  const card = queue[index];
  const revealed = session?.revealed ?? false;
  const progress = Math.round((index / queue.length) * 100);
  return `<main id="main-content" class="page study-wrap">
    <div class="spread"><a href="#/home">← Salir</a><span class="status-pill" data-tone="blue">${index + 1} / ${queue.length}</span></div>
    <div style="margin:1rem 0">${progressBar(progress, 'Sesión')}</div>
    <article class="study-card" aria-live="polite">
      <span class="eyebrow">${escapeHTML(card.type.replaceAll('_', ' '))} · ${escapeHTML(card.cefr ?? 'Personal')}</span>
      <h1>${escapeHTML(card.front)}</h1>
      ${revealed ? `<div class="study-answer"><h2>${escapeHTML(card.back)}</h2>${card.definition ? `<p>${escapeHTML(card.definition)}</p>` : ''}${card.example ? `<p class="muted">“${escapeHTML(card.example)}”</p>` : ''}</div>` : '<p class="muted">Pensá la respuesta antes de revelar.</p>'}
    </article>
    ${revealed ? `<div class="rating-grid" aria-label="Calificar respuesta">
      <button class="rating-button" data-action="rate-card" data-rating="again" type="button">Otra vez<small> · 10 min</small></button>
      <button class="rating-button" data-action="rate-card" data-rating="hard" type="button">Difícil</button>
      <button class="rating-button" data-action="rate-card" data-rating="good" type="button">Bien</button>
      <button class="rating-button" data-action="rate-card" data-rating="easy" type="button">Fácil</button>
    </div>` : '<button class="button button-primary" style="width:100%;margin-top:1rem" type="button" data-action="reveal-card">Revelar respuesta</button>'}
    ${session?.history?.length ? '<button class="button button-secondary button-small" style="margin-top:1rem" type="button" data-action="undo-review">Deshacer última</button>' : ''}
  </main>`;
}

function renderStudySummary(session) {
  const count = session?.history?.length ?? 0;
  const minutes = Math.max(1, Math.round(((Date.now() - (session?.startedAt ?? Date.now())) / 60_000) * 10) / 10);
  return `<main id="main-content" class="page study-wrap"><section class="hero"><span class="eyebrow">Sesión completa</span><h1>Buen trabajo. Ahora dejá que el tiempo haga su parte.</h1><p>Repasaste ${count} tarjetas en ${minutes} min. Cada próxima fecha ya quedó calculada.</p><div class="hero-actions"><a class="button button-primary" href="#/home">Volver a Inicio</a><a class="button button-ghost" href="#/progress">Ver progreso</a></div></section></main>`;
}
