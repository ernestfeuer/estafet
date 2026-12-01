-- Operasional panel admin: pencairan komisi, review barang, kasus laporan,
-- manajemen akun, dan audit trail.

alter table public.komisi_ledger
  add column if not exists dicairkan_pada timestamptz,
  add column if not exists dicairkan_oleh uuid references public.profiles (id);

alter table public.profiles
  add column if not exists aktif boolean not null default true;

alter table public.items
  add column if not exists catatan_admin text;

alter table public.laporan
  add column if not exists tenggat_pada timestamptz not null default (now() + interval '2 days'),
  add column if not exists kasus text;

create table if not exists public.admin_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid not null references public.profiles (id) on delete cascade,
  aksi text not null,
  target_tipe text not null,
  target_id text,
  detail jsonb not null default '{}'::jsonb,
  dibuat_pada timestamptz not null default now()
);

create index if not exists admin_log_waktu_idx on public.admin_log (dibuat_pada desc);
alter table public.admin_log enable row level security;
revoke all on public.admin_log from anon, authenticated;

drop policy if exists admin_log_baca on public.admin_log;
create policy admin_log_baca on public.admin_log
  for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.peran = 'admin'));
grant select on public.admin_log to authenticated;

create or replace function public.catat_admin_log(
  p_aksi text, p_tipe text, p_id text, p_detail jsonb default '{}'::jsonb
) returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa mencatat log' using errcode = '42501';
  end if;
  insert into public.admin_log (actor_id, aksi, target_tipe, target_id, detail)
  values (auth.uid(), p_aksi, p_tipe, p_id, coalesce(p_detail, '{}'::jsonb));
end; $$;

-- Akun nonaktif tidak boleh menulis data komunitas. Trigger ini tetap
-- dipakai RPC karena RPC berjalan sebagai definer dan melewati RLS.
create or replace function public.jaga_akun_aktif() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is not null and exists (
    select 1 from public.profiles where id = auth.uid() and aktif = false
  ) then
    raise exception 'Akun kamu sedang dinonaktifkan' using errcode = '42501';
  end if;
  return new;
end; $$;

drop trigger if exists trx_jaga_aktif_items on public.items;
create trigger trx_jaga_aktif_items before insert on public.items
for each row execute function public.jaga_akun_aktif();

drop trigger if exists trx_jaga_aktif_transactions on public.transactions;
create trigger trx_jaga_aktif_transactions before insert on public.transactions
for each row execute function public.jaga_akun_aktif();

drop trigger if exists trx_jaga_aktif_messages on public.messages;
create trigger trx_jaga_aktif_messages before insert on public.messages
for each row execute function public.jaga_akun_aktif();

drop trigger if exists trx_jaga_aktif_laporan on public.laporan;
create trigger trx_jaga_aktif_laporan before insert on public.laporan
for each row execute function public.jaga_akun_aktif();

drop trigger if exists trx_jaga_aktif_verifikasi on public.verifikasi_kampus;
create trigger trx_jaga_aktif_verifikasi before insert on public.verifikasi_kampus
for each row execute function public.jaga_akun_aktif();

create or replace function public.tandai_komisi_cair(p_id uuid)
returns public.komisi_ledger language plpgsql security definer set search_path = public, pg_temp as $$
declare v_baris public.komisi_ledger;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa mencairkan komisi' using errcode = '42501';
  end if;
  update public.komisi_ledger
     set status = 'dicairkan', dicairkan_pada = now(), dicairkan_oleh = auth.uid()
   where id = p_id and status = 'tercatat'
  returning * into v_baris;
  if v_baris.id is null then
    raise exception 'Komisi tidak ditemukan atau sudah dicairkan' using errcode = '22023';
  end if;
  perform public.catat_admin_log('komisi_cair', 'komisi_ledger', p_id::text,
    jsonb_build_object('jumlah', v_baris.jumlah, 'barang', v_baris.nama_barang));
  return v_baris;
end; $$;

