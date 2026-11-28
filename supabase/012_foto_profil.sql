-- 012_foto_profil.sql
-- Foto profil unggahan: kolom foto_url di profiles, bucket storage avatars,
-- dan RPC simpan_profil yang kini menerima URL foto.

alter table public.profiles add column if not exists foto_url text;

-- Bucket avatar: bisa dibaca publik (foto profil bukan data rahasia),
-- tapi hanya pemiliknya yang boleh menulis di foldernya sendiri.
-- PGlite (uji lokal) tidak punya schema storage, jadi bagian ini dilewati.
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public)
    values ('avatars', 'avatars', true)
    on conflict (id) do update set public = true;

    drop policy if exists "avatars_baca" on storage.objects;
    create policy "avatars_baca" on storage.objects for select
      to anon, authenticated
      using (bucket_id = 'avatars');

    drop policy if exists "avatars_unggah" on storage.objects;
    create policy "avatars_unggah" on storage.objects for insert
      to authenticated
      with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

    drop policy if exists "avatars_perbarui" on storage.objects;
    create policy "avatars_perbarui" on storage.objects for update
      to authenticated
      using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
      with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
  end if;
end $$;

-- simpan_profil kini menerima URL foto opsional. Foto dihapus bila
-- dikirim string kosong; ilustrasi avatar tetap jadi cadangan.
drop function if exists public.simpan_profil(text, text, integer, text, text);
create function public.simpan_profil(
  p_nama text,
  p_jurusan text,
  p_angkatan integer,
  p_kampus text,
  p_avatar text,
  p_foto_url text default null
) returns profiles
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_profil profiles;
  v_avatar text;
  v_foto text;
begin
  if auth.uid() is null then
    raise exception 'Kamu harus masuk untuk mengubah profil' using errcode = '42501';
  end if;

  if char_length(trim(coalesce(p_nama, ''))) < 2 or char_length(trim(p_nama)) > 120 then
    raise exception 'Nama harus antara 2 sampai 120 karakter' using errcode = '22023';
  end if;

  if p_angkatan is null or p_angkatan not between 1990 and 2100 then
    raise exception 'Angkatan tidak valid' using errcode = '22023';
  end if;

  v_avatar := p_avatar;
  if v_avatar not in ('gunung','pantai','hutan','bukit','senja') then
    v_avatar := 'gunung';
  end if;

  if p_foto_url is null then
    v_foto := null;
  elsif p_foto_url = '' then
    v_foto := null;
  elsif char_length(p_foto_url) > 1000 or left(p_foto_url, 4) <> 'http' then
    raise exception 'URL foto tidak valid' using errcode = '22023';
  else
    v_foto := p_foto_url;
  end if;

  update public.profiles
     set nama = trim(p_nama),
         jurusan = coalesce(nullif(trim(p_jurusan), ''), '-'),
         angkatan = p_angkatan,
         kampus = coalesce(nullif(trim(p_kampus), ''), ''),
         avatar = v_avatar,
         foto_url = v_foto
   where id = auth.uid()
   returning * into v_profil;

  return v_profil;
end;
$$;

grant execute on function public.simpan_profil(text, text, integer, text, text, text) to authenticated;
