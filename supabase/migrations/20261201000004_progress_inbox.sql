-- Fremdrift (faser og frister), «Til deg i dag» og egne oppfølginger.

-- 0 Oppstart, 1 Design, 2 Utvikling, 3 Test og innhold, 4 Lansering, 5 Ferdig
alter table public.projects add column if not exists phase smallint not null default 0;
alter table public.projects drop constraint if exists projects_phase_check;
alter table public.projects add constraint projects_phase_check check (phase between 0 and 5);
alter table public.projects add column if not exists phase_due date;
alter table public.projects add column if not exists launch_date date;

-- Når brukeren sist trykket «Marker alt som sett»
alter table public.profiles add column if not exists inbox_seen_at timestamptz;

create table if not exists public.followups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  project_id uuid references public.projects on delete cascade,
  title text not null check (char_length(title) between 1 and 200),
  due_date date not null,
  done_at timestamptz,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists followups_open on public.followups (owner_id, due_date) where done_at is null;
alter table public.followups enable row level security;
drop policy if exists "oppfølginger i eget team" on public.followups;
create policy "oppfølginger i eget team" on public.followups for all to authenticated
  using (public.can_access(owner_id)) with check (public.can_access(owner_id));
