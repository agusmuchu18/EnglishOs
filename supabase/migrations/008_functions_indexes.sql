begin;

create or replace function public.get_daily_summary(p_from date, p_to date)
returns table(local_date date, minutes integer, reviews integer, attempts integer, correct integer)
language sql
stable
security invoker
set search_path = ''
as $$
  select ds.local_date, ds.minutes, ds.reviews, ds.attempts, ds.correct
  from public.daily_stats ds
  where ds.user_id = (select auth.uid())
    and ds.local_date between p_from and p_to
  order by ds.local_date;
$$;

create or replace function public.upsert_daily_activity(
  p_local_date date,
  p_timezone text,
  p_minutes integer default 0,
  p_reviews integer default 0,
  p_attempts integer default 0,
  p_correct integer default 0
)
returns public.daily_stats
language plpgsql
security invoker
set search_path = ''
as $$
declare
  result public.daily_stats;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  insert into public.daily_stats(user_id, local_date, timezone, minutes, reviews, attempts, correct)
  values ((select auth.uid()), p_local_date, p_timezone, greatest(0, p_minutes), greatest(0, p_reviews), greatest(0, p_attempts), greatest(0, p_correct))
  on conflict (user_id, local_date) do update set
    minutes = public.daily_stats.minutes + excluded.minutes,
    reviews = public.daily_stats.reviews + excluded.reviews,
    attempts = public.daily_stats.attempts + excluded.attempts,
    correct = public.daily_stats.correct + excluded.correct,
    timezone = excluded.timezone,
    updated_at = now()
  returning * into result;
  return result;
end;
$$;

create or replace function private.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := (select auth.uid());
begin
  if caller is null then raise exception 'Authentication required'; end if;
  delete from storage.objects where bucket_id = 'card-media-private' and owner_id = caller::text;
  delete from auth.users where id = caller;
end;
$$;

revoke all on function public.get_daily_summary(date, date) from public, anon;
grant execute on function public.get_daily_summary(date, date) to authenticated;
revoke all on function public.upsert_daily_activity(date, text, integer, integer, integer, integer) from public, anon;
grant execute on function public.upsert_daily_activity(date, text, integer, integer, integer, integer) to authenticated;
revoke all on function private.delete_my_account() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.delete_my_account() to authenticated;

create index if not exists decks_public_updated_idx on public.decks (updated_at desc) where visibility in ('public', 'system') and archived_at is null;
create index if not exists cards_user_due_support_idx on public.cards (user_id, id) where deleted_at is null;
create index if not exists review_logs_client_mutation_idx on public.review_logs (user_id, client_mutation_id);
create index if not exists attempts_client_mutation_idx on public.exercise_attempts (user_id, client_mutation_id);

commit;
