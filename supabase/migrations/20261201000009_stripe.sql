-- Pintrail: kobling til Stripe (abonnement). Kjør i Supabase SQL Editor. Trygg å kjøre flere ganger.
alter table public.profiles add column if not exists stripe_customer_id text;
alter table public.profiles add column if not exists stripe_subscription_id text;
create index if not exists profiles_stripe_customer on public.profiles (stripe_customer_id) where stripe_customer_id is not null;

-- Brukeren kan ikke endre abonnement eller Stripe-kobling selv. Det gjør bare serveren (webhooken).
create or replace function public.protect_profile_billing()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' and current_user not in ('postgres', 'service_role', 'supabase_admin') then
    new.plan := old.plan;
    new.plan_renews_at := old.plan_renews_at;
    new.custom_domain := old.custom_domain;
    new.custom_domain_verified := old.custom_domain_verified;
    new.stripe_customer_id := old.stripe_customer_id;
    new.stripe_subscription_id := old.stripe_subscription_id;
  end if;
  return new;
end $$;
