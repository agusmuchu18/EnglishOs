begin;

create table if not exists public.decks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  source_deck_id uuid references public.decks(id) on delete set null,
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  color text not null default '#275be8' check (color ~ '^#[0-9a-fA-F]{6}$'),
  visibility text not null default 'private' check (visibility in ('private', 'unlisted', 'public', 'system')),
  author_name text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((visibility = 'system' and user_id is null) or (visibility <> 'system' and user_id is not null))
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  deck_id uuid not null references public.decks(id) on delete cascade,
  external_id text,
  type text not null check (type in ('word', 'phrasal_verb', 'sentence', 'expression', 'grammar_rule', 'custom')),
  front text not null check (char_length(front) between 1 and 4000),
  back text not null check (char_length(back) between 1 and 8000),
  translation text not null default '',
  definition text not null default '',
  examples jsonb not null default '[]'::jsonb check (jsonb_typeof(examples) = 'array'),
  context text not null default '',
  notes text not null default '',
  cefr_level text check (cefr_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  kanban_state text not null default 'new' check (kanban_state in ('new', 'learning', 'difficult', 'review', 'mastered')),
  source text,
  archived_at timestamptz,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique nulls not distinct (user_id, deck_id, external_id)
);

create table if not exists public.card_media (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  media_type text not null check (media_type in ('audio', 'image', 'video')),
  storage_bucket text not null,
  storage_path text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size between 1 and 52428800),
  alt_text text not null default '',
  sort_order smallint not null default 0 check (sort_order between 0 and 100),
  created_at timestamptz not null default now(),
  unique (storage_bucket, storage_path)
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  normalized_name text generated always as (lower(trim(name))) stored,
  created_at timestamptz not null default now(),
  unique nulls not distinct (user_id, normalized_name)
);

create table if not exists public.card_tags (
  card_id uuid not null references public.cards(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (card_id, tag_id)
);

create index if not exists decks_user_active_idx on public.decks (user_id, updated_at desc) where archived_at is null;
create index if not exists cards_deck_active_idx on public.cards (deck_id, kanban_state, updated_at desc) where deleted_at is null;
create index if not exists cards_user_type_state_idx on public.cards (user_id, type, kanban_state) where deleted_at is null;
create index if not exists cards_front_search_idx on public.cards using gin (to_tsvector('simple', front || ' ' || back));
create index if not exists card_media_card_idx on public.card_media (card_id, sort_order);
create index if not exists card_tags_tag_idx on public.card_tags (tag_id, card_id);

drop trigger if exists decks_set_updated_at on public.decks;
create trigger decks_set_updated_at before update on public.decks for each row execute function private.set_updated_at();
drop trigger if exists cards_set_updated_at on public.cards;
create trigger cards_set_updated_at before update on public.cards for each row execute function private.set_updated_at();

grant select, insert, update, delete on public.decks, public.cards, public.card_media, public.tags, public.card_tags to authenticated, service_role;
grant select on public.decks, public.cards, public.card_media, public.tags, public.card_tags to anon;

commit;
