-- Meldinger mellom selger og kunde, én tråd per prosjekt.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  author_role text not null check (author_role in ('client', 'owner')),
  author_name text not null check (char_length(author_name) between 1 and 120),
  author_id uuid references auth.users on delete set null,
  body text not null check (char_length(body) between 1 and 4000),
  created_at timestamptz not null default now()
);
create index if not exists messages_project on public.messages (project_id, created_at);
alter table public.messages enable row level security;
drop policy if exists "meldinger i egne prosjekter" on public.messages;
create policy "meldinger i egne prosjekter" on public.messages for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and public.can_access(p.owner_id)))
  with check (exists (select 1 from public.projects p where p.id = project_id and public.can_access(p.owner_id)));

-- Når selgeren sist åpnet meldingene (for «uleste»)
alter table public.projects add column if not exists messages_read_at timestamptz;

-- Varsler: 'messages' = fra kunden til selgeren, 'replies' = fra selgeren til kunden
alter table public.notification_batches drop constraint if exists notification_batches_kind_check;
alter table public.notification_batches
  add constraint notification_batches_kind_check check (kind in ('comments', 'resolved', 'questions', 'messages', 'replies'));
