-- Daily meal logs + nutrition_parse AI feature

create table if not exists public.daily_nutrition_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date_key date not null,
  meals jsonb not null default '[]'::jsonb,
  totals jsonb not null default '{"calories":0,"protein":0,"carbs":0,"fat":0}'::jsonb,
  updated_at timestamptz not null default now(),
  unique (user_id, date_key)
);

alter table public.daily_nutrition_logs enable row level security;

create policy "nutrition_logs_select_own" on public.daily_nutrition_logs
  for select using (auth.uid() = user_id);
create policy "nutrition_logs_insert_own" on public.daily_nutrition_logs
  for insert with check (auth.uid() = user_id);
create policy "nutrition_logs_update_own" on public.daily_nutrition_logs
  for update using (auth.uid() = user_id);
create policy "nutrition_logs_delete_own" on public.daily_nutrition_logs
  for delete using (auth.uid() = user_id);

create index if not exists daily_nutrition_logs_user_date_idx
  on public.daily_nutrition_logs (user_id, date_key desc);

-- Allow nutrition_parse in ai_usage rate limiting
alter table public.ai_usage drop constraint if exists ai_usage_feature_check;
alter table public.ai_usage add constraint ai_usage_feature_check
  check (feature in ('nutrition_chat', 'workout_plan', 'nutrition_parse'));
