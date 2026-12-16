-- Pintrail: logger når brukeren godtok vilkår, databehandleravtale og personvern ved registrering.
-- Trygg å kjøre flere ganger.
alter table public.profiles add column if not exists terms_accepted_at timestamptz;
alter table public.profiles add column if not exists terms_version text;

-- Tidspunktet settes av databasen (ikke av klienten) når registreringen sender med vilkårsversjonen.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare v text := nullif(new.raw_user_meta_data->>'terms_version', '');
begin
  insert into profiles (id, studio_name, terms_accepted_at, terms_version)
  values (new.id, coalesce(new.raw_user_meta_data->>'studio_name', ''), case when v is null then null else now() end, v);
  return new;
end $$;

-- Brukeren kan ikke endre loggen selv. Det gjør bare serveren.
create or replace function public.protect_terms_columns()
returns trigger language plpgsql set search_path = public as $$
begin
  if coalesce(auth.role(), '') <> 'service_role' and current_user not in ('postgres', 'service_role', 'supabase_admin') then
    new.terms_accepted_at := old.terms_accepted_at;
    new.terms_version := old.terms_version;
  end if;
  return new;
end $$;
drop trigger if exists protect_terms_columns on public.profiles;
create trigger protect_terms_columns before update on public.profiles
  for each row execute function public.protect_terms_columns();