create or replace function public.batalkan_cair_komisi(p_id uuid)
returns public.komisi_ledger language plpgsql security definer set search_path = public, pg_temp as $$
declare v_baris public.komisi_ledger;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa mengubah komisi' using errcode = '42501';
  end if;
  update public.komisi_ledger
     set status = 'tercatat', dicairkan_pada = null, dicairkan_oleh = null
   where id = p_id and status = 'dicairkan'
  returning * into v_baris;
  if v_baris.id is null then
    raise exception 'Komisi tidak ditemukan atau belum dicairkan' using errcode = '22023';
  end if;
  perform public.catat_admin_log('komisi_batal_cair', 'komisi_ledger', p_id::text,
    jsonb_build_object('jumlah', v_baris.jumlah));
  return v_baris;
end; $$;

create or replace function public.admin_komisi()
returns json language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hasil json;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa melihat komisi' using errcode = '42501';
  end if;
  select json_build_object(
    'total', coalesce(sum(k.jumlah), 0),
    'jumlah', count(k.id),
    'totalCair', coalesce(sum(k.jumlah) filter (where k.status = 'dicairkan'), 0),
    'jumlahCair', count(k.id) filter (where k.status = 'dicairkan'),
    'baris', coalesce(
      json_agg(json_build_object(
        'id', k.id,
        'transaksi', k.transaction_id,
        'barang', k.nama_barang,
        'penjual', p.nama,
        'harga', k.harga,
        'komisi', k.jumlah,
        'status', k.status,
        'waktu', k.dibuat_pada
      ) order by k.dibuat_pada desc) filter (where k.id is not null),
      '[]'::json
    )
  ) into v_hasil
  from public.komisi_ledger k
  left join public.profiles p on p.id = k.seller_id;
  return v_hasil;
end; $$;

create or replace function public.daftar_barang_review() returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hasil json;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa melihat antrean barang' using errcode = '42501';
  end if;
  select coalesce(json_agg(json_build_object(
    'id', i.id, 'nama', i.nama, 'harga', i.harga, 'kondisi', i.kondisi,
    'penjual', p.nama, 'catatan', i.catatan_admin, 'waktu', i.dibuat_pada,
    'foto', (select f.url from public.item_photos f where f.item_id = i.id and f.slot = 'depan' limit 1)
  ) order by i.dibuat_pada desc), '[]'::json)
  into v_hasil
  from public.items i join public.profiles p on p.id = i.seller_id
  where i.status = 'draft';
  return v_hasil;
end; $$;

create or replace function public.putuskan_barang(p_item uuid, p_setuju boolean, p_catatan text default null)
returns public.items language plpgsql security definer set search_path = public, pg_temp as $$
declare v_item public.items; v_penjual uuid;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa meninjau barang' using errcode = '42501';
  end if;
  if not exists (select 1 from public.items where id = p_item and status = 'draft') then
    raise exception 'Barang tidak ada dalam antrean tinjauan' using errcode = '22023';
  end if;
  update public.items
     set status = case when p_setuju then 'tersedia'::public.status_barang else 'draft' end,
         catatan_admin = case when p_setuju then null else nullif(trim(coalesce(p_catatan, '')), '') end
   where id = p_item
  returning * into v_item;
  select seller_id into v_penjual from public.items where id = p_item;

  insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
  values (
    v_penjual, 'sistem',
    case when p_setuju then 'Barang disetujui' else 'Barang perlu diperbaiki' end,
    case when p_setuju then 'Barangmu sudah tayang di katalog Estafet.'
         else 'Barangmu belum tayang. ' || coalesce(v_item.catatan_admin, 'Perbaiki deskripsi atau foto.') end,
    '/barang-saya'
  );
  perform public.catat_admin_log(
    case when p_setuju then 'barang_setujui' else 'barang_tolak' end,
    'items', p_item::text, jsonb_build_object('nama', v_item.nama, 'catatan', v_item.catatan_admin));
  return v_item;
end; $$;

