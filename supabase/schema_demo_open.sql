
-- DEMO setup (open) — NOT for production
create table if not exists public.jardin_clients (
  user_id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.jardin_clients disable row level security;
-- Anyone with the anon key can read/write any row. Use ONLY for tests on a private project.
