-- BALACOCO authentication, roles, and student progress.
-- Run this only in the NEW Supabase project created for BALACOCO.
-- Student accounts are created automatically with role='student'.
-- Admin promotion is done manually from the SQL Editor (instructions in README.md).

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email text,
  role text not null default 'student' check (role in ('student', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.lesson_progress (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  completed_at timestamptz not null default now(),
  unique(user_id, lesson_id)
);

create table if not exists public.quiz_attempts (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text,
  score integer not null check (score between 0 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.flashcard_reviews (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  flashcard_id text not null,
  known boolean not null default false,
  reviewed_at timestamptz not null default now(),
  unique(user_id, flashcard_id)
);

create table if not exists public.practice_submissions (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  task_id text not null,
  score integer not null check (score between 0 and 100),
  answer jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists lesson_progress_user_idx on public.lesson_progress(user_id);
create index if not exists quiz_attempts_user_idx on public.quiz_attempts(user_id, created_at desc);
create index if not exists practice_submissions_user_idx on public.practice_submissions(user_id, created_at desc);
create index if not exists flashcard_reviews_user_idx on public.flashcard_reviews(user_id);

-- Security-definer helper avoids recursive profile RLS checks.
create or replace function public.is_balacoco_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

grant execute on function public.is_balacoco_admin() to authenticated;

-- Create a student profile automatically whenever a user signs up.
create or replace function public.handle_balacoco_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email, role)
  values (
    new.id,
    coalesce(nullif(new.raw_user_meta_data ->> 'display_name', ''), split_part(coalesce(new.email, ''), '@', 1)),
    new.email,
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_balacoco_auth_user_created on auth.users;
create trigger on_balacoco_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_balacoco_new_user();

-- Keep profile email in sync when a user changes their email address.
create or replace function public.handle_balacoco_user_email_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.email is distinct from old.email then
    update public.profiles set email = new.email where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_balacoco_auth_user_email_updated on auth.users;
create trigger on_balacoco_auth_user_email_updated
after update of email on auth.users
for each row execute procedure public.handle_balacoco_user_email_update();

-- Enable RLS on every student-data table.
alter table public.profiles enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.flashcard_reviews enable row level security;
alter table public.practice_submissions enable row level security;

-- Remove old policies if this script is re-run.
drop policy if exists "balacoco_profiles_read" on public.profiles;
drop policy if exists "balacoco_profiles_update_name" on public.profiles;
drop policy if exists "balacoco_lesson_read" on public.lesson_progress;
drop policy if exists "balacoco_lesson_insert" on public.lesson_progress;
drop policy if exists "balacoco_lesson_update" on public.lesson_progress;
drop policy if exists "balacoco_quiz_read" on public.quiz_attempts;
drop policy if exists "balacoco_quiz_insert" on public.quiz_attempts;
drop policy if exists "balacoco_flashcard_read" on public.flashcard_reviews;
drop policy if exists "balacoco_flashcard_insert" on public.flashcard_reviews;
drop policy if exists "balacoco_flashcard_update" on public.flashcard_reviews;
drop policy if exists "balacoco_practice_read" on public.practice_submissions;
drop policy if exists "balacoco_practice_insert" on public.practice_submissions;

create policy "balacoco_profiles_read" on public.profiles
for select to authenticated
using (id = (select auth.uid()) or public.is_balacoco_admin());

create policy "balacoco_profiles_update_name" on public.profiles
for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy "balacoco_lesson_read" on public.lesson_progress
for select to authenticated
using (user_id = (select auth.uid()) or public.is_balacoco_admin());
create policy "balacoco_lesson_insert" on public.lesson_progress
for insert to authenticated
with check (user_id = (select auth.uid()));
create policy "balacoco_lesson_update" on public.lesson_progress
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "balacoco_quiz_read" on public.quiz_attempts
for select to authenticated
using (user_id = (select auth.uid()) or public.is_balacoco_admin());
create policy "balacoco_quiz_insert" on public.quiz_attempts
for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "balacoco_flashcard_read" on public.flashcard_reviews
for select to authenticated
using (user_id = (select auth.uid()) or public.is_balacoco_admin());
create policy "balacoco_flashcard_insert" on public.flashcard_reviews
for insert to authenticated
with check (user_id = (select auth.uid()));
create policy "balacoco_flashcard_update" on public.flashcard_reviews
for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy "balacoco_practice_read" on public.practice_submissions
for select to authenticated
using (user_id = (select auth.uid()) or public.is_balacoco_admin());
create policy "balacoco_practice_insert" on public.practice_submissions
for insert to authenticated
with check (user_id = (select auth.uid()));

-- Restrict profile writes to display_name only. A student cannot promote themselves.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

grant select, insert, update on public.lesson_progress to authenticated;
grant select, insert on public.quiz_attempts to authenticated;
grant select, insert, update on public.flashcard_reviews to authenticated;
grant select, insert on public.practice_submissions to authenticated;
