-- A reader token is shared. The owner secret stays in the creator's browser.
create table public.free_reviews (
  token uuid primary key default gen_random_uuid(),
  owner_hash text not null,
  bucket text not null,
  site text not null check (length(site) between 1 and 500),
  notes jsonb not null default '[]' check (jsonb_array_length(notes) <= 5),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days'
);
create index free_review_expiry on public.free_reviews(expires_at);
create index free_review_quota on public.free_reviews(bucket, created_at);
alter table public.free_reviews enable row level security;
revoke all on public.free_reviews from anon, authenticated, public;
grant all on public.free_reviews to service_role;

create function public.new_free_review(p_bucket text, p_site text, p_hash text)
returns uuid language plpgsql set search_path = '' as $$
declare result uuid;
begin
  perform pg_advisory_xact_lock(hashtext(p_bucket));
  if (select count(*) from public.free_reviews where bucket=p_bucket and created_at>now()-interval '1 hour') >= 5 then
    return null;
  end if;
  insert into public.free_reviews(bucket,site,owner_hash) values(p_bucket,p_site,p_hash) returning token into result;
  return result;
end $$;

create function public.note_free_review(p_token uuid,p_body text)
returns boolean language plpgsql set search_path = '' as $$
begin
  if length(trim(p_body)) not between 1 and 600 then return false; end if;
  update public.free_reviews set notes=notes || jsonb_build_array(jsonb_build_object('body',p_body,'at',now()))
  where token=p_token and expires_at>now() and jsonb_array_length(notes)<5;
  return found;
end $$;

-- Import and revoke the link in one transaction. Project limits still apply.
create function public.keep_free_review(p_token uuid,p_hash text,p_owner uuid,p_client text)
returns uuid language plpgsql set search_path = '' as $$
declare review public.free_reviews; project uuid;
begin
  delete from public.free_reviews where token=p_token and owner_hash=p_hash and expires_at>now() returning * into review;
  if not found then return null; end if;
  insert into public.projects(owner_id,name,client_name,staging_url,language)
    values(p_owner,left('Review · ' || review.site,120),p_client,review.site,'en') returning id into project;
  insert into public.messages(project_id,author_role,author_name,body,created_at)
    select project,'client','Guest reviewer',note->>'body',(note->>'at')::timestamptz from jsonb_array_elements(review.notes) note;
  return project;
end $$;
revoke execute on function public.new_free_review(text,text,text), public.note_free_review(uuid,text), public.keep_free_review(uuid,text,uuid,text) from public,anon,authenticated;
grant execute on function public.new_free_review(text,text,text), public.note_free_review(uuid,text), public.keep_free_review(uuid,text,uuid,text) to service_role;
