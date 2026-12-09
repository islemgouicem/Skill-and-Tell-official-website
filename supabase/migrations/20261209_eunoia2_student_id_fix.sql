-- =====================================================================
-- 2026-12-09 · EUNOIA 2nd edition: student ID format fix + closing times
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

-- 5. closing times (Algeria time, UTC+01:00), enforced by the database clock:
--    organisers close 10 Dec 2026 at 00:00, Ideathon teams and visitors close 10 Dec 2026 at 18:00.
--    Same function as before (flood guard + no person in two teams), plus the closing check first.
create or replace function public.eunoia2_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  recent int;
  ids text[];
  emails text[];
  closes timestamptz;
begin
  closes := case TG_TABLE_NAME
    when 'eunoia2_organizers'    then timestamptz '2026-12-10 00:00:00+01'
    when 'eunoia2_registrations' then timestamptz '2026-12-10 18:00:00+01'
    when 'eunoia2_visitors'      then timestamptz '2026-12-10 18:00:00+01'
  end;
  if closes is not null and now() >= closes then
    raise exception 'eunoia2_closed' using errcode = 'P0001';
  end if;

  execute format('select count(*) from public.%I where created_at > now() - interval ''1 minute''', TG_TABLE_NAME) into recent;
  if recent >= 40 then
    raise exception 'eunoia2_rate_limited' using errcode = 'P0001';
  end if;
  if TG_TABLE_NAME = 'eunoia2_registrations' then
    ids    := array[new.student_id]   || array(select m->>'student_id'    from jsonb_array_elements(new.members) m);
    emails := array[lower(new.email)] || array(select lower(m->>'email') from jsonb_array_elements(new.members) m);
    if (select count(distinct x) from unnest(ids) x) <> cardinality(ids) then
      raise exception 'duplicate key: eunoia2 student_id repeated inside the team' using errcode = '23505';
    end if;
    if (select count(distinct x) from unnest(emails) x) <> cardinality(emails) then
      raise exception 'duplicate key: eunoia2 email repeated inside the team' using errcode = '23505';
    end if;
    if exists (select 1 from public.eunoia2_registrations r
               where r.student_id = any(ids)
                  or exists (select 1 from jsonb_array_elements(r.members) m where m->>'student_id' = any(ids))) then
      raise exception 'duplicate key: eunoia2 student_id already in a team' using errcode = '23505';
    end if;
    if exists (select 1 from public.eunoia2_registrations r
               where lower(r.email) = any(emails)
                  or exists (select 1 from jsonb_array_elements(r.members) m where lower(m->>'email') = any(emails))) then
      raise exception 'duplicate key: eunoia2 email already in a team' using errcode = '23505';
    end if;
  end if;
  return new;
end $$;
revoke execute on function public.eunoia2_before_insert() from public, anon, authenticated;

drop trigger if exists eunoia2_before_insert on public.eunoia2_registrations;
drop trigger if exists eunoia2_before_insert on public.eunoia2_visitors;
drop trigger if exists eunoia2_before_insert on public.eunoia2_organizers;
create trigger eunoia2_before_insert before insert on public.eunoia2_registrations for each row execute function public.eunoia2_before_insert();
create trigger eunoia2_before_insert before insert on public.eunoia2_visitors      for each row execute function public.eunoia2_before_insert();
create trigger eunoia2_before_insert before insert on public.eunoia2_organizers    for each row execute function public.eunoia2_before_insert();

-- 6. check: this should return no rows
select conrelid::regclass, conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid in ('public.eunoia2_registrations'::regclass, 'public.eunoia2_visitors'::regclass, 'public.eunoia2_organizers'::regclass)
  and pg_get_constraintdef(oid) like '%20(1[5-9]|2[0-9])%';
