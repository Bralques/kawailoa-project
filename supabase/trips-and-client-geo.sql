-- Adds city/state (+ a lazily-populated geocoded lat/lng cache) to clients,
-- and a new "trips" table for the admin route-planning feature.

alter table clients add column if not exists city text not null default '';
alter table clients add column if not exists state text not null default '';
alter table clients add column if not exists lat double precision;
alter table clients add column if not exists lng double precision;

create table if not exists trips (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  origin_city text not null,
  origin_state text not null,
  round_trip boolean not null default true,
  stops jsonb not null default '[]'::jsonb,
  total_distance_km numeric not null default 0,
  total_duration_min numeric not null default 0,
  visited_client_ids jsonb not null default '[]'::jsonb,
  status text not null default 'planned',
  created_at timestamptz not null default now(),
  completed_at timestamptz
);

-- Same lockdown pattern as clients/orders (see lock-clients-and-orders-rls.sql):
-- this is internal business data (routes + which clients get visited), not
-- something the public anon key should ever read or write directly. Only
-- the service-role-backed /api/admin/trips* routes touch this table.
alter table trips enable row level security;

do $$
declare
  pol record;
begin
  for pol in
    select policyname from pg_policies
    where schemaname = 'public' and tablename = 'trips'
  loop
    execute format('drop policy %I on public.trips', pol.policyname);
  end loop;
end $$;
