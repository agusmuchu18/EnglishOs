import { appMode, requireSupabase } from '../api/supabaseClient.js';
import { putRecord } from '../db/indexedDb.js';
import { processOutbox } from './outbox.js';
import { detectConflict } from './conflicts.js';

const ENTITY_TABLES = {
  cards: 'cards',
  decks: 'decks',
  review_logs: 'review_logs',
  exercise_attempts: 'exercise_attempts',
};

function toDatabasePayload(entity, payload, userId) {
  if (entity === 'review_logs') {
    return {
      id: payload.id.replace(/^review-/, ''),
      user_id: userId,
      card_id: payload.cardId.replace(/^card-/, ''),
      client_mutation_id: payload.clientMutationId.replace(/^client-/, ''),
      rating: payload.rating,
      before_state: payload.before,
      after_state: payload.after,
      reviewed_at: payload.reviewedAt,
      scheduler_version: payload.schedulerVersion,
    };
  }
  return { ...payload, user_id: userId };
}

async function syncMutation(item) {
  if (appMode === 'local') return { mode: 'local', clientMutationId: item.clientMutationId };
  const client = requireSupabase();
  const { data: userData, error: userError } = await client.auth.getUser();
  if (userError || !userData.user) throw new Error('La sesión expiró antes de sincronizar.');
  const table = ENTITY_TABLES[item.entity];
  if (!table) throw new Error(`Entidad no sincronizable: ${item.entity}`);

  if (item.operation === 'update' && item.payload.id && item.baseUpdatedAt) {
    const { data: server, error } = await client.from(table).select('updated_at').eq('id', item.payload.id).eq('user_id', userData.user.id).maybeSingle();
    if (error) throw error;
    const conflict = detectConflict({ baseUpdatedAt: item.baseUpdatedAt, serverUpdatedAt: server?.updated_at, localPayload: item.payload });
    if (conflict) {
      await putRecord('sync_state', { id: `conflict-${item.id}`, ...conflict, mutation: item });
      const failure = new Error(conflict.message);
      failure.code = 'conflict';
      throw failure;
    }
  }

  const payload = toDatabasePayload(item.entity, item.payload, userData.user.id);
  const query = item.operation === 'delete'
    ? client.from(table).delete().eq('id', item.payload.id).eq('user_id', userData.user.id)
    : client.from(table).upsert(payload, { onConflict: item.entity === 'review_logs' ? 'user_id,client_mutation_id' : 'id' });
  const { data, error } = await query.select();
  if (error) throw error;
  return data;
}

export async function runSync() {
  if (!navigator.onLine) return [];
  const results = await processOutbox(syncMutation);
  await putRecord('sync_state', { id: 'last-sync', at: new Date().toISOString(), mode: appMode, resultCount: results.length });
  return results;
}
