import { requireSupabase } from '../api/supabaseClient.js';

const SCHEMA_VERSION = 1;

async function authenticatedUser(client) {
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) throw new Error('La sesión expiró antes de sincronizar.');
  return data.user;
}

export async function loadCloudState() {
  const client = requireSupabase();
  const user = await authenticatedUser(client);
  const { data, error } = await client
    .from('user_snapshots')
    .select('state, schema_version, updated_at')
    .eq('user_id', user.id)
    .maybeSingle();
  if (error) throw error;
  return data?.state ?? null;
}

export async function saveCloudState(state) {
  const client = requireSupabase();
  const user = await authenticatedUser(client);
  const { data, error } = await client
    .from('user_snapshots')
    .upsert({
      user_id: user.id,
      state,
      schema_version: SCHEMA_VERSION,
      client_updated_at: new Date().toISOString(),
    }, { onConflict: 'user_id' })
    .select('updated_at')
    .single();
  if (error) throw error;
  return data;
}

