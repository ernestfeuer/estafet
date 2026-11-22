-- =====================================================================
-- Estafet — penyimpanan foto barang
-- Jalankan setelah 001–003, di Supabase SQL Editor.
--
-- Berkas ini hanya jalan di Supabase, karena memakai skema `storage`
-- yang tidak ada di Postgres biasa (karena itu tidak ikut diuji oleh
-- tools/smoke/uji-sql.cjs).
--
-- Aturan jalur: {user_id}/{item_id}/{slot}.jpg
--   contoh: 3f2a.../a91b.../depan.jpg
-- Folder pertama wajib sama dengan id pengguna yang mengunggah,
-- supaya tidak ada yang bisa menaruh foto di folder orang lain.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Keranjang (bucket)
-- public = true: foto barang memang boleh dilihat siapa saja, karena
-- dipakai di halaman detail. Yang dijaga adalah siapa yang boleh
-- mengunggah dan menghapus.
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'item-photos',
  'item-photos',
  true,
  5242880, -- 5 MB per foto
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ---------------------------------------------------------------------
-- 2. Policy
-- Ditulis dengan drop-if-exists supaya berkas ini aman dijalankan ulang.
-- ---------------------------------------------------------------------
drop policy if exists "foto barang terbaca siapa saja" on storage.objects;
create policy "foto barang terbaca siapa saja"
  on storage.objects for select
  using (bucket_id = 'item-photos');

drop policy if exists "unggah hanya ke folder sendiri" on storage.objects;
create policy "unggah hanya ke folder sendiri"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "ganti foto hanya milik sendiri" on storage.objects;
create policy "ganti foto hanya milik sendiri"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "hapus foto hanya milik sendiri" on storage.objects;
create policy "hapus foto hanya milik sendiri"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'item-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------
-- 3. Pemeriksaan setelah dijalankan
-- Harus mengembalikan 1 baris bucket dan 4 policy.
-- ---------------------------------------------------------------------
-- select id, public, file_size_limit from storage.buckets where id = 'item-photos';
-- select policyname from pg_policies
--  where schemaname = 'storage' and tablename = 'objects'
--  order by policyname;
