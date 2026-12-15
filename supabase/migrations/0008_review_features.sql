-- Pintrail: passordbeskyttede testsider, bilder og PDF til gjennomgang, tre statuser og tildeling på lappene.
-- Kjør i Supabase: SQL Editor -> lim inn -> Run. Trygg å kjøre flere ganger.

-- ---------- Passord til testsider (HTTP-innlogging) ----------
-- Egen tabell uten tilgangsregler: bare serveren (service role) leser og skriver den.
-- Passordet lagres kryptert av serveren, aldri i klartekst.
create table if not exists public.project_secrets (
  project_id uuid primary key references public.projects on delete cascade,
  staging_user text,
  staging_pass text,
  updated_at timestamptz not null default now()
);
alter table public.project_secrets enable row level security;

-- ---------- Bilder og PDF til gjennomgang ----------
create table if not exists public.review_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  owner_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 160),
  path text not null unique,
  kind text not null check (kind in ('image', 'pdf')),
  size bigint not null default 0,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists review_files_project on public.review_files (project_id, created_at);
alter table public.review_files enable row level security;
drop policy if exists "skisser i eget team" on public.review_files;
create policy "skisser i eget team" on public.review_files for all to authenticated
  using (public.can_access(owner_id)) with check (public.can_access(owner_id));

-- ---------- Lappene: tre statuser, tildeling og lapper på filer ----------
alter table public.comments drop constraint if exists comments_status_check;
alter table public.comments add constraint comments_status_check check (status in ('open', 'in_progress', 'resolved'));
alter table public.comments add column if not exists assigned_to uuid references auth.users on delete set null;
alter table public.comments add column if not exists file_id uuid references public.review_files on delete cascade;
alter table public.comments add column if not exists page_no int;
create index if not exists comments_file on public.comments (file_id) where file_id is not null;
