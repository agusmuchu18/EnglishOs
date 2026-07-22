export function escapeHTML(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function icon(name) {
  const icons = {
    home: '⌂',
    learn: '◇',
    practice: '◎',
    library: '▦',
    progress: '↗',
    settings: '⚙',
    close: '×',
    plus: '+',
    search: '⌕',
    offline: '◌',
    sync: '↻',
  };
  return `<span aria-hidden="true">${icons[name] ?? '•'}</span>`;
}

export function pageHeader({ eyebrow, title, description, actions = '' }) {
  return `<header class="page-header">
    <div>
      ${eyebrow ? `<span class="eyebrow">${escapeHTML(eyebrow)}</span>` : ''}
      <h1>${escapeHTML(title)}</h1>
      ${description ? `<p>${escapeHTML(description)}</p>` : ''}
    </div>
    ${actions}
  </header>`;
}

export function progressBar(value, label) {
  const normalized = Math.max(0, Math.min(100, Number(value) || 0));
  return `<div>
    ${label ? `<div class="spread"><small class="muted">${escapeHTML(label)}</small><small>${normalized}%</small></div>` : ''}
    <div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${normalized}"${label ? ` aria-label="${escapeHTML(label)}"` : ''}>
      <span style="width:${normalized}%"></span>
    </div>
  </div>`;
}

export function stateCard(type, { title, message, action = '', actionLabel = 'Reintentar' } = {}) {
  const defaults = {
    loading: ['Cargando', 'Estamos preparando esta sección.'],
    error: ['Algo no salió bien', 'No pudimos cargar los datos. Tu información guardada sigue intacta.'],
    empty: ['Todavía no hay contenido', 'Creá el primer elemento para empezar.'],
    offline: ['Estás sin conexión', 'Podés seguir estudiando; los cambios quedarán pendientes hasta recuperar internet.'],
  };
  const [defaultTitle, defaultMessage] = defaults[type] ?? defaults.error;
  return `<section class="state-card stack" role="${type === 'error' ? 'alert' : 'status'}">
    <div class="brand-mark" aria-hidden="true">${type === 'offline' ? '↯' : type === 'error' ? '!' : type === 'empty' ? '·' : '…'}</div>
    <div><h2>${escapeHTML(title ?? defaultTitle)}</h2><p class="muted">${escapeHTML(message ?? defaultMessage)}</p></div>
    ${action ? `<button class="button button-secondary" type="button" data-action="${escapeHTML(action)}">${escapeHTML(actionLabel)}</button>` : ''}
  </section>`;
}

export function universalStateFromQuery(query) {
  const state = query.get('state');
  if (!['loading', 'error', 'empty', 'offline'].includes(state)) return '';
  return `<main id="main-content" class="page">${stateCard(state, { action: state === 'error' ? 'retry-route' : '' })}</main>`;
}
