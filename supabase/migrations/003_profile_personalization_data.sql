-- Extended profile personalization (targets, body composition, AI summary)

alter table public.profiles
  add column if not exists personalization jsonb not null default '{}'::jsonb;