create or replace function public.buka_kasus_laporan(p_id uuid, p_catatan text default null)
returns public.laporan language plpgsql security definer set search_path = public, pg_temp as $$
declare v_baru public.laporan; v_pelapor uuid; v_barang text;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa membuka kasus' using errcode = '42501';
  end if;
  update public.laporan
     set status = 'ditinjau', kasus = nullif(trim(coalesce(p_catatan, '')), '')
   where id = p_id and status = 'baru'
  returning * into v_baru;
  if v_baru.id is null then
    raise exception 'Laporan tidak ditemukan atau sudah ditinjau' using errcode = '22023';
  end if;
  select l.pelapor_id, i.nama into v_pelapor, v_barang
  from public.laporan l join public.items i on i.id = l.item_id where l.id = p_id;
  insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
  values (v_pelapor, 'laporan', 'Laporan sedang ditinjau',
          'Laporanmu untuk "' || v_barang || '" sedang diproses pengelola Estafet.', '/pesanan');
  perform public.catat_admin_log('laporan_kasus', 'laporan', p_id::text,
    jsonb_build_object('barang', v_barang, 'catatan', v_baru.kasus));
  return v_baru;
end; $$;

create or replace function public.ubah_aktif_pengguna(p_user uuid, p_aktif boolean)
returns public.profiles language plpgsql security definer set search_path = public, pg_temp as $$
declare v_profil public.profiles;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa mengubah status akun' using errcode = '42501';
  end if;
  if p_user = auth.uid() and not p_aktif then
    raise exception 'Admin tidak bisa menonaktifkan akunnya sendiri' using errcode = '22023';
  end if;
  update public.profiles set aktif = p_aktif where id = p_user returning * into v_profil;
  if v_profil.id is null then
    raise exception 'Pengguna tidak ditemukan' using errcode = '22023';
  end if;
  insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
  values (p_user, 'sistem',
    case when p_aktif then 'Akun aktif kembali' else 'Akun dinonaktifkan' end,
    case when p_aktif then 'Kamu bisa memakai Estafet seperti biasa.'
         else 'Hubungi pengelola Estafet untuk informasi lebih lanjut.' end,
    '/profil');
  perform public.catat_admin_log(
    case when p_aktif then 'akun_aktif' else 'akun_nonaktif' end,
    'profiles', p_user::text, jsonb_build_object('nama', v_profil.nama));
  return v_profil;
end; $$;

create or replace function public.daftar_pengguna_admin() returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hasil json;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa melihat daftar pengguna' using errcode = '42501';
  end if;
  select coalesce(json_agg(json_build_object(
    'id', p.id, 'nama', p.nama, 'kampus', p.kampus, 'jurusan', p.jurusan,
    'peran', p.peran, 'aktif', p.aktif, 'verifikasi', p.status_verifikasi,
    'barang', (select count(*) from public.items i where i.seller_id = p.id),
    'laporan', (select count(*) from public.laporan l where l.item_id in (select id from public.items i where i.seller_id = p.id))
  ) order by p.nama), '[]'::json)
  into v_hasil
  from public.profiles p;
  return v_hasil;
end; $$;

create or replace function public.daftar_admin_log() returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hasil json;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa melihat log' using errcode = '42501';
  end if;
  select coalesce(json_agg(json_build_object(
    'id', l.id, 'aksi', l.aksi, 'target', l.target_tipe, 'targetId', l.target_id,
    'detail', l.detail, 'aktor', p.nama, 'waktu', l.dibuat_pada
  ) order by l.dibuat_pada desc), '[]'::json)
  into v_hasil
  from public.admin_log l join public.profiles p on p.id = l.actor_id;
  return v_hasil;
end; $$;

-- Pastikan daftar laporan ikut membawa tenggat SLA dan catatan kasus.
create or replace function public.daftar_laporan() returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hasil json;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa melihat laporan' using errcode = '42501';
  end if;
  select coalesce(json_agg(json_build_object(
    'id', l.id,
    'pelapor', p.nama,
    'barang', i.nama,
    'itemId', i.id,
    'alasan', l.alasan,
    'status', l.status,
    'catatan', l.catatan_admin,
    'kasus', l.kasus,
    'tenggat', l.tenggat_pada,
    'waktu', l.dibuat_pada
  ) order by (l.status = 'baru') desc, l.dibuat_pada desc), '[]'::json)
  into v_hasil
  from public.laporan l
  join public.profiles p on p.id = l.pelapor_id
  join public.items i on i.id = l.item_id;
  return v_hasil;
end; $$;

