-- Cantown: learner data tables for Supabase
-- Paste this whole file into Supabase > SQL Editor > New query, then click Run.
-- It is safe to run once on a new project. Lessons and words stay in the website code.

-- 1. profiles: one row per learner, with their settings
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  first_name    text,
  slow_audio    boolean not null default false,
  show_jyutping boolean not null default true,
  show_english  boolean not null default true,
  theme         text not null default 'light' check (theme in ('light', 'dark')),
  plan          text not null default 'free' check (plan in ('free', 'pass')),
  created_at    timestamptz not null default now()
);

-- 2. scene_progress: how far each learner is in each scene (land, cct, bus, boss, and future levels)
create table public.scene_progress (
  user_id      uuid not null references auth.users (id) on delete cascade,
  scene        text not null,
  step         integer not null default 0,
  completed_at timestamptz,
  updated_at   timestamptz not null default now(),
  primary key (user_id, scene)
);

-- 3. unit_progress: Basics units and phrase packs finished
create table public.unit_progress (
  user_id      uuid not null references auth.users (id) on delete cascade,
  unit_id      text not null,
  kind         text not null check (kind in ('basics', 'pack')),
  completed_at timestamptz not null default now(),
  primary key (user_id, unit_id)
);

-- 4. heard_words: every word a learner has listened to
create table public.heard_words (
  user_id        uuid not null references auth.users (id) on delete cascade,
  word           text not null,
  first_heard_at timestamptz not null default now(),
  primary key (user_id, word)
);

-- 5. saved_words: words saved with the star button
create table public.saved_words (
  user_id  uuid not null references auth.users (id) on delete cascade,
  word     text not null,
  jyutping text,
  english  text,
  saved_at timestamptz not null default now(),
  primary key (user_id, word)
);

-- 6. daily_activity: one row per day a learner practised (streaks are counted from these rows)
create table public.daily_activity (
  user_id    uuid not null references auth.users (id) on delete cascade,
  day        date not null,
  daily_done boolean not null default false,
  missions   text[] not null default '{}',
  primary key (user_id, day)
);

-- 7. game_scores: best score in each game
create table public.game_scores (
  user_id    uuid not null references auth.users (id) on delete cascade,
  game       text not null,
  best_score integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, game)
);

-- 8. notification_settings: reminders the learner has chosen (reminders go out at 8pm Hong Kong time)
create table public.notification_settings (
  user_id         uuid primary key references auth.users (id) on delete cascade,
  streak_reminder boolean not null default true,
  word_of_day     boolean not null default true,
  push_id         text,
  updated_at      timestamptz not null default now()
);

-- Access: only signed-in learners can use these tables through the website (visitors who are not signed in get nothing)
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.profiles, public.scene_progress, public.unit_progress, public.heard_words,
  public.saved_words, public.daily_activity, public.game_scores, public.notification_settings
  to authenticated;

-- Security: switch on row-level security, so each learner can only see and change their own rows
alter table public.profiles              enable row level security;
alter table public.scene_progress        enable row level security;
alter table public.unit_progress         enable row level security;
alter table public.heard_words           enable row level security;
alter table public.saved_words           enable row level security;
alter table public.daily_activity        enable row level security;
alter table public.game_scores           enable row level security;
alter table public.notification_settings enable row level security;

create policy "Learners manage their own profile" on public.profiles
  for all to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Learners manage their own scene progress" on public.scene_progress
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Learners manage their own unit progress" on public.unit_progress
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Learners manage their own heard words" on public.heard_words
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Learners manage their own saved words" on public.saved_words
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Learners manage their own daily activity" on public.daily_activity
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Learners manage their own game scores" on public.game_scores
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Learners manage their own notification settings" on public.notification_settings
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- New sign-up: create the learner's profile (first name from Google, Apple or the sign-up form)
-- and their notification settings automatically
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, first_name)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'first_name',
      new.raw_user_meta_data ->> 'given_name',
      split_part(new.raw_user_meta_data ->> 'full_name', ' ', 1)
    )
  );
  insert into public.notification_settings (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
