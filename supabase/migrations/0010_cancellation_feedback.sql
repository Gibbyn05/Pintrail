-- Hvorfor sier folk opp? Svaret kommer fra Stripes kundeportal og lagres her via webhooken.
-- Beholdes selv om kontoen slettes (derfor ingen fremmednøkkel), og leses bare med service-nøkkelen / SQL.
create table if not exists public.cancellation_feedback (
  id uuid primary key default gen_random_uuid(),
  subscription_id text not null unique,
  customer_id text,
  owner_id uuid,
  plan text,
  period text,
  reason text,
  comment text,
  canceled_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.cancellation_feedback enable row level security;
