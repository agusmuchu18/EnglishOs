begin;

create table if not exists public.card_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  state text not null default 'new' check (state in ('new', 'learning', 'review', 'relearning', 'suspended')),
  due_at timestamptz,
  stability numeric(10,4),
  difficulty numeric(10,4),
  interval_days integer not null default 0 check (interval_days >= 0),
  ease numeric(4,2) not null default 2.50 check (ease between 1.30 and 3.00),
  lapses integer not null default 0 check (lapses >= 0),
  reps integer not null default 0 check (reps >= 0),
  last_rating text check (last_rating in ('again', 'hard', 'good', 'easy')),
  scheduler_version text not null default 'sm2-v1',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, card_id)
);

create table if not exists public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_type text not null default 'cards' check (session_type in ('cards', 'mixed', 'grammar', 'skill')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  duration_seconds integer check (duration_seconds >= 0),
  summary jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.review_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  session_id uuid references public.study_sessions(id) on delete set null,
  client_mutation_id uuid not null,
  device_id uuid,
  rating text not null check (rating in ('again', 'hard', 'good', 'easy')),
  before_state jsonb not null,
  after_state jsonb not null,
  reviewed_at timestamptz not null,
  scheduler_version text not null,
  undone_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, client_mutation_id)
);

create table if not exists public.session_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id uuid not null references public.study_sessions(id) on delete cascade,
  item_type text not null check (item_type in ('card', 'exercise', 'error', 'activity')),
  item_id uuid,
  position integer not null check (position >= 0),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (session_id, position)
);

create table if not exists public.daily_stats (
  user_id uuid not null references auth.users(id) on delete cascade,
  local_date date not null,
  timezone text not null,
  minutes integer not null default 0 check (minutes >= 0),
  reviews integer not null default 0 check (reviews >= 0),
  attempts integer not null default 0 check (attempts >= 0),
  correct integer not null default 0 check (correct >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, local_date)
);

create table if not exists public.streaks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  current_days integer not null default 0 check (current_days >= 0),
  longest_days integer not null default 0 check (longest_days >= 0),
  last_active_date date,
  grace_days_used integer not null default 0 check (grace_days_used >= 0),
  updated_at timestamptz not null default now()
);

create index if not exists schedules_user_due_idx on public.card_schedules (user_id, due_at) where state <> 'suspended';
create index if not exists review_logs_user_reviewed_idx on public.review_logs (user_id, reviewed_at desc);
create index if not exists study_sessions_user_started_idx on public.study_sessions (user_id, started_at desc);
create index if not exists daily_stats_user_date_idx on public.daily_stats (user_id, local_date desc);

drop trigger if exists schedules_set_updated_at on public.card_schedules;
create trigger schedules_set_updated_at before update on public.card_schedules for each row execute function private.set_updated_at();
drop trigger if exists daily_stats_set_updated_at on public.daily_stats;
create trigger daily_stats_set_updated_at before update on public.daily_stats for each row execute function private.set_updated_at();

grant select, insert, update, delete on public.card_schedules, public.study_sessions, public.review_logs, public.session_items, public.daily_stats, public.streaks to authenticated, service_role;

commit;
