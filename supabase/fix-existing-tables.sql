-- =========================================================
-- Run once in Supabase → SQL Editor (for tables created before schema.sql).
-- Only adds things; deletes no data. Safe to run again.
-- =========================================================

-- Let the server (service_role key) read and write both tables
grant select, insert, update, delete on public.properties, public.enquiries to service_role;
-- The public key may only read listings (and only through the policy below)
grant select on public.properties to anon, authenticated;

-- Let the database fill in enquiry ids and times too
alter table public.enquiries alter column id set default gen_random_uuid()::text;
alter table public.enquiries alter column received_at set default now();

-- Hashed visitor address for the 5-per-10-minutes spam limit
alter table public.enquiries add column if not exists ip_hash text;
create index if not exists enquiries_ip_idx on public.enquiries (ip_hash, received_at);

create index if not exists properties_city_idx   on public.properties (city);
create index if not exists properties_status_idx on public.properties (status);

-- Anyone may read listings; enquiries stay server-only (no policy)
drop policy if exists "Listings are public" on public.properties;
create policy "Listings are public" on public.properties
  for select to anon, authenticated using (true);
