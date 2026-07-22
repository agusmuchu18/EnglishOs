const VALID_ROUTES = new Set(['home', 'learn', 'practice', 'library', 'progress', 'study', 'auth', 'onboarding']);

export function currentRoute() {
  const raw = window.location.hash.replace(/^#\/?/, '') || 'home';
  const [pathPart, queryPart = ''] = raw.split('?');
  const path = VALID_ROUTES.has(pathPart) ? pathPart : 'home';
  return { path, query: new URLSearchParams(queryPart) };
}

export function navigate(path, query = '') {
  window.location.hash = `#/${path}${query ? `?${query}` : ''}`;
}
