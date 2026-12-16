-- Videogjennomgang: video som filtype, tidspunkt (sekunder) på lappene og 50 MB i lageret.
alter table public.review_files drop constraint if exists review_files_kind_check;
alter table public.review_files add constraint review_files_kind_check check (kind in ('image', 'pdf', 'video'));
alter table public.comments add column if not exists time_sec numeric(10, 2);
-- 50 MB er taket på Supabase Free. Hev denne (og MAX_REVIEW_VIDEO i lib/review.ts) hvis planen oppgraderes.
update storage.buckets set file_size_limit = 52428800 where id = 'content';
-- Millisekund-presisjon på tidspunkt
alter table public.comments alter column time_sec type numeric(10, 3);
