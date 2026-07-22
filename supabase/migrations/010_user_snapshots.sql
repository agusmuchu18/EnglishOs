begin;

create table if not exists public.user_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object'),
  schema_version integer not null default 1 check (schema_version > 0),
  client_updated_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.user_snapshots enable row level security;

drop policy if exists snapshot_select on public.user_snapshots;
create policy snapshot_select on public.user_snapshots for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists snapshot_insert on public.user_snapshots;
create policy snapshot_insert on public.user_snapshots for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists snapshot_update on public.user_snapshots;
create policy snapshot_update on public.user_snapshots for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists snapshot_delete on public.user_snapshots;
create policy snapshot_delete on public.user_snapshots for delete to authenticated
using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.user_snapshots to authenticated, service_role;

drop trigger if exists user_snapshots_set_updated_at on public.user_snapshots;
create trigger user_snapshots_set_updated_at
before update on public.user_snapshots
for each row execute function private.set_updated_at();

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function private.handle_new_user();

insert into public.profiles (id, display_name)
select id, coalesce(raw_user_meta_data ->> 'display_name', '')
from auth.users
on conflict (id) do nothing;

commit;

