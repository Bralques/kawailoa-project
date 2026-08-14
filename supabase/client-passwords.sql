-- Run this once in the Supabase SQL editor (Project > SQL Editor > New query).
-- Adds password support to the "clients" table so logging in requires a
-- password in addition to the CNPJ, instead of the CNPJ alone (which is
-- public information and previously let anyone view a client's purchase
-- history just by knowing/guessing their CNPJ).
--
-- Existing clients default to password_set = false, so their first login
-- still works with the default password (the first 4 digits of their
-- CNPJ) and they're prompted to choose their own password right after.

alter table clients add column if not exists password_hash text;
alter table clients add column if not exists password_set boolean not null default false;
