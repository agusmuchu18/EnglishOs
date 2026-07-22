begin;

create extension if not exists pgcrypto;
create schema if not exists private;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  timezone text not null default 'UTC',
  interface_language text not null default 'es' check (interface_language in ('es', 'en')),
  estimated_level text check (estimated_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  correction_mode text not null default 'expanded' check (correction_mode in ('brief', 'expanded')),
  onboarding_step smallint not null default 0 check (onboarding_step between 0 and 6),
  onboarding_completed_at timestamptz,
  ai_consent boolean not null default false,
  daily_minutes smallint not null default 20 check (daily_minutes between 5 and 240),
  new_cards_limit smallint not null default 10 check (new_cards_limit between 0 and 200),
  review_limit smallint not null default 100 check (review_limit between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  goal_type text not null check (goal_type in ('conversation', 'travel', 'work', 'study', 'content', 'mixed')),
  active boolean not null default true,
  target_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, goal_type)
);

create table if not exists public.interests (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name_es text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.user_interests (
  user_id uuid not null references auth.users(id) on delete cascade,
  interest_id uuid not null references public.interests(id) on delete cascade,
  weight numeric(4,3) not null default 1 check (weight between 0 and 1),
  created_at timestamptz not null default now(),
  primary key (user_id, interest_id)
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function private.set_updated_at();
drop trigger if exists goals_set_updated_at on public.goals;
create trigger goals_set_updated_at before update on public.goals for each row execute function private.set_updated_at();

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on public.profiles, public.goals, public.user_interests to authenticated, service_role;
grant select on public.interests to anon, authenticated, service_role;

commit;
