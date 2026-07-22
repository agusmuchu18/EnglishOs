import { escapeHTML, pageHeader, progressBar } from '../../components/html.js';
import { grammarLevels, topicsForLevel } from '../../data/grammarCatalog.js';

export function renderLearn(state, query) {
  const selected = (query.get('level') || state.profile.level || 'A1').toUpperCase();
  const validLevel = grammarLevels.some((item) => item.level === selected) ? selected : 'A1';
  const topics = topicsForLevel(validLevel);
  const completedForLevel = topics.filter((topic) => state.completedTopics.includes(topic.id)).length;
  return `<main id="main-content" class="page">
    ${pageHeader({ eyebrow: 'Aprender', title: 'Gramática con mapa, no laberinto.', description: 'Explorá los 72 temas A1–C2 en el orden que te sirva. Cada lección conecta forma, uso, contraste y práctica.' })}
    <section class="panel stack">
      <div class="cefr-map" aria-label="Niveles CEFR">
        ${grammarLevels.map((item) => {
          const count = state.completedTopics.filter((id) => id.startsWith(item.level.toLowerCase())).length;
          const active = item.level === validLevel;
          return `<a class="cefr-level" href="#/learn?level=${item.level}" ${active ? 'aria-current="page"' : ''} style="${active ? 'background:var(--ink);color:var(--surface)' : ''}">
            ${item.level}<span style="height:${Math.max(4, Math.round((count / item.topicCount) * 86))}px"></span>
          </a>`;
        }).join('')}
      </div>
      ${progressBar(Math.round((completedForLevel / topics.length) * 100), `${validLevel}: ${completedForLevel} de ${topics.length} temas`) }
    </section>

    <div class="section-heading"><div><span class="eyebrow">Nivel ${validLevel}</span><h2>${grammarLevels.find((item) => item.level === validLevel).name}</h2><p class="muted">${grammarLevels.find((item) => item.level === validLevel).description}</p></div></div>
    <section class="grid grid-3">
      ${topics.map((topic) => `<article class="lesson-card">
        <div class="spread"><span class="tag">${topic.level}.${topic.order}</span>${state.completedTopics.includes(topic.id) ? '<span class="status-pill" data-tone="success">Completado</span>' : `<span class="muted">${topic.estimatedMinutes} min</span>`}</div>
        <div><h3>${escapeHTML(topic.title)}</h3><p class="muted">${escapeHTML(topic.objective)}</p></div>
        <button class="button button-secondary button-small" type="button" data-action="open-topic" data-id="${topic.id}">Ver lección</button>
      </article>`).join('')}
    </section>
  </main>`;
}

export function topicDialog(topic, completed = false) {
  return `<dialog class="dialog" id="topic-dialog">
    <article class="dialog-content stack">
      <header class="dialog-header"><div><span class="eyebrow">${topic.level} · Tema ${topic.order}</span><h2>${escapeHTML(topic.title)}</h2></div><button class="icon-button" type="button" data-action="close-dialog" aria-label="Cerrar">×</button></header>
      <p>${escapeHTML(topic.explanation)}</p>
      <section class="panel"><strong>Fórmula</strong><p><code>${escapeHTML(topic.formula)}</code></p><p class="muted">${escapeHTML(topic.usage)}</p></section>
      <section><h3>Ejemplos</h3><ul class="activity-list">
        <li class="activity-item"><span class="activity-dot"></span><span>${escapeHTML(topic.examples.affirmative)}</span><span class="tag">+</span></li>
        <li class="activity-item"><span class="activity-dot" style="background:var(--coral)"></span><span>${escapeHTML(topic.examples.negative)}</span><span class="tag">−</span></li>
        <li class="activity-item"><span class="activity-dot" style="background:var(--blue)"></span><span>${escapeHTML(topic.examples.question)}</span><span class="tag">?</span></li>
      </ul></section>
      <section class="panel"><h3>Práctica</h3><p>${escapeHTML(topic.exercise.prompt)}</p><details><summary>Ver una respuesta posible</summary><p>${escapeHTML(topic.exercise.answer)}</p></details></section>
      <section class="grid grid-2"><div><h3>Error típico</h3><p class="muted">${escapeHTML(topic.commonError)}</p></div><div><h3>Contraste</h3><p class="muted">${escapeHTML(topic.contrast)}</p></div></section>
      <button class="button button-primary" type="button" data-action="complete-topic" data-id="${topic.id}">${completed ? 'Marcar como pendiente' : 'Completar tema'}</button>
    </article>
  </dialog>`;
}
