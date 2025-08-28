
-- SECURE setup (recommended)
create table if not exists public.jardin_clients (
  user_id uuid primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable RLS
alter table public.jardin_clients enable row level security;

-- Policy: only the owner (auth user) can read/write their row
create policy "own row read" on public.jardin_clients
  for select using (auth.uid() = user_id);

create policy "own row upsert" on public.jardin_clients
  for insert with check (auth.uid() = user_id);

create policy "own row update" on public.jardin_clients
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Helpful function to upsert from client
create or replace function public.save_jardin_clients(payload jsonb)
returns void language plpgsql as $$
begin
  insert into public.jardin_clients (user_id, data, updated_at)
  values (auth.uid(), payload, now())
  on conflict (user_id) do update set data = excluded.data, updated_at = now();
end; $$;
