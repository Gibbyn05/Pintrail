-- Samlet varsel til kunden når selgeren legger til nye spørsmål.
alter table public.notification_batches drop constraint if exists notification_batches_kind_check;
alter table public.notification_batches
  add constraint notification_batches_kind_check check (kind in ('comments', 'resolved', 'questions'));
