-- Publish Museum collection changes so the home-page featured artwork can update live.
-- The client still re-queries only published collections and obtains media URLs through
-- the server-side signed-URL function; no private storage paths are exposed.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1
       from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'museum_collections'
     )
  then
    alter publication supabase_realtime add table public.museum_collections;
  end if;
end
$$;

alter table public.museum_collections replica identity full;
