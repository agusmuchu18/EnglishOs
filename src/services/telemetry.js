const SENSITIVE_FIELDS = new Set(['response', 'original', 'correction', 'front', 'back', 'email', 'audio']);

export function track(eventName, properties = {}) {
  const safe = Object.fromEntries(Object.entries(properties).filter(([key]) => !SENSITIVE_FIELDS.has(key)));
  if (import.meta.env.DEV) console.warn('[telemetry]', eventName, safe);
  window.dispatchEvent(new CustomEvent('english-os:telemetry', { detail: { eventName, properties: safe, at: new Date().toISOString() } }));
}
