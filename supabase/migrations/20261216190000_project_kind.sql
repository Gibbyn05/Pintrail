-- Prosjekttype: 'website' (nettside med kommentarer på siden) eller 'files' (logo, branding, trykk: filer som gjennomgås og godkjennes).
alter table public.projects add column if not exists kind text not null default 'website';
alter table public.projects drop constraint if exists projects_kind_check;
alter table public.projects add constraint projects_kind_check check (kind in ('website', 'files'));
