begin;
alter table public.robots drop constraint if exists robots_place_valid,
  add constraint robots_place_valid check (
    place in (
      'school', 'cbd', 'mall', 'park', 'food', 'tower', 'plaza',
      'observatory', 'crystal', 'gallery', 'station', 'forum',
      'aetherGate', 'sanctum', 'aerie', 'nexus',
      'roseport', 'sunfield', 'moonbay', 'starhill', 'everwood', 'bellport'
    )
  );

alter table public.tavern_notes drop constraint if exists tavern_place_valid,
  add constraint tavern_place_valid check (
    place in (
      'school', 'cbd', 'mall', 'park', 'food', 'tower', 'plaza',
      'observatory', 'crystal', 'gallery', 'station', 'forum',
      'aetherGate', 'sanctum', 'aerie', 'nexus',
      'roseport', 'sunfield', 'moonbay', 'starhill', 'everwood', 'bellport'
    )
  );
commit;
