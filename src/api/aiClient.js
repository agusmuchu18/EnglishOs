import { requireSupabase } from './supabaseClient.js';

export async function requestAI(operation, input) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('ai-router', { body: { operation, input } });
  if (error) throw new Error(error.message || 'La función de IA no está disponible.');
  if (data?.error) {
    const failure = new Error(data.error.message);
    failure.code = data.error.code;
    throw failure;
  }
  return data;
}
