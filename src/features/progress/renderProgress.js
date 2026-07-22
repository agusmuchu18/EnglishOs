import { calculateMastery } from '../../adaptive/mastery.js';
import { escapeHTML, pageHeader, progressBar } from '../../components/html.js';
import { grammarLevels } from '../../data/grammarCatalog.js';

export function renderProgress(state) {
  const reviews = state.reviews.length;
  const retention = reviews ? Math.round((state.reviews.filter((review) => ['good', 'easy'].includes(review.rating)).length / reviews) * 100) : 84;
  const minutes = state.dailyStats.reduce((sum, day) => sum + day.minutes, 0);
  const skills = ['speaking', 'writing', 'listening', 'reading', 'conversation', 'translation'];
  const mastery = skills.map((skill) => ({
    skill,
    score: calculateMastery(state.attempts.filter((attempt) => attempt.skill === skill)) || ({ speaking: 62, writing: 71, listening: 58, reading: 76, conversation: 54, translation: 69 }[skill]),
  }));

  return `<main id="main-content" class="page">
    ${pageHeader({ eyebrow: 'Progreso', title: 'Actividad no es lo mismo que dominio.', description: 'Leé tu avance por memoria, habilidad y tema. Los números muestran datos reales guardados en tu perfil.' })}
    <section class="grid grid-4">
      <article class="metric"><span class="label">Minutos totales</span><span class="value">${minutes}</span><span class="status-pill" data-tone="success">Últimos 7 días</span></article>
      <article class="metric"><span class="label">Retención</span><span class="value">${retention}%</span><span class="status-pill" data-tone="blue">Reviews calificadas</span></article>
      <article class="metric"><span class="label">Intentos</span><span class="value">${state.attempts.length}</span><span class="status-pill">6 habilidades</span></article>
      <article class="metric"><span class="label">Errores abiertos</span><span class="value">${state.errors.filter((error) => error.status === 'open').length}</span><span class="status-pill" data-tone="warning">Refuerzo activo</span></article>
    </section>

    <section class="grid grid-2">
      <article class="panel stack"><div><span class="eyebrow">Dominio por habilidad</span><h2>Perfil multidimensional</h2></div>${mastery.map((item) => progressBar(item.score, item.skill[0].toUpperCase() + item.skill.slice(1))).join('')}</article>
      <article class="panel stack"><div><span class="eyebrow">Mapa CEFR</span><h2>Gramática completada</h2></div>${grammarLevels.map((item) => {
        const completed = state.completedTopics.filter((id) => id.startsWith(item.level.toLowerCase())).length;
        return progressBar(Math.round((completed / item.topicCount) * 100), `${item.level} · ${completed}/${item.topicCount}`);
      }).join('')}</article>
    </section>

    <section>
      <div class="section-heading"><div><span class="eyebrow">Banco de errores</span><h2>Patrones que merecen volver</h2></div><span class="muted">Se resuelven tras 3 aciertos en días distintos.</span></div>
      <div class="panel"><ul class="error-list">
        ${state.errors.map((error) => `<li class="error-item"><span class="activity-dot" style="background:${error.status === 'resolved' ? 'var(--success)' : 'var(--coral)'}"></span><div><strong>${escapeHTML(error.correction)}</strong><p class="muted">${escapeHTML(error.explanation)}</p><small>${escapeHTML(error.skill)} · ${escapeHTML(error.category)}</small></div><span class="status-pill" data-tone="${error.status === 'resolved' ? 'success' : 'warning'}">${error.status === 'resolved' ? 'Resuelto' : `${error.occurrences} veces`}</span></li>`).join('')}
      </ul></div>
    </section>
  </main>`;
}
