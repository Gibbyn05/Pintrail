-- Pintrail: ventelisten lagres i databasen (var før bare en e-post). Kjør i Supabase SQL Editor. Trygg å kjøre flere ganger.
create table if not exists public.waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  role text,
  platform text,
  lang text,
  created_at timestamptz not null default now()
);
create unique index if not exists waitlist_signups_email on public.waitlist_signups (lower(email));
-- Ingen policyer: bare serveren (service role) leser og skriver.
alter table public.waitlist_signups enable row level security;

-- Påmeldinger som bare fantes som e-post før tabellen ble laget
insert into public.waitlist_signups (email, created_at) values
  ('Fredrik.nerlandsrem@gmail.com', '2026-12-14 18:24:31+00'),
  ('alexanderbrage47@gmail.com', '2026-12-14 19:47:35+00')
on conflict do nothing;
