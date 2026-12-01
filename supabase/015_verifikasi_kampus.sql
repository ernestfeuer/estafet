-- =====================================================================
-- 015 — Verifikasi kampus (klaim mahasiswa).
--
-- Prinsip privasi:
-- - tabel profiles tetap bisa dibaca publik, jadi HANYA menyimpan status
--   verifikasi, fakultas, dan flag kelengkapan (bukan NIM/KTM);
-- - NIM (hash + 4 digit terakhir) dan path KTM disimpan di tabel privat
--   verifikasi_kampus, tanpa GRANT untuk anon/authenticated — akses hanya
--   lewat RPC security definer;
-- - KTM masuk bucket Storage 'ktm' yang privat, hanya pemilik/admin.
--
-- Status: belum -> menunggu -> diverifikasi / ditolak.
-- Kolom lama terverifikasi disinkronkan otomatis dari status, supaya
-- policy RLS dan RPC yang sudah ada tidak perlu diubah.
-- =====================================================================

do $$
begin
  create type public.status_verifikasi as enum
    ('belum', 'menunggu', 'diverifikasi', 'ditolak');
exception when duplicate_object then null;
end $$;

alter table public.profiles
  add column if not exists status_verifikasi public.status_verifikasi
    not null default 'belum',
  add column if not exists fakultas text,
  add column if not exists profil_lengkap boolean not null default false;

create table if not exists public.verifikasi_kampus (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  nim_hash text unique,
  nim_terakhir text,
  ktm_path text,
  catatan text,
  diajukan_pada timestamptz not null default now(),
  diverifikasi_pada timestamptz,
  diverifikasi_oleh uuid references public.profiles (id)
);

alter table public.verifikasi_kampus enable row level security;
revoke all on public.verifikasi_kampus from anon, authenticated;

-- Sinkronkan boolean lama dengan status baru.
create or replace function public.sync_status_verifikasi()
returns trigger language plpgsql as $$
begin
  new.terverifikasi := (new.status_verifikasi = 'diverifikasi');
  return new;
end;
$$;

drop trigger if exists trx_sync_verifikasi on public.profiles;
create trigger trx_sync_verifikasi
  before insert or update of status_verifikasi on public.profiles
  for each row execute function public.sync_status_verifikasi();

-- Data demo yang sudah terverifikasi tidak perlu mengulang wizard.
update public.profiles
   set status_verifikasi = 'diverifikasi'
 where terverifikasi and status_verifikasi = 'belum';

update public.profiles
   set profil_lengkap = true
 where coalesce(kampus, '') <> ''
   and coalesce(jurusan, '-') <> '-'
   and angkatan is not null;

