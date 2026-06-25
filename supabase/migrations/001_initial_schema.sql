-- Anatolic initial schema with RLS

-- Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  age int not null default 25,
  sex text not null default 'male' check (sex in ('male', 'female')),
  height_cm numeric not null default 175,
  weight_kg numeric not null default 75,
  goal text not null default 'maintain' check (goal in ('cut', 'maintain', 'bulk')),
  activity_level text not null default 'moderate',
  dietary_preference text not null default 'none',
  workout_preferences jsonb not null default '{"daysPerWeek":4,"experienceLevel":"intermediate","equipment":"full_gym","split":"auto"}'::jsonb,
  macros jsonb not null default '{"calories":2000,"protein":150,"carbs":200,"fat":65}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Weekly workout schedules
create table if not exists public.weekly_schedules (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade unique,
  days jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- Nutrition chat history
create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

-- Notification preferences
create table if not exists public.notification_prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  prefs jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Workout completion history
create table if not exists public.workout_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  day_index int not null check (day_index between 0 and 6),
  title text not null default '',
  duration_min int not null default 0,
  mode text not null default 'standard',
  completed_at timestamptz not null default now()
);

-- AI usage rate limiting
create table if not exists public.ai_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  feature text not null check (feature in ('nutrition_chat', 'workout_plan')),
  count int not null default 0,
  date date not null default current_date,
  unique (user_id, feature, date)
);

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id)
  values (new.id)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger weekly_schedules_updated_at
  before update on public.weekly_schedules
  for each row execute function public.set_updated_at();

create trigger notification_prefs_updated_at
  before update on public.notification_prefs
  for each row execute function public.set_updated_at();

-- RLS
alter table public.profiles enable row level security;
alter table public.weekly_schedules enable row level security;
alter table public.chat_messages enable row level security;
alter table public.notification_prefs enable row level security;
alter table public.workout_completions enable row level security;
alter table public.ai_usage enable row level security;

-- Profiles policies
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles
  for delete using (auth.uid() = id);

-- Weekly schedules policies
create policy "schedules_select_own" on public.weekly_schedules
  for select using (auth.uid() = user_id);
create policy "schedules_insert_own" on public.weekly_schedules
  for insert with check (auth.uid() = user_id);
create policy "schedules_update_own" on public.weekly_schedules
  for update using (auth.uid() = user_id);
create policy "schedules_delete_own" on public.weekly_schedules
  for delete using (auth.uid() = user_id);

-- Chat messages policies
create policy "chat_select_own" on public.chat_messages
  for select using (auth.uid() = user_id);
create policy "chat_insert_own" on public.chat_messages
  for insert with check (auth.uid() = user_id);
create policy "chat_update_own" on public.chat_messages
  for update using (auth.uid() = user_id);
create policy "chat_delete_own" on public.chat_messages
  for delete using (auth.uid() = user_id);

-- Notification prefs policies
create policy "notif_select_own" on public.notification_prefs
  for select using (auth.uid() = user_id);
create policy "notif_insert_own" on public.notification_prefs
  for insert with check (auth.uid() = user_id);
create policy "notif_update_own" on public.notification_prefs
  for update using (auth.uid() = user_id);
create policy "notif_delete_own" on public.notification_prefs
  for delete using (auth.uid() = user_id);

-- Workout completions policies
create policy "completions_select_own" on public.workout_completions
  for select using (auth.uid() = user_id);
create policy "completions_insert_own" on public.workout_completions
  for insert with check (auth.uid() = user_id);
create policy "completions_update_own" on public.workout_completions
  for update using (auth.uid() = user_id);
create policy "completions_delete_own" on public.workout_completions
  for delete using (auth.uid() = user_id);

-- AI usage policies
create policy "ai_usage_select_own" on public.ai_usage
  for select using (auth.uid() = user_id);
create policy "ai_usage_insert_own" on public.ai_usage
  for insert with check (auth.uid() = user_id);
create policy "ai_usage_update_own" on public.ai_usage
  for update using (auth.uid() = user_id);
create policy "ai_usage_delete_own" on public.ai_usage
  for delete using (auth.uid() = user_id);

-- Indexes
create index if not exists chat_messages_user_created_idx
  on public.chat_messages (user_id, created_at);
create index if not exists workout_completions_user_completed_idx
  on public.workout_completions (user_id, completed_at desc);
create index if not exists ai_usage_user_feature_date_idx
  on public.ai_usage (user_id, feature, date);
