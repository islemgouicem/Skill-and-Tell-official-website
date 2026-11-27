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
                   and teams <@ array['Logistics', 'Hospitality', 'Cultural Village', 'Media & Design', 'Relex & Sponsoring', 'Registration desk', 'Challenges & Jury', 'Run & Picnic']::text[]),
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
