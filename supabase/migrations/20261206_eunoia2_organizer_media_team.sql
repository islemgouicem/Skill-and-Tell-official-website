-- Keep existing applications valid while allowing the new Media option.
-- The public API now accepts only one of these values for new applications.
alter table public.eunoia2_organizers
  drop constraint if exists eunoia2_organizers_teams_check;

alter table public.eunoia2_organizers
  add constraint eunoia2_organizers_teams_check check (
    cardinality(teams) between 1 and 3
    and teams <@ array[
      'Logistics',
      'Hospitality',
      'Cultural Village',
      'Media',
      'Media & Design',
      'Relex & Sponsoring',
      'Registration desk',
      'Challenges & Jury',
      'Run & Picnic'
    ]::text[]
  );
