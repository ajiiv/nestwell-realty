-- =========================================================
-- NESTWELL DATABASE (Supabase / Postgres)
--
-- Run this once in Supabase: Dashboard → SQL Editor → New query →
-- paste this file → Run. Then run seed.sql the same way.
-- Safe to run again: it only creates what's missing.
-- =========================================================

-- ---------- Listings ----------
create table if not exists public.properties (
  id          text primary key,                     -- e.g. 'lekki-family-home' (also the image file name)
  title       text not null,
  type        text not null,                        -- House, Penthouse, Bungalow...
  status      text not null check (status in ('sale', 'rent')),
  price       bigint not null check (price >= 0),   -- in naira
  city        text not null,
  area        text,
  beds        int  not null default 0,
  baths       int  not null default 0,
  size        int,                                  -- square metres
  parking     int  not null default 0,
  lat         double precision,
  lng         double precision,
  featured    boolean not null default false,
  features    text[] not null default '{}',
  description text,
  created_at  timestamptz not null default now()
);

create index if not exists properties_city_idx   on public.properties (city);
create index if not exists properties_status_idx on public.properties (status);

-- ---------- Enquiries (the contact / viewing forms) ----------
create table if not exists public.enquiries (
  id             text primary key default gen_random_uuid()::text,
  name           text not null check (char_length(name) between 1 and 100),
  email          text not null check (char_length(email) <= 200),
  phone          text not null default '' check (char_length(phone) <= 30),
  message        text not null check (char_length(message) between 1 and 2000),
  topic          text not null check (topic in ('buy', 'rent', 'sell', 'other', 'viewing')),
  property_id    text references public.properties (id) on delete set null,
  property_title text,                              -- kept even if the listing is later deleted
  ip_hash        text,                              -- hashed visitor address, only for the spam limit
  received_at    timestamptz not null default now()
);

create index if not exists enquiries_received_idx on public.enquiries (received_at desc);
create index if not exists enquiries_ip_idx       on public.enquiries (ip_hash, received_at);

-- ---------- Security (Row Level Security) ----------
-- With RLS on, the public "anon" key can only do what a policy allows.
-- Listings: anyone may read them. Enquiries: no policy at all, so only
-- the server (using the secret service-role key) can read or write them.
-- The server's role needs table permissions too (newer Supabase projects
-- don't grant them automatically).
grant select, insert, update, delete on public.properties, public.enquiries to service_role;
grant select on public.properties to anon, authenticated;

alter table public.properties enable row level security;
alter table public.enquiries  enable row level security;

drop policy if exists "Listings are public" on public.properties;
create policy "Listings are public" on public.properties
  for select to anon, authenticated using (true);
