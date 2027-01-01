-- Museum community collections: private media, owner-scoped writes, and public approved content.
create table if not exists public.museum_collections (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 90),
  description text not null default '' check (char_length(description) <= 500),
  status text not null default 'draft' check (status in ('draft', 'pending', 'published', 'rejected', 'removed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.museum_images (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.museum_collections(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null unique,
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  byte_size bigint not null check (byte_size between 1 and 8388608),
  alt_text text not null default '' check (char_length(alt_text) <= 180),
  position integer not null default 0 check (position >= 0),
  moderation_status text not null default 'pending' check (moderation_status in ('pending', 'approved', 'rejected', 'review')),
  moderation_reason text,
  moderated_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.museum_likes (
  collection_id uuid not null references public.museum_collections(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (collection_id, user_id)
);

create table if not exists public.museum_comments (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.museum_collections(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table if not exists public.museum_reports (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references public.museum_collections(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reason text not null check (reason in ('explicit_content', 'harassment', 'copyright', 'spam', 'other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open', 'reviewed', 'actioned', 'dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists museum_collections_public_feed_idx
  on public.museum_collections (created_at desc) where status = 'published';
create index if not exists museum_collections_owner_idx
  on public.museum_collections (owner_id, created_at desc);
create index if not exists museum_images_collection_order_idx
  on public.museum_images (collection_id, position, created_at);
create index if not exists museum_images_moderation_idx
  on public.museum_images (moderation_status, created_at);
create index if not exists museum_comments_collection_idx
  on public.museum_comments (collection_id, created_at);
create index if not exists museum_reports_queue_idx
  on public.museum_reports (status, created_at);

create or replace function public.museum_touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger museum_collections_touch_updated_at
before update on public.museum_collections
for each row execute function public.museum_touch_updated_at();

-- Clients may submit drafts and revise their own published collection metadata,
-- but only trusted server-side moderation can publish, reject, or remove a collection.
create or replace function public.museum_protect_collection_fields()
returns trigger language plpgsql as $
begin
  if auth.uid() is not null and (
    new.owner_id is distinct from old.owner_id or
    (new.status is distinct from old.status and not (
      (old.status = 'draft' and new.status = 'pending') or
      (old.status = 'pending' and new.status = 'draft') or
      (old.status = 'rejected' and new.status = 'draft')
    ))
  ) then
    raise exception 'Protected Museum collection fields cannot be changed by clients';
  end if;
  return new;
end;
$;

create trigger museum_collections_protect_fields
before update on public.museum_collections
for each row execute function public.museum_protect_collection_fields();

-- Keep client-side users from forging image ownership, storage paths, or moderation results.
-- Trusted Edge Functions use the service role and may update moderation fields.
create or replace function public.museum_protect_image_fields()
returns trigger language plpgsql as $$
begin
  if auth.uid() is not null and (
    new.collection_id is distinct from old.collection_id or
    new.owner_id is distinct from old.owner_id or
    new.storage_path is distinct from old.storage_path or
    new.mime_type is distinct from old.mime_type or
    new.byte_size is distinct from old.byte_size or
    new.moderation_status is distinct from old.moderation_status or
    new.moderation_reason is distinct from old.moderation_reason or
    new.moderated_at is distinct from old.moderated_at
  ) then
    raise exception 'Protected Museum image fields cannot be changed by clients';
  end if;
  return new;
end;
$$;

create trigger museum_images_protect_fields
before update on public.museum_images
for each row execute function public.museum_protect_image_fields();

create or replace function public.museum_limit_collection_images()
returns trigger language plpgsql as $$
declare
  current_count integer;
  collection_owner uuid;
begin
  select owner_id into collection_owner
  from public.museum_collections
  where id = new.collection_id;

  if collection_owner is null or collection_owner <> new.owner_id then
    raise exception 'Collection owner mismatch';
  end if;

  -- Serialize concurrent additions so two uploads cannot race past the 20-image cap.
  perform pg_advisory_xact_lock(hashtextextended(new.collection_id::text, 0));

  select count(*) into current_count
  from public.museum_images
  where collection_id = new.collection_id;

  if current_count >= 20 then
    raise exception 'A Museum collection can contain at most 20 images';
  end if;
  return new;
end;
$$;

create trigger museum_images_limit_count
before insert on public.museum_images
for each row execute function public.museum_limit_collection_images();

alter table public.museum_collections enable row level security;
alter table public.museum_images enable row level security;
alter table public.museum_likes enable row level security;
alter table public.museum_comments enable row level security;
alter table public.museum_reports enable row level security;

grant select on public.museum_collections, public.museum_images, public.museum_likes, public.museum_comments to anon, authenticated;
grant insert, update, delete on public.museum_collections to authenticated;
grant insert, update, delete on public.museum_images to authenticated;
grant insert, delete on public.museum_likes to authenticated;
grant insert, delete on public.museum_comments to authenticated;
grant select, insert on public.museum_reports to authenticated;

create policy "Published Museum collections are readable"
on public.museum_collections for select to anon, authenticated
using (status = 'published' or owner_id = (select auth.uid()));

create policy "Users create their own Museum collections"
on public.museum_collections for insert to authenticated
with check (owner_id = (select auth.uid()) and status = 'draft');

create policy "Owners edit draft or pending Museum collections"
on public.museum_collections for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Owners delete their Museum collections"
on public.museum_collections for delete to authenticated
using (owner_id = (select auth.uid()));

create policy "Approved images in published collections are readable"
on public.museum_images for select to anon, authenticated
using (
  (moderation_status = 'approved' and exists (
    select 1 from public.museum_collections c
    where c.id = collection_id and c.status = 'published'
  ))
  or owner_id = (select auth.uid())
);

create policy "Owners add images to their own collections"
on public.museum_images for insert to authenticated
with check (
  owner_id = (select auth.uid()) and
  moderation_status = 'pending' and
  exists (
    select 1 from public.museum_collections c
    where c.id = collection_id and c.owner_id = (select auth.uid())
      and c.status in ('draft', 'pending', 'published')
  )
);

create policy "Owners edit image presentation metadata"
on public.museum_images for update to authenticated
using (owner_id = (select auth.uid()))
with check (owner_id = (select auth.uid()));

create policy "Owners remove their own images"
on public.museum_images for delete to authenticated
using (owner_id = (select auth.uid()));

create policy "Likes are visible on published collections"
on public.museum_likes for select to anon, authenticated
using (exists (
  select 1 from public.museum_collections c
  where c.id = collection_id and c.status = 'published'
));

create policy "Signed-in users like published collections"
on public.museum_likes for insert to authenticated
with check (
  user_id = (select auth.uid()) and
  exists (select 1 from public.museum_collections c where c.id = collection_id and c.status = 'published')
);

create policy "Users remove their own likes"
on public.museum_likes for delete to authenticated
using (user_id = (select auth.uid()));

create policy "Comments are visible on published collections"
on public.museum_comments for select to anon, authenticated
using (exists (
  select 1 from public.museum_collections c
  where c.id = collection_id and c.status = 'published'
));

create policy "Signed-in users comment on published collections"
on public.museum_comments for insert to authenticated
with check (
  user_id = (select auth.uid()) and
  exists (select 1 from public.museum_collections c where c.id = collection_id and c.status = 'published')
);

create policy "Users delete their own comments"
on public.museum_comments for delete to authenticated
using (user_id = (select auth.uid()));

create policy "Users submit Museum reports"
on public.museum_reports for insert to authenticated
with check (
  reporter_id = (select auth.uid()) and
  exists (select 1 from public.museum_collections c where c.id = collection_id and c.status = 'published')
);

create policy "Users see their own Museum reports"
on public.museum_reports for select to authenticated
using (reporter_id = (select auth.uid()));

-- Private media bucket: public reads are issued only by the signed-URL Edge Function
-- after it confirms both the image and collection have been approved.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('museum-images', 'museum-images', false, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users upload Museum images into their own folder"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'museum-images' and
  (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users read their own pending Museum uploads"
on storage.objects for select to authenticated
using (
  bucket_id = 'museum-images' and
  (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users delete their own Museum uploads"
on storage.objects for delete to authenticated
using (
  bucket_id = 'museum-images' and
  (storage.foldername(name))[1] = (select auth.uid())::text
);
