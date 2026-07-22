begin;

create table if not exists public.grammar_levels (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  title text not null,
  sort_order smallint not null unique,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.grammar_units (
  id uuid primary key default gen_random_uuid(),
  level_id uuid not null references public.grammar_levels(id) on delete cascade,
  title text not null,
  sort_order smallint not null,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (level_id, sort_order)
);

create table if not exists public.grammar_topics (
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.grammar_units(id) on delete cascade,
  slug text not null unique,
  title text not null,
  objective text not null,
  explanation_es text not null,
  formula text not null,
  usage_notes text not null,
  markers jsonb not null default '[]'::jsonb,
  examples jsonb not null default '{}'::jsonb,
  common_errors jsonb not null default '[]'::jsonb,
  contrasts jsonb not null default '[]'::jsonb,
  prerequisites uuid[] not null default '{}',
  sort_order smallint not null,
  version integer not null default 1,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (unit_id, sort_order)
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.grammar_topics(id) on delete cascade,
  title text not null,
  content jsonb not null,
  estimated_minutes smallint not null default 10 check (estimated_minutes between 1 and 120),
  sort_order smallint not null default 1,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.exercises (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid references public.grammar_topics(id) on delete cascade,
  skill text not null check (skill in ('grammar', 'speaking', 'writing', 'listening', 'reading', 'conversation', 'translation')),
  exercise_type text not null check (exercise_type in ('choice', 'fill', 'order', 'transform', 'detect_error', 'production')),
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  prompt jsonb not null,
  expected_answer jsonb not null,
  criteria jsonb not null default '{}'::jsonb,
  hints jsonb not null default '[]'::jsonb,
  difficulty smallint not null default 2 check (difficulty between 1 and 5),
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.exercise_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete set null,
  skill text not null,
  response jsonb not null,
  score numeric(5,2) check (score between 0 and 100),
  feedback jsonb not null default '{}'::jsonb,
  hints_used smallint not null default 0 check (hints_used >= 0),
  duration_seconds integer check (duration_seconds >= 0),
  client_mutation_id uuid not null,
  created_at timestamptz not null default now(),
  unique (user_id, client_mutation_id)
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  scenario text not null,
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  correction_mode text not null default 'summary' check (correction_mode in ('immediate', 'summary')),
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user', 'assistant', 'system')),
  content text not null check (char_length(content) between 1 and 10000),
  correction jsonb,
  created_at timestamptz not null default now()
);

create index if not exists grammar_topics_unit_order_idx on public.grammar_topics (unit_id, sort_order);
create index if not exists exercises_topic_skill_idx on public.exercises (topic_id, skill, difficulty);
create index if not exists attempts_user_created_idx on public.exercise_attempts (user_id, created_at desc);
create index if not exists messages_conversation_created_idx on public.messages (conversation_id, created_at);

grant select on public.grammar_levels, public.grammar_units, public.grammar_topics, public.lessons, public.exercises to anon, authenticated, service_role;
grant insert, update, delete on public.grammar_levels, public.grammar_units, public.grammar_topics, public.lessons, public.exercises to service_role;
grant select, insert, update, delete on public.exercise_attempts, public.conversations, public.messages to authenticated, service_role;

commit;
