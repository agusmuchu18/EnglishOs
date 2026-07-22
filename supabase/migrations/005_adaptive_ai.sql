begin;

create table if not exists public.user_mastery (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dimension_type text not null check (dimension_type in ('skill', 'topic', 'concept')),
  dimension_key text not null,
  score numeric(5,2) not null default 0 check (score between 0 and 100),
  evidence_count integer not null default 0 check (evidence_count >= 0),
  calculated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, dimension_type, dimension_key)
);

create table if not exists public.error_patterns (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  normalized_key text not null unique,
  description_es text not null,
  grammar_topic_id uuid references public.grammar_topics(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_errors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  pattern_id uuid references public.error_patterns(id) on delete set null,
  skill text not null,
  original_text text not null,
  corrected_text text not null,
  explanation text not null,
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high')),
  status text not null default 'open' check (status in ('open', 'resolved', 'reopened')),
  occurrence_count integer not null default 1 check (occurrence_count > 0),
  consecutive_correct_days smallint not null default 0 check (consecutive_correct_days between 0 and 3),
  source_attempt_id uuid references public.exercise_attempts(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.recommendations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recommendation_type text not null check (recommendation_type in ('reviews', 'errors', 'goal', 'interest')),
  target_type text not null,
  target_id text,
  reason text not null,
  priority smallint not null check (priority between 0 and 100),
  status text not null default 'active' check (status in ('active', 'accepted', 'dismissed', 'expired')),
  expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null unique,
  operation text not null check (operation in ('generate_cards', 'correct_output', 'generate_exercise', 'recommend_session', 'explain_grammar')),
  model text not null,
  input_tokens integer check (input_tokens >= 0),
  output_tokens integer check (output_tokens >= 0),
  estimated_cost_usd numeric(12,6) check (estimated_cost_usd >= 0),
  latency_ms integer check (latency_ms >= 0),
  success boolean not null,
  error_code text,
  created_at timestamptz not null default now()
);

create index if not exists mastery_user_dimension_idx on public.user_mastery (user_id, dimension_type, score);
create index if not exists user_errors_user_status_idx on public.user_errors (user_id, status, occurrence_count desc);
create index if not exists recommendations_user_active_idx on public.recommendations (user_id, priority desc, created_at desc) where status = 'active';
create index if not exists ai_usage_user_day_idx on public.ai_usage (user_id, created_at desc);

grant select, insert, update, delete on public.user_mastery, public.user_errors, public.recommendations to authenticated, service_role;
grant select on public.error_patterns to authenticated, service_role;
grant insert, update, delete on public.error_patterns to service_role;
grant select on public.ai_usage to authenticated, service_role;
grant insert, update, delete on public.ai_usage to service_role;

commit;
