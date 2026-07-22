begin;

-- Public buckets already serve object URLs without a broad SELECT policy.
-- Removing it prevents anonymous clients from listing every stored object.
drop policy if exists public_learning_media_select on storage.objects;

-- Supabase installs this event-trigger helper to enable RLS on new public tables.
-- It is an administrative function and must not be callable through the data API.
revoke all on function public.rls_auto_enable() from public, anon, authenticated;
grant execute on function public.rls_auto_enable() to service_role;

commit;
