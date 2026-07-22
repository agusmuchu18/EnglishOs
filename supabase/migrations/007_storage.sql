begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'card-media-private',
  'card-media-private',
  false,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/webm', 'video/mp4', 'video/webm']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'learning-content-public',
  'learning-content-public',
  true,
  52428800,
  array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4', 'audio/webm', 'video/mp4', 'video/webm', 'text/vtt']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists private_media_select on storage.objects;
create policy private_media_select on storage.objects for select to authenticated using (
  bucket_id = 'card-media-private' and (storage.foldername(name))[1] = (select auth.uid())::text
);
drop policy if exists private_media_insert on storage.objects;
create policy private_media_insert on storage.objects for insert to authenticated with check (
  bucket_id = 'card-media-private' and (storage.foldername(name))[1] = (select auth.uid())::text and owner_id = (select auth.uid()::text)
);
drop policy if exists private_media_update on storage.objects;
create policy private_media_update on storage.objects for update to authenticated using (
  bucket_id = 'card-media-private' and owner_id = (select auth.uid()::text)
) with check (
  bucket_id = 'card-media-private' and (storage.foldername(name))[1] = (select auth.uid())::text and owner_id = (select auth.uid()::text)
);
drop policy if exists private_media_delete on storage.objects;
create policy private_media_delete on storage.objects for delete to authenticated using (
  bucket_id = 'card-media-private' and owner_id = (select auth.uid()::text)
);

drop policy if exists public_learning_media_select on storage.objects;
create policy public_learning_media_select on storage.objects for select to anon, authenticated using (bucket_id = 'learning-content-public');

commit;
