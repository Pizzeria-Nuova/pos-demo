-- b38.232: ferie/riposo per account (colonne su staff_access). Solo aggiunta; da eseguire sul database della filiale con approvazione.
alter table public.staff_access
  add column if not exists off_from date,
  add column if not exists off_to date,
  add column if not exists off_msg text;
-- Rollback (dopo il revert del codice):
-- alter table public.staff_access drop column if exists off_from, drop column if exists off_to, drop column if exists off_msg;
