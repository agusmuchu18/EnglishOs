import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const configured = import.meta.env.MODE !== 'test'
  && Boolean(url && publishableKey && !url.includes('YOUR_PROJECT') && !publishableKey.includes('YOUR_'));

export const appMode = configured ? 'supabase' : 'local';
export const supabase = configured
  ? createClient(url, publishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      global: { headers: { 'x-client-info': 'english-os-web/1.0.0' } },
    })
  : null;

export function requireSupabase() {
  if (!supabase) throw new Error('Supabase todavía no está configurado. La app sigue disponible en modo local.');
  return supabase;
}

