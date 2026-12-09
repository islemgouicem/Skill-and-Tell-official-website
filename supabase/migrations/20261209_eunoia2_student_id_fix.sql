-- =====================================================================
-- 2026-12-09 · EUNOIA 2nd edition: student ID format fix
-- The site now accepts student IDs with letters (e.g. DZ…), up to 20
-- characters, but the database still required 20YY + 8 digits, so every
-- other ID was rejected and the form showed "We could not save your form".
-- This aligns the database with the API. Safe to re-run.
-- =====================================================================

-- 1. drop every old student_id CHECK on the three tables (whatever its name)
do $$
declare c record;
begin
  for c in
    select con.conrelid::regclass as tbl, con.conname
    from pg_constraint con
    where con.contype = 'c'
      and con.conrelid in ('public.eunoia2_registrations'::regclass,
                           'public.eunoia2_visitors'::regclass,
                           'public.eunoia2_organizers'::regclass)
      and pg_get_constraintdef(con.oid) like '%student_id%'
      and pg_get_constraintdef(con.oid) like '%20(1[5-9]|2[0-9])%'
  loop
    execute format('alter table %s drop constraint %I', c.tbl, c.conname);
  end loop;
end $$;

-- 2. new rule: letters and digits only, 1 to 20 characters
alter table public.eunoia2_registrations drop constraint if exists eunoia2_reg_student_fmt_ck;
alter table public.eunoia2_registrations add constraint eunoia2_reg_student_fmt_ck
  check (student_id is null or student_id ~ '^[A-Za-z0-9]{1,20}$') not valid;

alter table public.eunoia2_visitors drop constraint if exists eunoia2_vis_student_fmt_ck;
alter table public.eunoia2_visitors add constraint eunoia2_vis_student_fmt_ck
  check (student_id ~ '^[A-Za-z0-9]{1,20}$') not valid;

alter table public.eunoia2_organizers drop constraint if exists eunoia2_org_student_fmt_ck;
alter table public.eunoia2_organizers add constraint eunoia2_org_student_fmt_ck
  check (student_id is null or student_id ~ '^[A-Za-z0-9]{1,20}$') not valid;

-- 3. team members: same checks as before, with the new student ID rule
alter table public.eunoia2_registrations drop constraint if exists eunoia2_members_values_ck;
alter table public.eunoia2_registrations add constraint eunoia2_members_values_ck check (
  pg_column_size(members) < 4000 and not jsonb_path_exists(members,
  '$[*] ? (!(@.full_name like_regex "^.{3,100}$" && @.email like_regex "^[^@ ]+@[^@ ]+[.][^@ ]+$"
          && @.phone like_regex "^[+]?[0-9 ().-]{9,20}$" && @.school like_regex "^.{2,120}$"
          && @.year_of_study like_regex "^(1st year|2nd year|3rd year|4th year|5th year|Master / PhD|Other)$"
          && @.student_id like_regex "^[A-Za-z0-9]{1,20}$"))')) not valid;

-- 4. T-shirt sizes are no longer collected: make sure no table still requires one
alter table public.eunoia2_registrations alter column tshirt_size drop not null;
alter table public.eunoia2_organizers    alter column tshirt_size drop not null;

-- 5. check: this should return no rows
select conrelid::regclass, conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid in ('public.eunoia2_registrations'::regclass, 'public.eunoia2_visitors'::regclass, 'public.eunoia2_organizers'::regclass)
  and pg_get_constraintdef(oid) like '%20(1[5-9]|2[0-9])%';
