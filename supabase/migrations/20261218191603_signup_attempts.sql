-- Begrenser hvor mange kontoer som kan opprettes fra samme nettverk på kort tid.
-- Vi lagrer aldri selve IP-adressen, bare en hash med hemmelig salt, og rader eldre enn ett døgn slettes.
create table if not exists public.signup_attempts (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists signup_attempts_ip_time on public.signup_attempts (ip_hash, created_at desc);
alter table public.signup_attempts enable row level security;
