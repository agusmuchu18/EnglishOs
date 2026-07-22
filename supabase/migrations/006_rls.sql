begin;

alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.interests enable row level security;
alter table public.user_interests enable row level security;
alter table public.decks enable row level security;
alter table public.cards enable row level security;
alter table public.card_media enable row level security;
alter table public.tags enable row level security;
alter table public.card_tags enable row level security;
alter table public.card_schedules enable row level security;
alter table public.study_sessions enable row level security;
alter table public.review_logs enable row level security;
alter table public.session_items enable row level security;
alter table public.daily_stats enable row level security;
alter table public.streaks enable row level security;
alter table public.grammar_levels enable row level security;
alter table public.grammar_units enable row level security;
alter table public.grammar_topics enable row level security;
alter table public.lessons enable row level security;
alter table public.exercises enable row level security;
alter table public.exercise_attempts enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.user_mastery enable row level security;
alter table public.error_patterns enable row level security;
alter table public.user_errors enable row level security;
alter table public.recommendations enable row level security;
alter table public.ai_usage enable row level security;

drop policy if exists profile_select on public.profiles;
create policy profile_select on public.profiles for select to authenticated using ((select auth.uid()) = id);
drop policy if exists profile_insert on public.profiles;
create policy profile_insert on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
drop policy if exists profile_update on public.profiles;
create policy profile_update on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists profile_delete on public.profiles;
create policy profile_delete on public.profiles for delete to authenticated using ((select auth.uid()) = id);

drop policy if exists interests_public_read on public.interests;
create policy interests_public_read on public.interests for select to anon, authenticated using (true);

drop policy if exists decks_anon_read on public.decks;
create policy decks_anon_read on public.decks for select to anon using (visibility in ('public', 'system') and archived_at is null);
drop policy if exists decks_auth_read on public.decks;
create policy decks_auth_read on public.decks for select to authenticated using ((select auth.uid()) = user_id or (visibility in ('public', 'unlisted', 'system') and archived_at is null));
drop policy if exists decks_auth_insert on public.decks;
create policy decks_auth_insert on public.decks for insert to authenticated with check ((select auth.uid()) = user_id and visibility <> 'system');
drop policy if exists decks_auth_update on public.decks;
create policy decks_auth_update on public.decks for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id and visibility <> 'system');
drop policy if exists decks_auth_delete on public.decks;
create policy decks_auth_delete on public.decks for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists cards_anon_read on public.cards;
create policy cards_anon_read on public.cards for select to anon using (
  deleted_at is null and exists (select 1 from public.decks d where d.id = cards.deck_id and d.visibility in ('public', 'system') and d.archived_at is null)
);
drop policy if exists cards_auth_read on public.cards;
create policy cards_auth_read on public.cards for select to authenticated using (
  (select auth.uid()) = user_id or (deleted_at is null and exists (select 1 from public.decks d where d.id = cards.deck_id and d.visibility in ('public', 'unlisted', 'system') and d.archived_at is null))
);
drop policy if exists cards_auth_insert on public.cards;
create policy cards_auth_insert on public.cards for insert to authenticated with check (
  (select auth.uid()) = user_id and exists (select 1 from public.decks d where d.id = cards.deck_id and d.user_id = (select auth.uid()))
);
drop policy if exists cards_auth_update on public.cards;
create policy cards_auth_update on public.cards for update to authenticated using ((select auth.uid()) = user_id) with check (
  (select auth.uid()) = user_id and exists (select 1 from public.decks d where d.id = cards.deck_id and d.user_id = (select auth.uid()))
);
drop policy if exists cards_auth_delete on public.cards;
create policy cards_auth_delete on public.cards for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists media_anon_read on public.card_media;
create policy media_anon_read on public.card_media for select to anon using (
  exists (select 1 from public.cards c join public.decks d on d.id = c.deck_id where c.id = card_media.card_id and c.deleted_at is null and d.visibility in ('public', 'system'))
);
drop policy if exists media_auth_read on public.card_media;
create policy media_auth_read on public.card_media for select to authenticated using (
  (select auth.uid()) = user_id or exists (select 1 from public.cards c join public.decks d on d.id = c.deck_id where c.id = card_media.card_id and c.deleted_at is null and d.visibility in ('public', 'unlisted', 'system'))
);
drop policy if exists media_auth_insert on public.card_media;
create policy media_auth_insert on public.card_media for insert to authenticated with check ((select auth.uid()) = user_id and exists (select 1 from public.cards c where c.id = card_id and c.user_id = (select auth.uid())));
drop policy if exists media_auth_update on public.card_media;
create policy media_auth_update on public.card_media for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists media_auth_delete on public.card_media;
create policy media_auth_delete on public.card_media for delete to authenticated using ((select auth.uid()) = user_id);

do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'goals', 'user_interests', 'tags', 'card_tags', 'card_schedules', 'study_sessions',
    'session_items', 'daily_stats', 'streaks', 'exercise_attempts', 'conversations',
    'messages', 'user_mastery', 'user_errors', 'recommendations'
  ]
  loop
    execute format('drop policy if exists own_select on public.%I', table_name);
    execute format('create policy own_select on public.%I for select to authenticated using ((select auth.uid()) = user_id)', table_name);
    execute format('drop policy if exists own_insert on public.%I', table_name);
    execute format('create policy own_insert on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)', table_name);
    execute format('drop policy if exists own_update on public.%I', table_name);
    execute format('create policy own_update on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', table_name);
    execute format('drop policy if exists own_delete on public.%I', table_name);
    execute format('create policy own_delete on public.%I for delete to authenticated using ((select auth.uid()) = user_id)', table_name);
  end loop;
end $$;

drop policy if exists review_logs_select on public.review_logs;
create policy review_logs_select on public.review_logs for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists review_logs_insert on public.review_logs;
create policy review_logs_insert on public.review_logs for insert to authenticated with check ((select auth.uid()) = user_id);
revoke update, delete on public.review_logs from authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['grammar_levels', 'grammar_units', 'grammar_topics', 'lessons', 'exercises']
  loop
    execute format('drop policy if exists public_read on public.%I', table_name);
    execute format('create policy public_read on public.%I for select to anon, authenticated using (true)', table_name);
  end loop;
end $$;

drop policy if exists error_patterns_read on public.error_patterns;
create policy error_patterns_read on public.error_patterns for select to authenticated using (true);
drop policy if exists ai_usage_select on public.ai_usage;
create policy ai_usage_select on public.ai_usage for select to authenticated using ((select auth.uid()) = user_id);

commit;
