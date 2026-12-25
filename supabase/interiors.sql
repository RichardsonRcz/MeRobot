begin;
alter table public.robots drop constraint if exists robots_interior_valid;
alter table public.robots add constraint robots_interior_valid check (
    interior is null or interior in ('school', 'mall', 'food', 'observatory', 'crystal', 'gallery', 'nexus',
      'plaza', 'sanctum', 'station', 'cbd', 'sunfield',
      'park', 'tower', 'everwood', 'forum', 'aetherGate', 'aerie', 'bellport', 'moonbay', 'starhill', 'roseport')
  );
commit;
