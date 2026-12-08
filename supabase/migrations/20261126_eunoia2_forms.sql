-- =====================================================================
-- EUNOIA 2nd edition: participant registrations + crew applications
-- (skillntell.com/register/eunoia-2nd). Run once in Supabase → SQL Editor.
-- Safe to re-run (idempotent).
--
-- Security model
--   • RLS enabled AND forced, and every privilege revoked from anon /
--     authenticated: the public key can do nothing at all.
--   • The site writes through /api/eunoia-2nd, server-side, with the
--     service_role key (which bypasses RLS). Never expose that key.
--   • CHECK constraints re-validate every column.
-- =====================================================================

create table if not exists public.eunoia2_registrations (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  status         text not null default 'pending' check (status in ('pending', 'confirmed', 'waitlist', 'rejected')),
  reference      text not null unique check (char_length(reference) between 6 and 20),
  track          text not null check (track in ('ideathon', 'business', 'run')),
  team_name      text check (team_name is null or char_length(btrim(team_name)) between 2 and 60),
  members        jsonb not null default '[]'::jsonb check (jsonb_typeof(members) = 'array' and jsonb_array_length(members) <= 3),
  full_name      text not null check (char_length(btrim(full_name)) between 3 and 100),
  email          text not null check (char_length(email) <= 160 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone          text not null check (phone ~ '^\+?[0-9 ().-]{9,20}$'),
  school         text not null check (char_length(btrim(school)) between 2 and 120),
  year_of_study  text not null check (year_of_study in ('1st year', '2nd year', '3rd year', '4th year', '5th year', 'Master / PhD', 'Other')),
  tshirt_size    text not null check (tshirt_size in ('XS', 'S', 'M', 'L', 'XL', 'XXL')),
  motivation     text check (motivation is null or char_length(motivation) <= 1200),
  discovery      text check (discovery is null or char_length(discovery) <= 40),
  -- every teammate carries the same details as the team leader
  constraint eunoia2_members_shape_ck check (
    not jsonb_path_exists(members, '$[*] ? (!(exists(@.full_name) && exists(@.email) && exists(@.phone) && exists(@.school) && exists(@.year_of_study) && exists(@.tshirt_size)))')
  ),
  -- challenge tracks are team-based (leader + 3 teammates), the run is solo
  constraint eunoia2_team_shape_ck check (
    (track in ('ideathon', 'business') and team_name is not null and jsonb_array_length(members) = 3)
    or (track = 'run' and team_name is null and jsonb_array_length(members) = 0)
  )
);

-- for databases created before the member-shape rule existed
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'eunoia2_members_shape_ck') then
    alter table public.eunoia2_registrations add constraint eunoia2_members_shape_ck check (
      not jsonb_path_exists(members, '$[*] ? (!(exists(@.full_name) && exists(@.email) && exists(@.phone) && exists(@.school) && exists(@.year_of_study) && exists(@.tshirt_size)))')
    );
  end if;
end $$;

comment on column public.eunoia2_registrations.members is 'Teammates 2 to 4: [{full_name, email, phone, school, year_of_study, tshirt_size}]. The leader is stored in the row columns.';
comment on table public.eunoia2_registrations is 'EUNOIA 2nd edition registrations (Ideathon, Business Challenge, EUNOIA Run). Written only by /api/eunoia-2nd.';

create unique index if not exists eunoia2_registrations_email_track_key on public.eunoia2_registrations (track, lower(email));
create unique index if not exists eunoia2_registrations_team_key on public.eunoia2_registrations (track, lower(team_name)) where team_name is not null;
create index if not exists eunoia2_registrations_created_idx on public.eunoia2_registrations (created_at desc);

