-- Fakturaer til egen oversikt (Pintrail lager ikke selve fakturaen).
create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  project_id uuid not null references public.projects on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  amount numeric(12, 2) not null check (amount >= 0),
  due_date date,
  status text not null default 'planned' check (status in ('planned', 'sent', 'paid')),
  paid_at timestamptz,
  note text check (char_length(note) <= 500),
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists invoices_owner on public.invoices (owner_id, status, due_date);
create index if not exists invoices_project on public.invoices (project_id);
alter table public.invoices enable row level security;
drop policy if exists "fakturaer i eget team" on public.invoices;
create policy "fakturaer i eget team" on public.invoices for all to authenticated
  using (public.can_access(owner_id)) with check (public.can_access(owner_id));
