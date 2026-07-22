import { escapeHTML, pageHeader } from '../../components/html.js';
import { skillModules } from '../../data/demoData.js';

export function renderPractice(state) {
  return `<main id="main-content" class="page">
    ${pageHeader({ eyebrow: 'Practicar', title: 'Usá el inglés, no solo lo reconozcas.', description: 'Tarjetas, producción y comprensión alimentan el mismo perfil de progreso y el mismo banco de errores.', actions: '<a class="button button-primary" href="#/study">Repasar tarjetas</a>' })}
    <section class="recommendation">
      <div><span class="eyebrow">Práctica mixta</span><strong>5 minutos · 4 actividades</strong><p class="muted">2 repasos, 1 error frecuente y 1 desafío de speaking.</p></div>
      <button class="button button-secondary" type="button" data-action="start-mixed">Empezar</button>
    </section>
    <div class="section-heading"><div><span class="eyebrow">Habilidades</span><h2>Elegí dónde poner el foco</h2></div><span class="status-pill" data-tone="blue">${state.attempts.length} intentos guardados</span></div>
    <section class="grid grid-3">
      ${skillModules.map((skill) => `<article class="skill-card">
        <div class="skill-icon" aria-hidden="true">${skill.icon}</div>
        <div><h3>${escapeHTML(skill.name)}</h3><p class="muted">${escapeHTML(skill.description)}</p></div>
        <button class="button button-secondary button-small" type="button" data-action="open-skill" data-id="${skill.id}">Ver 3 actividades</button>
      </article>`).join('')}
    </section>
  </main>`;
}

export function skillDialog(skill) {
  return `<dialog class="dialog" id="skill-dialog">
    <article class="dialog-content stack">
      <header class="dialog-header"><div><span class="eyebrow">${escapeHTML(skill.name)}</span><h2>Elegí una actividad</h2></div><button class="icon-button" type="button" data-action="close-dialog" aria-label="Cerrar">×</button></header>
      <ul class="activity-list">
        ${skill.activities.map((activity) => `<li class="activity-item"><span class="skill-icon" aria-hidden="true">${skill.icon}</span><div><strong>${escapeHTML(activity.title)}</strong><p class="muted">${escapeHTML(activity.prompt)}</p></div><button class="button button-secondary button-small" type="button" data-action="start-activity" data-skill="${skill.id}" data-id="${activity.id}">${activity.level}</button></li>`).join('')}
      </ul>
    </article>
  </dialog>`;
}

export function activityDialog(skill, activity) {
  const isSpeaking = skill.id === 'speaking' || skill.id === 'conversation';
  return `<dialog class="dialog" id="activity-dialog">
    <form class="dialog-content stack" data-form="activity" data-skill="${skill.id}" data-activity="${activity.id}">
      <header class="dialog-header"><div><span class="eyebrow">${escapeHTML(skill.name)} · ${activity.level}</span><h2>${escapeHTML(activity.title)}</h2></div><button class="icon-button" type="button" data-action="close-dialog" aria-label="Cerrar">×</button></header>
      <section class="panel"><p>${escapeHTML(activity.prompt)}</p></section>
      ${isSpeaking ? '<button class="button button-secondary" type="button" data-action="toggle-recording">◉ Grabar respuesta</button><p class="muted" id="recording-status">También podés responder por escrito.</p>' : ''}
      <div class="field"><label for="activity-response">Tu respuesta</label><textarea class="textarea" id="activity-response" name="response" minlength="2" required placeholder="Escribí o dictá tu respuesta…"></textarea></div>
      <div class="field"><label for="confidence">¿Cómo te sentiste?</label><select class="select" id="confidence" name="confidence"><option value="60">Necesité ayuda</option><option value="78" selected>Bastante bien</option><option value="92">Con confianza</option></select></div>
      <button class="button button-primary" type="submit">Guardar intento y ver feedback</button>
    </form>
  </dialog>`;
}