create table if not exists public.eunoia2_organizers (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  status         text not null default 'pending' check (status in ('pending', 'accepted', 'waitlist', 'rejected')),
  reference      text not null unique check (char_length(reference) between 6 and 20),
  full_name      text not null check (char_length(btrim(full_name)) between 3 and 100),
  email          text not null check (char_length(email) <= 160 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone          text not null check (phone ~ '^\+?[0-9 ().-]{9,20}$'),
  school         text not null check (char_length(btrim(school)) between 2 and 120),
  year_of_study  text not null check (year_of_study in ('1st year', '2nd year', '3rd year', '4th year', '5th year', 'Master / PhD', 'Other')),
  tshirt_size    text not null check (tshirt_size in ('XS', 'S', 'M', 'L', 'XL', 'XXL')),
  teams          text[] not null check (
                   cardinality(teams) between 1 and 3
                   and teams <@ array['Logistics', 'Hospitality', 'Cultural Village', 'Media', 'Media & Design', 'Relex & Sponsoring', 'Registration desk', 'Challenges & Jury', 'Run & Picnic']::text[]),
  availability   text[] not null check (cardinality(availability) between 1 and 3 and availability <@ array['prep', 'setup', 'day']::text[]),
  experience     text check (experience is null or char_length(experience) <= 1200),
  motivation     text not null check (char_length(btrim(motivation)) between 30 and 1200),
  briefing       boolean not null default false
);

comment on table public.eunoia2_organizers is 'EUNOIA 2nd edition crew applications. Written only by /api/eunoia-2nd.';

create unique index if not exists eunoia2_organizers_email_key on public.eunoia2_organizers (lower(email));
create index if not exists eunoia2_organizers_created_idx on public.eunoia2_organizers (created_at desc);

-- ---------- lock both tables down ----------
alter table public.eunoia2_registrations enable row level security;
alter table public.eunoia2_registrations force row level security;
alter table public.eunoia2_organizers enable row level security;
alter table public.eunoia2_organizers force row level security;

revoke all on table public.eunoia2_registrations from anon, authenticated, public;
revoke all on table public.eunoia2_organizers from anon, authenticated, public;

-- ---------------------------------------------------------------------------
-- Access (added 2026-11-27): the site inserts with the anon key, like the other
-- registration tables. Only HR admins (dashboard) can read. No client updates or deletes.
grant insert on public.eunoia2_registrations, public.eunoia2_organizers to anon;
grant select on public.eunoia2_registrations, public.eunoia2_organizers to authenticated;

drop policy if exists "eunoia2: public insert" on public.eunoia2_registrations;
create policy "eunoia2: public insert" on public.eunoia2_registrations for insert to anon with check (true);
drop policy if exists "eunoia2: admins read" on public.eunoia2_registrations;
create policy "eunoia2: admins read" on public.eunoia2_registrations for select to authenticated using (public.is_hr_admin());

drop policy if exists "eunoia2: public insert" on public.eunoia2_organizers;
create policy "eunoia2: public insert" on public.eunoia2_organizers for insert to anon with check (true);
drop policy if exists "eunoia2: admins read" on public.eunoia2_organizers;
create policy "eunoia2: admins read" on public.eunoia2_organizers for select to authenticated using (public.is_hr_admin());

-- (2026-11-27) the "news after the event" checkbox was removed from the form
alter table public.eunoia2_registrations drop column if exists news_opt_in;

-- =====================================================================
-- 2026-12-05 update
--   * one Ideathon with two challenges, solo registration (teams drawn on the day)
--   * the Business Challenge and Run registrations are gone
--   * new visitor registrations
--   * student ID (20YY + 8 digits) required for everyone
-- Old rows are kept: the new rules are NOT VALID, so they apply to new rows only.
-- =====================================================================

-- ---------- participants (Ideathon) ----------
alter table public.eunoia2_registrations drop constraint if exists eunoia2_team_shape_ck;
drop index if exists public.eunoia2_registrations_email_track_key;
drop index if exists public.eunoia2_registrations_team_key;

alter table public.eunoia2_registrations
  add column if not exists challenge text check (challenge in ('off_the_grid', 'open_canvas', 'no_preference')),
  add column if not exists student_id text check (student_id ~ '^20(1[5-9]|2[0-9])[0-9]{8}$'),
  add column if not exists visitor_fallback boolean not null default false;

alter table public.eunoia2_registrations drop constraint if exists eunoia2_reg_solo_ck;
alter table public.eunoia2_registrations add constraint eunoia2_reg_solo_ck check (
  track = 'ideathon' and challenge is not null and student_id is not null
  and team_name is null and jsonb_array_length(members) = 0
) not valid;

create unique index if not exists eunoia2_registrations_email_key on public.eunoia2_registrations (lower(email));
create unique index if not exists eunoia2_registrations_student_key on public.eunoia2_registrations (student_id) where student_id is not null;

comment on column public.eunoia2_registrations.challenge is 'Ideathon challenge: off_the_grid | open_canvas. Teams are drawn on the day.';
comment on column public.eunoia2_registrations.visitor_fallback is 'true = if not selected for the Ideathon, register this person as a visitor.';
comment on table public.eunoia2_registrations is 'EUNOIA 2nd edition Ideathon registrations (solo, teams drawn on the day). Rows before 2026-12-05 are from the old team format.';

-- ---------- visitors ----------
create table if not exists public.eunoia2_visitors (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  reference      text not null unique check (char_length(reference) between 6 and 20),
  full_name      text not null check (char_length(btrim(full_name)) between 3 and 100),
  email          text not null check (char_length(email) <= 160 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone          text not null check (phone ~ '^\+?[0-9 ().-]{9,20}$'),
  school         text not null check (char_length(btrim(school)) between 2 and 120),
  year_of_study  text not null check (year_of_study in ('1st year', '2nd year', '3rd year', '4th year', '5th year', 'Master / PhD', 'Other')),
  student_id     text not null check (student_id ~ '^20(1[5-9]|2[0-9])[0-9]{8}$'),
  interests      text[] not null default '{}' check (interests <@ array['village', 'activities', 'trainings', 'pitches']::text[]),
  discovery      text check (discovery is null or char_length(discovery) <= 40)
);
comment on table public.eunoia2_visitors is 'EUNOIA 2nd edition visitors (stands, activities, trainings). Ideathon applicants who chose the visitor fallback stay in eunoia2_registrations.';

create unique index if not exists eunoia2_visitors_email_key on public.eunoia2_visitors (lower(email));
create unique index if not exists eunoia2_visitors_student_key on public.eunoia2_visitors (student_id);
create index if not exists eunoia2_visitors_created_idx on public.eunoia2_visitors (created_at desc);

alter table public.eunoia2_visitors enable row level security;
alter table public.eunoia2_visitors force row level security;
revoke all on table public.eunoia2_visitors from anon, authenticated, public;
grant insert on public.eunoia2_visitors to anon;
grant select on public.eunoia2_visitors to authenticated;
drop policy if exists "eunoia2: public insert" on public.eunoia2_visitors;
create policy "eunoia2: public insert" on public.eunoia2_visitors for insert to anon with check (true);
drop policy if exists "eunoia2: admins read" on public.eunoia2_visitors;
create policy "eunoia2: admins read" on public.eunoia2_visitors for select to authenticated using (public.is_hr_admin());

-- ---------- organizers ----------
alter table public.eunoia2_organizers
  add column if not exists student_id text check (student_id ~ '^20(1[5-9]|2[0-9])[0-9]{8}$');
alter table public.eunoia2_organizers drop constraint if exists eunoia2_org_student_ck;
alter table public.eunoia2_organizers add constraint eunoia2_org_student_ck check (student_id is not null) not valid;
create unique index if not exists eunoia2_organizers_student_key on public.eunoia2_organizers (student_id) where student_id is not null;

-- (2026-12-05, later) participants must pick a challenge explicitly: "no preference" removed
alter table public.eunoia2_registrations drop constraint if exists eunoia2_registrations_challenge_check;
alter table public.eunoia2_registrations add constraint eunoia2_registrations_challenge_check check (challenge in ('off_the_grid', 'open_canvas'));
comment on column public.eunoia2_registrations.challenge is 'Ideathon challenge chosen by the participant: off_the_grid (no computers, phones or internet) | open_canvas (usual tools). Teams are drawn on the day.';

-- (2026-12-06) back to team registration (leader + 3 members, each with student ID), one challenge per team;
-- T-shirt sizes are no longer collected anywhere
alter table public.eunoia2_registrations drop constraint if exists eunoia2_reg_solo_ck;
alter table public.eunoia2_registrations drop constraint if exists eunoia2_members_shape_ck;
alter table public.eunoia2_registrations add constraint eunoia2_members_shape_ck check (
  not jsonb_path_exists(members, '$[*] ? (!(exists(@.full_name) && exists(@.email) && exists(@.phone) && exists(@.school) && exists(@.year_of_study) && exists(@.student_id)))')
);
alter table public.eunoia2_registrations drop constraint if exists eunoia2_reg_team_ck;
alter table public.eunoia2_registrations add constraint eunoia2_reg_team_ck check (
  track = 'ideathon' and challenge is not null and student_id is not null
  and team_name is not null and jsonb_array_length(members) = 3
) not valid;
create unique index if not exists eunoia2_registrations_team_name_key on public.eunoia2_registrations (lower(team_name)) where team_name is not null;
comment on column public.eunoia2_registrations.members is 'Members 2 to 4: [{full_name, email, phone, school, year_of_study, student_id}]. The team leader is stored in the row columns.';
comment on column public.eunoia2_registrations.visitor_fallback is 'true = if the team is not selected for the Ideathon, register its members as visitors.';
alter table public.eunoia2_organizers alter column tshirt_size drop not null;

-- =====================================================================
-- 2026-12-06 · security hardening (anon key is public, so the DB enforces everything)
-- =====================================================================

-- 1. anon may only fill the form columns (never id, created_at, status, tshirt_size)
revoke insert on public.eunoia2_registrations, public.eunoia2_visitors, public.eunoia2_organizers from anon;
grant insert (reference, track, team_name, members, challenge, full_name, email, phone, school, year_of_study,
              student_id, motivation, discovery, visitor_fallback) on public.eunoia2_registrations to anon;
grant insert (reference, full_name, email, phone, school, year_of_study, student_id, interests, discovery)
  on public.eunoia2_visitors to anon;
grant insert (reference, full_name, email, phone, school, year_of_study, student_id, teams, availability,
              experience, motivation, briefing) on public.eunoia2_organizers to anon;

-- 2. reference format (new rows only; old test rows are left alone)
alter table public.eunoia2_registrations add constraint eunoia2_reg_ref_fmt_ck check (reference ~ '^IDEA-[0-9A-F]{6}$') not valid;
alter table public.eunoia2_visitors      add constraint eunoia2_vis_ref_fmt_ck check (reference ~ '^VIS-[0-9A-F]{6}$') not valid;
alter table public.eunoia2_organizers    add constraint eunoia2_org_ref_fmt_ck check (reference ~ '^CREW-[0-9A-F]{6}$') not valid;

-- 3. every team member is checked like the leader
alter table public.eunoia2_registrations add constraint eunoia2_members_values_ck check (
  pg_column_size(members) < 4000 and not jsonb_path_exists(members,
  '$[*] ? (!(@.full_name like_regex "^.{3,100}$" && @.email like_regex "^[^@ ]+@[^@ ]+[.][^@ ]+$"
          && @.phone like_regex "^[+]?[0-9 ().-]{9,20}$" && @.school like_regex "^.{2,120}$"
          && @.year_of_study like_regex "^(1st year|2nd year|3rd year|4th year|5th year|Master / PhD|Other)$"
          && @.student_id like_regex "^20(1[5-9]|2[0-9])[0-9]{8}$"))'));

-- 4. flood guard + no person in two teams (leader or member)
create or replace function public.eunoia2_before_insert()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  recent int;
  ids text[];
  emails text[];
begin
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