-- ---------------------------------------------------------------------
-- Bucket KTM privat. Pemilik melihat/menulis foldernya sendiri; admin
-- boleh melihat semua untuk keperluan tinjauan.
-- ---------------------------------------------------------------------
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public)
    values ('ktm', 'ktm', false)
    on conflict (id) do update set public = false;

    drop policy if exists "ktm_baca" on storage.objects;
    create policy "ktm_baca" on storage.objects for select to authenticated
      using (
        bucket_id = 'ktm'
        and (
          (storage.foldername(name))[1] = auth.uid()::text
          or exists (
            select 1 from public.profiles p
             where p.id = auth.uid() and p.peran = 'admin'
          )
        )
      );

    drop policy if exists "ktm_unggah" on storage.objects;
    create policy "ktm_unggah" on storage.objects for insert to authenticated
      with check (
        bucket_id = 'ktm'
        and (storage.foldername(name))[1] = auth.uid()::text
      );

    drop policy if exists "ktm_hapus" on storage.objects;
    create policy "ktm_hapus" on storage.objects for delete to authenticated
      using (
        bucket_id = 'ktm'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;
end $$;

-- ---------------------------------------------------------------------
-- Info klaim milik sendiri (dipakai wizard saat dibuka).
-- ---------------------------------------------------------------------
create or replace function public.info_verifikasi()
returns json language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_hasil json;
begin
  if auth.uid() is null then
    return json_build_object('status', 'belum', 'profilLengkap', false);
  end if;

  select json_build_object(
    'status', p.status_verifikasi,
    'profilLengkap', p.profil_lengkap,
    'fakultas', p.fakultas,
    'nimTerakhir', v.nim_terakhir,
    'ktmPath', v.ktm_path,
    'catatan', v.catatan,
    'diajukanPada', v.diajukan_pada
  ) into v_hasil
    from public.profiles p
    left join public.verifikasi_kampus v on v.user_id = p.id
   where p.id = auth.uid();

  return coalesce(v_hasil, json_build_object('status', 'belum', 'profilLengkap', false));
end;
$$;

-- ---------------------------------------------------------------------
-- Kirim klaim: profil dilengkapi, NIM/KTM masuk tabel privat.
-- ---------------------------------------------------------------------
create or replace function public.ajukan_verifikasi(
  p_nim text,
  p_ktm_path text,
  p_fakultas text,
  p_jurusan text,
  p_angkatan integer,
  p_kampus text
)
returns profiles language plpgsql security definer
set search_path = public, pg_temp
as $$
declare
  v_nim text;
  v_profil profiles;
begin
  if auth.uid() is null then
    raise exception 'Kamu harus masuk untuk mengajukan verifikasi' using errcode = '42501';
  end if;

  if exists (select 1 from public.profiles
              where id = auth.uid() and status_verifikasi = 'diverifikasi') then
    raise exception 'Akun ini sudah terverifikasi' using errcode = '22023';
  end if;

  v_nim := replace(upper(trim(coalesce(p_nim, ''))), ' ', '');
  if v_nim !~ '^[0-9A-Z]{6,20}$' then
    raise exception 'NIM harus 6-20 karakter angka atau huruf' using errcode = '22023';
  end if;

  if p_ktm_path is null
     or split_part(p_ktm_path, '/', 1) <> auth.uid()::text
     or split_part(p_ktm_path, '/', 2) not like 'ktm-%'
     or split_part(p_ktm_path, '/', 3) <> ''
     or char_length(p_ktm_path) > 500
     or lower(right(p_ktm_path, 4)) not in ('.jpg', '.png', '.webp') then
    raise exception 'Berkas KTM tidak valid' using errcode = '22023';
  end if;

  if p_angkatan is null or p_angkatan not between 1990 and 2100 then
    raise exception 'Angkatan tidak valid' using errcode = '22023';
  end if;
  if char_length(trim(coalesce(p_kampus, ''))) < 3
     or char_length(trim(coalesce(p_jurusan, ''))) < 2 then
    raise exception 'Kampus dan jurusan wajib diisi' using errcode = '22023';
  end if;

  update public.profiles
     set fakultas = nullif(trim(coalesce(p_fakultas, '')), ''),
         jurusan = trim(p_jurusan),
         angkatan = p_angkatan,
         kampus = trim(p_kampus),
         status_verifikasi = 'menunggu',
         profil_lengkap = true
   where id = auth.uid()
  returning * into v_profil;

  insert into public.verifikasi_kampus
    (user_id, nim_hash, nim_terakhir, ktm_path, catatan, diajukan_pada)
  values
    (auth.uid(), md5('estafet:' || v_nim), right(v_nim, 4), p_ktm_path, null, now())
  on conflict (user_id) do update
     set nim_hash = excluded.nim_hash,
         nim_terakhir = excluded.nim_terakhir,
         ktm_path = excluded.ktm_path,
         catatan = null,
         diajukan_pada = excluded.diajukan_pada;

  return v_profil;
exception when unique_violation then
  raise exception 'NIM ini sudah terdaftar pada akun lain' using errcode = '23505';
end;
$$;

-- Tombol "Nanti saja": tidak mengajukan klaim, tapi tidak diarahkan lagi.
create or replace function public.tandai_profil_lengkap()
returns void language plpgsql security definer
set search_path = public, pg_temp
as $$
begin
  if auth.uid() is null then
    raise exception 'Kamu harus masuk' using errcode = '42501';
  end if;
  update public.profiles set profil_lengkap = true where id = auth.uid();
end;
$$;

-- ---------------------------------------------------------------------
-- Antrian admin dan keputusan tinjauan.
-- ---------------------------------------------------------------------
create or replace function public.daftar_verifikasi()
returns json language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_hasil json;
begin
  if not exists (select 1 from public.profiles
                  where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa melihat pengajuan' using errcode = '42501';
  end if;

  select coalesce(json_agg(json_build_object(
    'id', p.id,
    'nama', p.nama,
    'kampus', p.kampus,
    'fakultas', p.fakultas,
    'jurusan', p.jurusan,
    'angkatan', p.angkatan,
    'nimTerakhir', v.nim_terakhir,
    'ktmPath', v.ktm_path,
    'status', p.status_verifikasi,
    'catatan', v.catatan,
    'diajukanPada', v.diajukan_pada
  ) order by (p.status_verifikasi = 'menunggu') desc, v.diajukan_pada desc), '[]'::json)
  into v_hasil
    from public.profiles p
    join public.verifikasi_kampus v on v.user_id = p.id
   where p.status_verifikasi in ('menunggu', 'diverifikasi', 'ditolak');

  return v_hasil;
end;
$$;

create or replace function public.tinjau_verifikasi(
  p_user uuid,
  p_setuju boolean,
  p_catatan text default null
)
returns json language plpgsql security definer
set search_path = public, pg_temp
as $$
declare v_status public.status_verifikasi;
begin
  if not exists (select 1 from public.profiles
                  where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa meninjau verifikasi' using errcode = '42501';
  end if;

  if not exists (select 1 from public.profiles
                  where id = p_user and status_verifikasi = 'menunggu') then
    raise exception 'Pengajuan tidak ditemukan atau sudah ditinjau' using errcode = '22023';
  end if;

  v_status := case when p_setuju then 'diverifikasi'::public.status_verifikasi
                   else 'ditolak'::public.status_verifikasi end;

  update public.profiles
     set status_verifikasi = v_status
   where id = p_user;

  update public.verifikasi_kampus
     set catatan = nullif(trim(coalesce(p_catatan, '')), ''),
         diverifikasi_pada = now(),
         diverifikasi_oleh = auth.uid()
   where user_id = p_user;

  return json_build_object('status', v_status, 'catatan', p_catatan);
end;
$$;

grant execute on function public.info_verifikasi() to authenticated;
grant execute on function public.ajukan_verifikasi(text, text, text, text, integer, text) to authenticated;
grant execute on function public.tandai_profil_lengkap() to authenticated;
grant execute on function public.daftar_verifikasi() to authenticated;
grant execute on function public.tinjau_verifikasi(uuid, boolean, text) to authenticated;
