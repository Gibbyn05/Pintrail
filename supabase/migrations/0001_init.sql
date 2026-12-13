-- Pintrail v1: skjema, tilgangsregler og lagring.
-- Kjør i Supabase: SQL Editor -> lim inn -> Run (eller `supabase db push`).

create extension if not exists pgcrypto;

-- Tilfeldig, URL-vennlig kode for hemmelige lenker
create or replace function public.random_token(len int default 22)
returns text language sql volatile as $$
  select string_agg(substr('abcdefghijkmnpqrstuvwxyz23456789', (get_byte(gen_random_bytes(1), 0) % 32) + 1, 1), '')
  from generate_series(1, len);
$$;

-- Selgeren (frilanser eller byrå)
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  studio_name text not null default '',
  logo_path text,
  language text not null default 'nb' check (language in ('nb', 'en')),
  created_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  name text not null,
  client_name text not null,
  client_email text,
  staging_url text,
  language text not null default 'nb' check (language in ('nb', 'en')),
  -- To lenker med ulike rettigheter
  client_token text not null unique default public.random_token(22),
  owner_token text not null unique default public.random_token(22),
  -- Kort, offentlig nøkkel som står i skriptlinjen på testsiden
  embed_key text not null unique default public.random_token(8),
  rounds_included int not null default 2 check (rounds_included >= 0),
  current_round int not null default 1 check (current_round >= 1),
  status text not null default 'active' check (status in ('active', 'archived')),
  last_client_activity_at timestamptz,
  last_reminder_at timestamptz,
  reminder_days int not null default 3 check (reminder_days between 1 and 30),
  created_at timestamptz not null default now()
);
create index on public.projects (owner_id);

-- Sjekkliste for innhold: én rad per ting kunden skal levere
create table public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  page text not null,
  title text not null,
  hint text,
  kind text not null default 'text' check (kind in ('text', 'image', 'file')),
  sort int not null default 0,
  content text,
  files jsonb not null default '[]'::jsonb,
  done boolean not null default false,
  updated_at timestamptz not null default now()
);
create index on public.checklist_items (project_id, sort);

-- Lapper på nettsiden
create table public.comments (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  round int not null,
  author_role text not null check (author_role in ('client', 'owner')),
  author_name text not null,
  body text not null check (char_length(body) between 1 and 2000),
  priority text not null default 'mid' check (priority in ('low', 'mid', 'high')),
  status text not null default 'open' check (status in ('open', 'resolved')),
  -- Flere «adresser» for å finne elementet igjen
  page_url text not null,
  page_path text not null,
  selector text,
  text_snippet text,
  text_before text,
  text_after text,
  x_pct real,
  y_pct real,
  viewport_w int,
  device text check (device in ('mobile', 'tablet', 'desktop')),
  user_agent text,
  screenshot_path text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create index on public.comments (project_id, created_at);

-- Formell godkjenning: per side (page_path) eller hele nettsiden (page_path is null)
create table public.approvals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  page_path text,
  round int not null,
  approver_name text not null,
  user_agent text,
  ip text,
  approved_at timestamptz not null default now()
);
create index on public.approvals (project_id, approved_at);

-- Samlede varsler: én rad per mottaker og type, sendes etter 10 minutter uten ny aktivitet
create table public.notification_batches (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects on delete cascade,
  kind text not null check (kind in ('comments', 'resolved')),
  actor_name text not null,
  count int not null default 1,
  first_event_at timestamptz not null default now(),
  last_event_at timestamptz not null default now(),
  sent_at timestamptz
);
create unique index notification_batches_open on public.notification_batches (project_id, kind) where sent_at is null;

-- Legg til én hendelse i åpen bunt (eller start en ny)
create or replace function public.bump_notification(p_project uuid, p_kind text, p_actor text)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into notification_batches (project_id, kind, actor_name)
  values (p_project, p_kind, p_actor)
  on conflict (project_id, kind) where sent_at is null
  do update set count = notification_batches.count + 1, last_event_at = now(), actor_name = excluded.actor_name;
end $$;
revoke all on function public.bump_notification(uuid, text, text) from public, anon, authenticated;

-- Opprett profil automatisk ved registrering
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, studio_name) values (new.id, coalesce(new.raw_user_meta_data->>'studio_name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Tilgang (RLS) ----------
-- Selgeren ser bare egne data. Kunden når aldri databasen direkte:
-- alt kunden gjør går via serveren, som sjekker den hemmelige lenken.
alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.checklist_items enable row level security;
alter table public.comments enable row level security;
alter table public.approvals enable row level security;
alter table public.notification_batches enable row level security;

create policy "egen profil" on public.profiles for all to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "egne prosjekter" on public.projects for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

create policy "sjekkliste i egne prosjekter" on public.checklist_items for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));

create policy "kommentarer i egne prosjekter" on public.comments for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));

create policy "godkjenninger i egne prosjekter" on public.approvals for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and p.owner_id = (select auth.uid())));

-- ---------- Lagring ----------
-- Alle bøtter er private. Filer leses via signerte lenker fra serveren.
insert into storage.buckets (id, name, public, file_size_limit)
values
  ('content', 'content', false, 26214400),       -- innhold fra kunden, maks 25 MB per fil
  ('screenshots', 'screenshots', false, 3145728),-- skjermbilder av lapper
  ('logos', 'logos', false, 2097152)             -- selgerens logo
on conflict (id) do nothing;
