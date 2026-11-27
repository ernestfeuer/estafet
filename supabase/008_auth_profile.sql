-- =====================================================================
-- Estafet — profil otomatis untuk pengguna baru (email atau Google).
-- Jalankan setelah 007_status_barang.sql.
--
-- Tanpa trigger ini, pengguna yang daftar lewat Google punya sesi Auth
-- tetapi tidak punya baris di public.profiles. Akibatnya barang, chat,
-- dan pesanan yang membutuhkan seller_id/buyer_id gagal dibuat.
-- =====================================================================

create or replace function public.buat_profil_dari_auth()
returns trigger
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  nama_pilihan text;
begin
  nama_pilihan := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'nama'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
    'Mahasiswa'
  );

  insert into public.profiles (
    id, nama, jurusan, angkatan, kampus, avatar, terverifikasi
  )
  values (
    new.id,
    left(nama_pilihan, 120),
    coalesce(nullif(new.raw_user_meta_data ->> 'jurusan', ''), '-'),
    coalesce(nullif(new.raw_user_meta_data ->> 'angkatan', '')::int,
             extract(year from now())::int),
    coalesce(nullif(new.raw_user_meta_data ->> 'kampus', ''), ''),
    'gunung',
    false
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.buat_profil_dari_auth();

-- Fungsi ini hanya dipanggil oleh trigger; pengguna biasa tidak perlu
-- mengeksekusinya langsung.
revoke execute on function public.buat_profil_dari_auth() from public, anon, authenticated;
