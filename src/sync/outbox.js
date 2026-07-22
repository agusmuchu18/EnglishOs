import { deleteRecord, getAllRecords, putRecord } from '../db/indexedDb.js';
import { createId } from '../utils/id.js';

export async function enqueueMutation({ entity, operation, payload, baseUpdatedAt = null }) {
  const mutation = {
    id: createId('mutation'),
    clientMutationId: createId('client'),
    deviceId: localStorage.getItem('english-os-device') ?? createId('device'),
    entity,
    operation,
    payload,
    baseUpdatedAt,
    createdAt: new Date().toISOString(),
    attempts: 0,
    status: 'pending',
  };
  localStorage.setItem('english-os-device', mutation.deviceId);
  await putRecord('outbox', mutation);
  window.dispatchEvent(new CustomEvent('english-os:sync-change'));
  return mutation;
}

export async function processOutbox(handler) {
  const items = (await getAllRecords('outbox')).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  const results = [];
  for (const item of items) {
    try {
      const result = await handler(item);
      await deleteRecord('outbox', item.id);
      results.push({ item, result, status: 'synced' });
    } catch (error) {
      const attempts = item.attempts + 1;
      await putRecord('outbox', { ...item, attempts, status: attempts >= 5 ? 'dead-letter' : 'pending', lastError: error.message });
      results.push({ item, error, status: attempts >= 5 ? 'dead-letter' : 'pending' });
      if (attempts < 5) break;
    }
  }
  window.dispatchEvent(new CustomEvent('english-os:sync-change'));
  return results;
}
