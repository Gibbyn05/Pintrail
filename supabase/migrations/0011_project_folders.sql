-- Pintrail: mapper for prosjekter (feks én kunde med både logo og nettside).
-- Et prosjekt ligger i maks én mappe. Prosjekter uten mappe fungerer som før.

create table if not exists public.project_folders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  created_at timestamptz not null default now()
);
create index if not exists project_folders_owner on public.project_folders (owner_id);

alter table public.project_folders enable row level security;

-- Samme tilgang som prosjektene: eieren og teammedlemmene.
drop policy if exists "egne mapper" on public.project_folders;
create policy "egne mapper" on public.project_folders for all to authenticated
  using (public.can_access(owner_id)) with check (public.can_access(owner_id));

-- Slettes en mappe, havner prosjektene utenfor mapper.
alter table public.projects
  add column if not exists folder_id uuid references public.project_folders on delete set null;
create index if not exists projects_folder on public.projects (folder_id);

-- Et prosjekt kan bare ligge i en mappe som tilhører samme arbeidsflate.
create or replace function public.check_project_folder()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.folder_id is not null
     and not exists (select 1 from project_folders f where f.id = new.folder_id and f.owner_id = new.owner_id) then
    raise exception 'invalid_folder' using errcode = 'P0001';
  end if;
  return new;
end $$;
drop trigger if exists check_project_folder on public.projects;
create trigger check_project_folder before insert or update of folder_id on public.projects
  for each row execute function public.check_project_folder();
