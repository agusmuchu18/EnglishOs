import { describe, expect, it } from 'vitest';
import { detectConflict, resolveConflict } from '../../src/sync/conflicts.js';

describe('conflictos de sincronización', () => {
  it('no inventa conflicto cuando la base coincide', () => {
    expect(detectConflict({ baseUpdatedAt: '2026-07-21T10:00:00Z', serverUpdatedAt: '2026-07-21T10:00:00Z', localPayload: {} })).toBeNull();
  });

  it('hace visible una edición concurrente y permite resolverla', () => {
    const conflict = detectConflict({ baseUpdatedAt: '2026-07-21T10:00:00Z', serverUpdatedAt: '2026-07-21T11:00:00Z', localPayload: { front: 'local' } });
    expect(conflict.type).toBe('concurrent-update');
    expect(resolveConflict(conflict, 'server', { front: 'server' })).toEqual({ front: 'server' });
    expect(resolveConflict(conflict, 'local')).toEqual({ front: 'local' });
  });
});
