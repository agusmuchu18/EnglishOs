import { recommendSession } from '../../adaptive/recommender.js';
import { progressBar } from '../../components/html.js';
import { grammarCatalog } from '../../data/grammarCatalog.js';
import { buildDailyQueue } from '../../scheduler/sm2v1.js';

export function renderHome(state) {
  const queue = buildDailyQueue(state.cards, { newLimit: state.profile.newLimit, reviewLimit: state.profile.reviewLimit });
  const recommendation = recommendSession({ cards: state.cards, errors: state.errors, goals: state.goals, interests: state.interests });
  const today = state.dailyStats[state.dailyStats.length - 1] ?? { minutes: 0, reviews: 0 };
  const dailyProgress = Math.min(100, Math.round((today.minutes / state.profile.dailyMinutes) * 100));
  const completed = state.completedTopics.length;
  const weekly = state.dailyStats.slice(-7);

  return `<main id="main-content" class="page stack">
    <section class="hero">
      <span class="eyebrow">Plan de hoy</span>
      <h1>Volvé justo a tiempo.</h1>
      <p>${queue.length ? `Tenés ${queue.length} tarjetas listas. Después, una práctica breve de ${state.goals.activeSkill}.` : 'Tus repasos están al día. Elegí una habilidad o descubrí una lección nueva.'}</p>
      <div class="hero-actions">
        <a class="button button-primary" href="#/study">Continuar · ${Math.max(5, Math.min(queue.length, 20))} tarjetas</a>
        <a class="button button-ghost" href="#/practice">Sesión de 5 min</a>
      </div>
    </section>

    <section class="grid grid-4" aria-label="Resumen diario">
      <article class="metric"><span class="label">Repasos pendientes</span><span class="value">${queue.length}</span><span class="status-pill" data-tone="${queue.length > 10 ? 'warning' : 'success'}">${queue.length > 10 ? 'Prioridad alta' : 'Buen ritmo'}</span></article>
      <article class="metric"><span class="label">Racha actual</span><span class="value">${state.streak}<small> días</small></span><span class="status-pill" data-tone="success">Constancia real</span></article>
      <article class="metric"><span class="label">Objetivo de hoy</span><span class="value">${today.minutes}<small>/${state.profile.dailyMinutes}m</small></span>${progressBar(dailyProgress, 'Completado')}</article>
      <article class="metric"><span class="label">Gramática</span><span class="value">${completed}<small>/${grammarCatalog.length}</small></span>${progressBar(Math.round((completed / grammarCatalog.length) * 100), 'Temas')}</article>
    </section>

    <section class="recommendation">
      <div><span class="eyebrow">Recomendado para vos</span><strong>${recommendation.title}</strong><p class="muted">${recommendation.reason}</p></div>
      <a class="button button-secondary" href="${recommendation.route}">Empezar</a>
    </section>

    <section>
      <div class="section-heading"><div><span class="eyebrow">Esta semana</span><h2>Tu ritmo, sin ruido</h2></div><a href="#/progress">Ver progreso</a></div>
      <div class="panel">
        <div class="chart-bars" role="img" aria-label="Minutos de estudio durante los últimos siete días">
          ${weekly.map((day) => `<div class="chart-bar"><span style="height:${Math.max(8, Math.min(100, day.minutes * 3))}%"></span><small>${new Date(`${day.date}T12:00:00`).toLocaleDateString('es', { weekday: 'short' }).slice(0, 2)}</small></div>`).join('')}
        </div>
      </div>
    </section>
  </main>`;
}
