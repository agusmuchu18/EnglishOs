begin;

revoke all privileges on table public.user_snapshots from anon;
revoke all privileges on table public.user_snapshots from authenticated;
revoke all privileges on table public.user_snapshots from service_role;

grant select, insert, update, delete on table public.user_snapshots to authenticated;
grant select, insert, update, delete on table public.user_snapshots to service_role;

commit;

