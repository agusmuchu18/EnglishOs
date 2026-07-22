import { escapeHTML, pageHeader } from '../../components/html.js';
import { formatRelativeDue } from '../../utils/date.js';

const COLUMNS = [
  ['new', 'Nuevas'],
  ['learning', 'Aprendiendo'],
  ['difficult', 'Me cuesta'],
  ['review', 'En repaso'],
  ['mastered', 'Dominadas'],
];

export function renderLibrary(state, query) {
  const search = (query.get('q') || '').trim().toLowerCase();
  const type = query.get('type') || 'all';
  const filtered = state.cards.filter((card) => {
    const matchesText = !search || `${card.front} ${card.back} ${(card.tags ?? []).join(' ')}`.toLowerCase().includes(search);
    return matchesText && (type === 'all' || card.type === type);
  });
  return `<main id="main-content" class="page">
    ${pageHeader({ eyebrow: 'Biblioteca', title: 'Todo lo que aprendés, en un solo lugar.', description: 'Creá, encontrá, importá y mové tarjetas. El estado del Kanban también refleja cómo progresa tu memoria.', actions: '<div class="cluster"><button class="button button-secondary" type="button" data-action="open-import">Importar JSON</button><button class="button button-primary" type="button" data-action="open-card-form">+ Nueva tarjeta</button></div>' })}
    <section class="grid grid-2">
      ${state.decks.filter((deck) => !deck.archivedAt).map((deck) => {
        const cards = state.cards.filter((card) => card.deckId === deck.id);
        return `<article class="deck-card" style="border-top:5px solid ${escapeHTML(deck.color)}"><div class="spread"><span class="tag">${escapeHTML(deck.visibility)}</span><span class="muted">${cards.length} tarjetas</span></div><div><h3>${escapeHTML(deck.name)}</h3><p class="muted">${escapeHTML(deck.description)}</p></div><div class="cluster"><button class="button button-secondary button-small" type="button" data-action="export-deck" data-id="${deck.id}">Exportar</button></div></article>`;
      }).join('')}
    </section>

    <div class="section-heading"><div><span class="eyebrow">Kanban de memoria</span><h2>${filtered.length} tarjetas</h2></div></div>
    <form class="toolbar" data-form="library-filter">
      <div class="field"><label for="library-search">Buscar</label><input class="input" id="library-search" name="q" value="${escapeHTML(query.get('q') || '')}" placeholder="Palabra, traducción o etiqueta" /></div>
      <div class="field"><label for="library-type">Tipo</label><select class="select" id="library-type" name="type">
        ${['all', 'word', 'phrasal_verb', 'sentence', 'expression', 'grammar_rule', 'custom'].map((item) => `<option value="${item}" ${type === item ? 'selected' : ''}>${item === 'all' ? 'Todos los tipos' : item.replaceAll('_', ' ')}</option>`).join('')}
      </select></div>
      <button class="button button-secondary" type="submit">Aplicar</button>
    </form>
    <section class="kanban" aria-label="Tarjetas por estado">
      ${COLUMNS.map(([key, label]) => {
        const cards = filtered.filter((card) => card.state === key);
        return `<section class="kanban-column" data-column="${key}"><header><span>${label}</span><span class="tag">${cards.length}</span></header>
          ${cards.map((card) => `<button class="kanban-card" type="button" data-action="edit-card" data-id="${card.id}"><span class="spread"><span class="tag">${escapeHTML(card.cefr ?? '—')}</span><small>${escapeHTML(formatRelativeDue(card.dueAt))}</small></span><strong>${escapeHTML(card.front)}</strong><small>${escapeHTML(card.back)}</small><span class="cluster">${(card.tags ?? []).slice(0, 2).map((tag) => `<span class="tag">#${escapeHTML(tag)}</span>`).join('')}</span></button>`).join('') || '<p class="muted">Sin tarjetas en este estado.</p>'}
        </section>`;
      }).join('')}
    </section>
  </main>`;
}

export function cardDialog(state, card = null) {
  const value = card ?? { deckId: state.decks[0]?.id, type: 'word', front: '', back: '', translation: '', definition: '', example: '', cefr: 'A1', tags: [], state: 'new' };
  return `<dialog class="dialog" id="card-dialog"><form class="dialog-content stack" data-form="card" data-id="${card?.id ?? ''}">
    <header class="dialog-header"><div><span class="eyebrow">${card ? 'Editar' : 'Crear'}</span><h2>Tarjeta</h2></div><button class="icon-button" type="button" data-action="close-dialog" aria-label="Cerrar">×</button></header>
    <div class="grid grid-2"><div class="field"><label for="deck-id">Mazo</label><select class="select" id="deck-id" name="deckId" required>${state.decks.map((deck) => `<option value="${deck.id}" ${deck.id === value.deckId ? 'selected' : ''}>${escapeHTML(deck.name)}</option>`).join('')}</select></div><div class="field"><label for="card-type">Tipo</label><select class="select" id="card-type" name="type">${['word', 'phrasal_verb', 'sentence', 'expression', 'grammar_rule', 'custom'].map((type) => `<option value="${type}" ${type === value.type ? 'selected' : ''}>${type.replaceAll('_', ' ')}</option>`).join('')}</select></div></div>
    <div class="field"><label for="card-front">Frente</label><textarea class="textarea" id="card-front" name="front" required>${escapeHTML(value.front)}</textarea></div>
    <div class="field"><label for="card-back">Reverso</label><textarea class="textarea" id="card-back" name="back" required>${escapeHTML(value.back)}</textarea></div>
    <div class="grid grid-2"><div class="field"><label for="card-definition">Definición</label><input class="input" id="card-definition" name="definition" value="${escapeHTML(value.definition ?? '')}" /></div><div class="field"><label for="card-example">Ejemplo</label><input class="input" id="card-example" name="example" value="${escapeHTML(value.example ?? '')}" /></div></div>
    <div class="grid grid-2"><div class="field"><label for="card-cefr">CEFR</label><select class="select" id="card-cefr" name="cefr"><option value="">Sin nivel</option>${['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((level) => `<option value="${level}" ${level === value.cefr ? 'selected' : ''}>${level}</option>`).join('')}</select></div><div class="field"><label for="card-state">Estado</label><select class="select" id="card-state" name="state">${COLUMNS.map(([key, label]) => `<option value="${key}" ${key === value.state ? 'selected' : ''}>${label}</option>`).join('')}</select></div></div>
    <div class="field"><label for="card-tags">Etiquetas (separadas por coma)</label><input class="input" id="card-tags" name="tags" value="${escapeHTML((value.tags ?? []).join(', '))}" /></div>
    <div class="panel stack"><strong>Multimedia</strong><p class="muted">Audio, imagen y video se guardan como objetos separados. El JSON solo conserva referencias y metadatos.</p><input class="input" type="file" name="media" accept="audio/*,image/*,video/*" aria-label="Añadir multimedia" /><div id="media-preview">${(value.media ?? []).map((media) => `<span class="tag" data-media-id="${media.id}">${escapeHTML(media.name)} · ${Math.round(media.byteSize / 1024)} KB</span>`).join('')}</div></div>
    <button class="button button-primary" type="submit">${card ? 'Guardar cambios' : 'Crear tarjeta'}</button>
  </form></dialog>`;
}

export function importDialog() {
  return `<dialog class="dialog" id="import-dialog"><form class="dialog-content stack" data-form="import">
    <header class="dialog-header"><div><span class="eyebrow">Importar</span><h2>Validar antes de guardar</h2></div><button class="icon-button" type="button" data-action="close-dialog" aria-label="Cerrar">×</button></header>
    <p class="muted">Seleccioná un JSON con <code>schema_version: "1.0"</code>. Primero verás errores y duplicados; nada se modifica hasta tu confirmación.</p>
    <div class="field"><label for="import-file">Archivo JSON</label><input class="input" id="import-file" name="file" type="file" accept="application/json,.json" required /></div>
    <div class="field"><label for="duplicate-strategy">Duplicados por external_id</label><select class="select" id="duplicate-strategy" name="strategy"><option value="omit">Omitir</option><option value="update">Actualizar</option><option value="duplicate">Duplicar</option></select></div>
    <button class="button button-primary" type="submit">Analizar archivo</button>
    <div id="import-report" aria-live="polite"></div>
  </form></dialog>`;
}
