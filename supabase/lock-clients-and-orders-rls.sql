-- Run this once in the Supabase SQL editor, AFTER client-passwords.sql and
-- AFTER the new server-side admin/client API routes are deployed (they use
-- the service role key, which bypasses RLS entirely — this script only
-- affects the public anon key).
--
-- Today "clients" and "orders" are readable/writable by anyone holding the
-- public anon key (which ships in the site's JS bundle) — that's the same
-- class of problem as the CNPJ-only login: someone could call Supabase's
-- REST API directly and dump every client's CNPJ/email/phone, or every
-- client's purchase/order history, bypassing the app entirely.
--
-- This drops every existing policy on both tables (whatever they're
-- currently named) and leaves RLS enabled with zero policies, which means
-- the anon and authenticated roles can no longer read or write either
-- table directly. The service role key (used only in Next.js API routes,
-- never shipped to the browser) always bypasses RLS, so the app keeps
-- working — just through the new server-side routes instead of direct
-- client-side Supabase calls.

alter table clients enable row level security;
alter table orders enable row level security;

do $$
declare
  pol record;
begin
  for pol in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'clients'
  loop
    execute format('drop policy %I on public.clients', pol.policyname);
  end loop;

  for pol in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'orders'
  loop
    execute format('drop policy %I on public.orders', pol.policyname);
  end loop;
end $$;
