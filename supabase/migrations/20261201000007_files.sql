-- Filer per prosjekt: delt av selgeren eller lastet opp av kunden (utenom innholdslisten).
create table if not exists public.project_files (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  owner_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('owner', 'client')),
  uploader_name text not null default '' check (char_length(uploader_name) <= 120),
  name text not null check (char_length(name) between 1 and 160),
  path text not null unique,
  size bigint not null default 0,
  type text not null default 'application/octet-stream',
  created_at timestamptz not null default now()
);
create index if not exists project_files_project on public.project_files (project_id, created_at);
alter table public.project_files enable row level security;
drop policy if exists "filer i eget team" on public.project_files;
create policy "filer i eget team" on public.project_files for all to authenticated
  using (public.can_access(owner_id)) with check (public.can_access(owner_id));
