-- Pintrail: abonnement (Gratis, Solo, Byrå), team med invitasjoner og eget domene.
-- Kjør i Supabase: SQL Editor -> lim inn -> Run. Trygg å kjøre flere ganger.

-- ---------- Abonnement på profilen ----------
alter table public.profiles add column if not exists plan text not null default 'free';
alter table public.profiles drop constraint if exists profiles_plan_check;
alter table public.profiles add constraint profiles_plan_check check (plan in ('free', 'solo', 'byra'));
alter table public.profiles add column if not exists plan_renews_at timestamptz;
alter table public.profiles add column if not exists custom_domain text;
alter table public.profiles add column if not exists custom_domain_verified boolean not null default false;
create unique index if not exists profiles_custom_domain_key on public.profiles (lower(custom_domain)) where custom_domain is not null;

-- Brukeren kan ikke endre abonnement eller domene selv. Det gjør bare serveren (service role),
-- etter betaling eller kontroll av domenet.
create or replace function public.protect_profile_billing()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' and current_user not in ('postgres', 'service_role', 'supabase_admin') then
    new.plan := old.plan;
    new.plan_renews_at := old.plan_renews_at;
    new.custom_domain := old.custom_domain;
    new.custom_domain_verified := old.custom_domain_verified;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile_billing on public.profiles;
create trigger protect_profile_billing before update on public.profiles
  for each row execute function public.protect_profile_billing();

-- ---------- Team (Byrå) ----------
-- Et team er eierens arbeidsflate. Hver bruker kan være med i ett team.
create table if not exists public.team_members (
  user_id uuid primary key references auth.users on delete cascade,
  owner_id uuid not null references auth.users on delete cascade,
  role text not null default 'member' check (role in ('admin', 'member')),
  created_at timestamptz not null default now(),
  check (owner_id <> user_id)
);
create index if not exists team_members_owner on public.team_members (owner_id);

create table if not exists public.team_invites (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  email text not null,
  token text not null unique default public.random_token(32),
  invited_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz
);
create unique index if not exists team_invites_open on public.team_invites (owner_id, lower(email)) where accepted_at is null;

-- Bare serveren leser og skriver team og invitasjoner (etter egne kontroller).
alter table public.team_members enable row level security;
alter table public.team_invites enable row level security;

-- Har innlogget bruker tilgang til arbeidsflaten til «owner»?
create or replace function public.can_access(owner uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select owner = auth.uid()
    or exists (select 1 from team_members m where m.user_id = auth.uid() and m.owner_id = owner);
$$;
revoke all on function public.can_access(uuid) from public, anon;
grant execute on function public.can_access(uuid) to authenticated;

-- Teammedlemmer jobber i eierens prosjekter.
drop policy if exists "egne prosjekter" on public.projects;
create policy "egne prosjekter" on public.projects for all to authenticated
  using (public.can_access(owner_id)) with check (public.can_access(owner_id));

drop policy if exists "sjekkliste i egne prosjekter" on public.checklist_items;
create policy "sjekkliste i egne prosjekter" on public.checklist_items for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and public.can_access(p.owner_id)))
  with check (exists (select 1 from public.projects p where p.id = project_id and public.can_access(p.owner_id)));

drop policy if exists "kommentarer i egne prosjekter" on public.comments;
create policy "kommentarer i egne prosjekter" on public.comments for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and public.can_access(p.owner_id)))
  with check (exists (select 1 from public.projects p where p.id = project_id and public.can_access(p.owner_id)));

drop policy if exists "godkjenninger i egne prosjekter" on public.approvals;
create policy "godkjenninger i egne prosjekter" on public.approvals for select to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and public.can_access(p.owner_id)));

-- ---------- Grense for aktive prosjekter ----------
-- Gratis: 1, Solo: 10, Byrå: ubegrenset. Gjelder både nye og gjenåpnede prosjekter.
create or replace function public.enforce_project_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  lim int;
  n int;
begin
  if new.status <> 'active' then return new; end if;
  if tg_op = 'UPDATE' and old.status = 'active' then return new; end if;
  select case coalesce(plan, 'free') when 'free' then 1 when 'solo' then 10 else null end
    into lim from profiles where id = new.owner_id;
  if lim is null and not found then lim := 1; end if;
  if lim is not null then
    select count(*) into n from projects where owner_id = new.owner_id and status = 'active' and id <> new.id;
    if n >= lim then raise exception 'project_limit' using errcode = 'P0001'; end if;
  end if;
  return new;
end $$;
drop trigger if exists enforce_project_limit on public.projects;
create trigger enforce_project_limit before insert or update of status on public.projects
  for each row execute function public.enforce_project_limit();
