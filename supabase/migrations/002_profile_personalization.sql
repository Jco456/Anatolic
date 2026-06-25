-- Profile personalization fields + exercise weight memory

alter table public.profiles
  add column if not exists body_goals jsonb not null default '["build_muscle"]'::jsonb,
  add column if not exists focus_areas jsonb not null default '["hypertrophy"]'::jsonb,
  add column if not exists exercise_weights jsonb not null default '{}'::jsonb;
