export function detectConflict({ baseUpdatedAt, serverUpdatedAt, localPayload }) {
  if (!baseUpdatedAt || !serverUpdatedAt) return null;
  if (new Date(baseUpdatedAt).getTime() === new Date(serverUpdatedAt).getTime()) return null;
  return {
    type: 'concurrent-update',
    message: 'Este contenido cambió en otro dispositivo. Elegí qué versión conservar.',
    baseUpdatedAt,
    serverUpdatedAt,
    localPayload,
  };
}

export function resolveConflict(conflict, strategy, serverPayload = {}) {
  if (!conflict) return null;
  if (strategy === 'server') return serverPayload;
  if (strategy === 'local') return conflict.localPayload;
  return { ...serverPayload, ...conflict.localPayload, updatedAt: new Date().toISOString() };
}
