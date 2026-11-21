-- =====================================================================
-- Skill&Tell Pirates: registration form (skillntell.com/pirates)
-- Run once in Supabase → SQL Editor. Safe to re-run (idempotent).
--
-- Security model
--   • RLS enabled AND forced on the table.
--   • The public (anon) key can only INSERT, and only the applicant's own
--     columns (column-level grant): it cannot read, update or delete rows,
--     and cannot set id, created_at or status.
--   • Every column is validated by CHECK constraints, so a request sent
--     around the website still can't store bad or oversized data.
--   • One application per email (case-insensitive unique index).
--   • Reading the applications: Supabase dashboard / service_role key
--     (bypasses RLS) — never expose that key in the website.
-- =====================================================================

create table if not exists public.pirates_applications (
  id                    uuid primary key default gen_random_uuid(),
  created_at            timestamptz not null default now(),
  status                text not null default 'pending'
                          check (status in ('pending', 'accepted', 'waitlist', 'rejected')),

  -- Step 1: the recruit
  full_name             text not null check (char_length(btrim(full_name)) between 3 and 100),
  email                 text not null check (
                          char_length(email) <= 254
                          and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone                 text not null check (phone ~ '^\+?[0-9]{9,15}$'),
  year_of_study         smallint not null check (year_of_study between 1 and 5),
  field_of_study        text not null check (char_length(btrim(field_of_study)) between 2 and 120),

  -- Step 2: competition interests
  interests             text[] not null check (
                          cardinality(interests) between 1 and 9
                          and interests <@ array[
                            'CTF / Cybersecurity', 'Competitive Programming', 'Hackathons',
                            'AI / Machine Learning', 'Data Science / Datathons', 'Ideathons',
                            'Robotics', 'Innovation', 'Other'
                          ]::text[]),
  other_interest        text check (other_interest is null or char_length(btrim(other_interest)) between 2 and 120),

  -- Step 3: past competitions
  has_competed          boolean not null,
  past_competitions     text check (past_competitions is null or char_length(btrim(past_competitions)) between 2 and 1000),
  past_results          text check (past_results is null or char_length(btrim(past_results)) between 1 and 1000),
  past_role             text check (past_role is null or char_length(btrim(past_role)) between 2 and 300),

  -- Step 4: skills, 1 = Beginner … 5 = Expert
  skill_programming     smallint not null check (skill_programming between 1 and 5),
  skill_problem_solving smallint not null check (skill_problem_solving between 1 and 5),
  skill_cybersecurity   smallint not null check (skill_cybersecurity between 1 and 5),
  skill_ai_ml           smallint not null check (skill_ai_ml between 1 and 5),
  skill_web_dev         smallint not null check (skill_web_dev between 1 and 5),
  skill_data_science    smallint not null check (skill_data_science between 1 and 5),
  skill_public_speaking smallint not null check (skill_public_speaking between 1 and 5),
  skill_teamwork        smallint not null check (skill_teamwork between 1 and 5),

  -- Step 5: proofs (optional)
  github_url            text check (github_url is null or (char_length(github_url) <= 300 and github_url ~* '^https://(www\.)?github\.com/.+')),
  linkedin_url          text check (linkedin_url is null or (char_length(linkedin_url) <= 300 and linkedin_url ~* '^https://([a-z]{2,3}\.)?linkedin\.com/.+')),
  portfolio_url         text check (portfolio_url is null or (char_length(portfolio_url) <= 300 and portfolio_url ~* '^https?://[^[:space:]]+\.[^[:space:]]+')),
  competition_profiles  text check (competition_profiles is null or char_length(competition_profiles) <= 1500),

  -- "Other" interest must be described exactly when "Other" is picked
  constraint pirates_other_interest_ck check (
    ('Other' = any (interests)) = (other_interest is not null)
  ),
  -- Past-competition answers are required for "Yes" and must be empty for "No"
  constraint pirates_past_details_ck check (
    (has_competed and past_competitions is not null and past_results is not null and past_role is not null)
    or (not has_competed and past_competitions is null and past_results is null and past_role is null)
  )
);

comment on table public.pirates_applications is 'Skill&Tell Pirates applications from skillntell.com/pirates (insert-only for the public key).';

-- One application per email, whatever the casing
create unique index if not exists pirates_applications_email_key
  on public.pirates_applications (lower(email));
create index if not exists pirates_applications_created_at_idx
  on public.pirates_applications (created_at desc);

-- ---------- Row Level Security ----------
alter table public.pirates_applications enable row level security;
alter table public.pirates_applications force row level security;

-- Start from zero privileges, then allow exactly what the form needs
revoke all on table public.pirates_applications from anon, authenticated, public;

grant insert (
  full_name, email, phone, year_of_study, field_of_study,
  interests, other_interest,
  has_competed, past_competitions, past_results, past_role,
  skill_programming, skill_problem_solving, skill_cybersecurity, skill_ai_ml,
  skill_web_dev, skill_data_science, skill_public_speaking, skill_teamwork,
  github_url, linkedin_url, portfolio_url, competition_profiles
) on table public.pirates_applications to anon, authenticated;

drop policy if exists "pirates_public_insert" on public.pirates_applications;
create policy "pirates_public_insert"
  on public.pirates_applications
  for insert
  to anon, authenticated
  with check (status = 'pending');

-- No SELECT / UPDATE / DELETE policies on purpose: the public key can't read
-- or change anything. Review applications from the Supabase dashboard.
