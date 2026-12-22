-- Weekly quota for the public Prompt Optimizer. The bucket is a keyed hash of the
-- visitor's network address, never the address itself. Rows are removed after a week.
create table public.prompt_uses (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  created_at timestamptz not null default now()
);
create index prompt_uses_bucket on public.prompt_uses(bucket, created_at);
create index prompt_uses_created on public.prompt_uses(created_at);
alter table public.prompt_uses enable row level security;
revoke all on public.prompt_uses from anon, authenticated, public;
grant all on public.prompt_uses to service_role;

-- Reserve one prompt. The lock keeps parallel requests from passing either limit.
create function public.take_prompt(p_bucket text, p_weekly int, p_daily_total int)
returns jsonb language plpgsql set search_path = '' as $$
declare used int; oldest timestamptz; use_id uuid;
begin
  perform pg_advisory_xact_lock(hashtext('take_prompt'));
  delete from public.prompt_uses where created_at <= now() - interval '7 days';
  select count(*), min(created_at) into used, oldest from public.prompt_uses where bucket = p_bucket;
  if used >= p_weekly then
    return jsonb_build_object('status', 'weekly', 'next', oldest + interval '7 days');
  end if;
  if (select count(*) from public.prompt_uses where created_at > now() - interval '1 day') >= p_daily_total then
    return jsonb_build_object('status', 'busy');
  end if;
  insert into public.prompt_uses(bucket) values (p_bucket) returning id into use_id;
  return jsonb_build_object('status', 'ok', 'id', use_id, 'left', p_weekly - used - 1);
end $$;
revoke execute on function public.take_prompt(text, int, int) from public, anon, authenticated;
grant execute on function public.take_prompt(text, int, int) to service_role;