-- Setiap keputusan verifikasi dan laporan ikut masuk audit log.
create or replace function public.tinjau_verifikasi(
  p_user uuid, p_setuju boolean, p_catatan text default null
)
returns json language plpgsql security definer set search_path = public, pg_temp as $$
declare v_status public.status_verifikasi;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa meninjau verifikasi' using errcode = '42501';
  end if;
  if not exists (select 1 from public.profiles where id = p_user and status_verifikasi = 'menunggu') then
    raise exception 'Pengajuan tidak ditemukan atau sudah ditinjau' using errcode = '22023';
  end if;
  v_status := case when p_setuju then 'diverifikasi'::public.status_verifikasi
                   else 'ditolak'::public.status_verifikasi end;
  update public.profiles set status_verifikasi = v_status where id = p_user;
  update public.verifikasi_kampus
     set catatan = nullif(trim(coalesce(p_catatan, '')), ''),
         diverifikasi_pada = now(), diverifikasi_oleh = auth.uid()
   where user_id = p_user;
  perform public.catat_admin_log(
    case when p_setuju then 'verifikasi_setujui' else 'verifikasi_tolak' end,
    'profiles', p_user::text, jsonb_build_object('catatan', p_catatan));
  return json_build_object('status', v_status, 'catatan', p_catatan);
end; $$;

create or replace function public.tinjau_laporan(p_id uuid, p_status text, p_catatan text default null)
returns public.laporan language plpgsql security definer set search_path = public, pg_temp as $$
declare v_baru public.laporan; v_pelapor uuid; v_barang text;
begin
  if not exists (select 1 from public.profiles where id = auth.uid() and peran = 'admin') then
    raise exception 'Hanya admin yang bisa meninjau laporan' using errcode = '42501';
  end if;
  if p_status not in ('ditangani', 'ditolak') then
    raise exception 'Keputusan harus ditangani atau ditolak' using errcode = '22023';
  end if;
  if not exists (select 1 from public.laporan where id = p_id and status in ('baru', 'ditinjau')) then
    raise exception 'Laporan tidak ditemukan atau sudah ditinjau' using errcode = '22023';
  end if;
  update public.laporan
     set status = p_status,
         catatan_admin = nullif(trim(coalesce(p_catatan, '')), ''),
         ditinjau_pada = now(), ditinjau_oleh = auth.uid()
   where id = p_id
  returning * into v_baru;
  select l.pelapor_id, i.nama into v_pelapor, v_barang
  from public.laporan l join public.items i on i.id = l.item_id where l.id = p_id;
  if p_status = 'ditangani' then
    update public.items set status = 'draft' where id = v_baru.item_id and status <> 'terjual';
  end if;
  insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
  values (
    v_pelapor, 'laporan',
    case when p_status = 'ditangani' then 'Laporan ditangani' else 'Laporan ditolak' end,
    'Laporanmu untuk "' || v_barang || '" ' ||
      case when p_status = 'ditangani'
        then 'sudah ditangani. Barang ditarik sementara dari katalog.'
        else 'ditolak. ' || coalesce(v_baru.catatan_admin, 'Tidak ada catatan tambahan.') end,
    '/pesanan'
  );
  perform public.catat_admin_log(
    case when p_status = 'ditangani' then 'laporan_ditangani' else 'laporan_ditolak' end,
    'laporan', p_id::text, jsonb_build_object('barang', v_barang, 'catatan', v_baru.catatan_admin));
  return v_baru;
end; $$;

grant execute on function public.tandai_komisi_cair(uuid) to authenticated;
grant execute on function public.batalkan_cair_komisi(uuid) to authenticated;
grant execute on function public.daftar_barang_review() to authenticated;
grant execute on function public.putuskan_barang(uuid, boolean, text) to authenticated;
grant execute on function public.buka_kasus_laporan(uuid, text) to authenticated;
grant execute on function public.ubah_aktif_pengguna(uuid, boolean) to authenticated;
grant execute on function public.daftar_pengguna_admin() to authenticated;
grant execute on function public.daftar_admin_log() to authenticated;
revoke execute on function public.catat_admin_log(text, text, text, jsonb) from anon, authenticated;
revoke execute on function public.jaga_akun_aktif() from anon, authenticated;
