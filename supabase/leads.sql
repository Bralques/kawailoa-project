-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Creates the "leads" table that stores submissions from the site's
-- contact form and "seja revendedor" form, plus RLS policies matching
-- the rest of this project (open to the anon key, gated only by the
-- app's client-side admin password).

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('contato', 'revendedor')),
  name text not null,
  email text,
  phone text,
  message text,
  data jsonb not null default '{}'::jsonb,
  status text not null default 'novo' check (status in ('novo', 'em_andamento', 'concluido')),
  created_at timestamptz not null default now()
);

alter table leads enable row level security;

create policy "leads_anon_insert" on leads
  for insert to anon with check (true);

create policy "leads_anon_select" on leads
  for select to anon using (true);

create policy "leads_anon_update" on leads
  for update to anon using (true);

create policy "leads_anon_delete" on leads
  for delete to anon using (true);
