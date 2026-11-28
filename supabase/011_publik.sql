-- Hak baca untuk pengunjung yang belum masuk.
-- Tulisan tetap hanya untuk authenticated; yang dibuka hanya SELECT pada
-- data yang memang layak dilihat publik.

grant select on public.profiles to anon;
grant select on public.items to anon;
grant select on public.item_photos to anon;
grant select on public.requests to anon;

drop policy if exists profiles_public_select on public.profiles;
create policy profiles_public_select on public.profiles
  for select to anon using (true);

drop policy if exists items_public_select on public.items;
create policy items_public_select on public.items
  for select to anon using (status <> 'draft');

drop policy if exists item_photos_public_select on public.item_photos;
create policy item_photos_public_select on public.item_photos
  for select to anon using (can_view_item(item_id));

drop policy if exists requests_public_select on public.requests;
create policy requests_public_select on public.requests
  for select to anon using (status <> 'ditutup');
