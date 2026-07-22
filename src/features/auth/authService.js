import { appMode, requireSupabase, supabase } from '../../api/supabaseClient.js';

export async function signUp(email, password, profile = {}) {
  const client = requireSupabase();
  return client.auth.signUp({ email, password, options: { data: { display_name: profile.name ?? '' } } });
}

export async function signIn(email, password) {
  const client = requireSupabase();
  return client.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  const client = requireSupabase();
  return client.auth.signOut({ scope: 'local' });
}

function appBaseUrl() {
  const url = new URL(import.meta.env.BASE_URL, window.location.href);
  url.hash = '';
  url.search = '';
  return url.toString();
}

export async function requestPasswordReset(email, redirectTo = appBaseUrl()) {
  const client = requireSupabase();
  return client.auth.resetPasswordForEmail(email, { redirectTo });
}

export async function currentSession() {
  if (appMode === 'local') return { data: { session: null }, error: null };
  return supabase.auth.getSession();
}
