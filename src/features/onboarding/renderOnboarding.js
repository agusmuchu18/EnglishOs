import { escapeHTML, pageHeader } from '../../components/html.js';

const INTERESTS = ['tecnología', 'viajes', 'fitness', 'fútbol', 'trabajo', 'humor'];

export function renderOnboarding(state) {
  return `<main id="main-content" class="page">
    ${pageHeader({ eyebrow: 'Configuración inicial', title: 'Una rutina que se adapta a tu vida.', description: 'Elegí el foco, tus intereses y el tiempo disponible. Todo puede cambiarse después.' })}
    <form class="stack" data-form="onboarding" style="max-width:820px">
      <section class="panel stack"><div><span class="eyebrow">1 · Objetivo</span><h2>¿Para qué querés usar inglés?</h2></div><div class="field"><label for="goal-type">Objetivo principal</label><select class="select" id="goal-type" name="objective">${[['conversation', 'Conversación'], ['travel', 'Viajes'], ['work', 'Trabajo'], ['study', 'Estudio'], ['content', 'Contenido'], ['mixed', 'Combinación']].map(([value, label]) => `<option value="${value}" ${state.goals.objective === value ? 'selected' : ''}>${label}</option>`).join('')}</select></div></section>
      <section class="panel stack"><div><span class="eyebrow">2 · Intereses</span><h2>Ejemplos que te den ganas de seguir</h2></div><div class="grid grid-3">${INTERESTS.map((interest) => `<label class="panel cluster" style="padding:.8rem"><input type="checkbox" name="interests" value="${escapeHTML(interest)}" ${state.interests.includes(interest) ? 'checked' : ''} /> <span>${escapeHTML(interest)}</span></label>`).join('')}</div></section>
      <section class="panel stack"><div><span class="eyebrow">3 · Diagnóstico breve</span><h2>¿Dónde sentís que estás hoy?</h2></div><div class="grid grid-2"><div class="field"><label for="estimated-level">Nivel estimado</label><select class="select" id="estimated-level" name="level">${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((level) => `<option value="${level}" ${state.profile.level === level ? 'selected' : ''}>${level}</option>`).join('')}</select></div><div class="field"><label for="active-skill">Habilidad objetivo</label><select class="select" id="active-skill" name="activeSkill">${['speaking', 'writing', 'listening', 'reading', 'conversation', 'translation'].map((skill) => `<option value="${skill}" ${state.goals.activeSkill === skill ? 'selected' : ''}>${skill}</option>`).join('')}</select></div></div><p class="muted">Este autodiagnóstico inicia el perfil. Tus resultados reales lo ajustarán con el tiempo.</p></section>
      <section class="panel stack"><div><span class="eyebrow">4 · Rutina</span><h2>Elegí un mínimo sostenible</h2></div><div class="field"><label for="onboarding-minutes">Minutos por día</label><input class="input" id="onboarding-minutes" name="dailyMinutes" type="number" min="5" max="120" step="5" value="${state.profile.dailyMinutes}" /></div></section>
      <button class="button button-primary" type="submit">Guardar perfil y empezar</button>
    </form>
  </main>`;
}
