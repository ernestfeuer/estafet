-- Pelaporan & moderasi + notifikasi transaksi/verifikasi.
-- Semua tabel baru bersifat privat: akses hanya lewat RPC yang di-grant.

create table if not exists public.laporan (
  id uuid primary key default gen_random_uuid(),
  pelapor_id uuid not null references public.profiles (id) on delete cascade,
  item_id uuid not null references public.items (id) on delete cascade,
  alasan text not null check (char_length(trim(alasan)) between 10 and 500),
  status text not null default 'baru' check (status in ('baru', 'ditinjau', 'ditangani', 'ditolak')),
  catatan_admin text,
  dibuat_pada timestamptz not null default now(),
  ditinjau_pada timestamptz,
  ditinjau_oleh uuid references public.profiles (id)
);

create index if not exists laporan_status_idx on public.laporan (status, dibuat_pada desc);
alter table public.laporan enable row level security;
revoke all on public.laporan from anon, authenticated;

create table if not exists public.notifikasi (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  jenis text not null check (jenis in ('transaksi', 'verifikasi', 'laporan', 'sistem')),
  judul text not null,
  isi text not null,
  tautan text not null default '/',
  dibaca boolean not null default false,
  dibuat_pada timestamptz not null default now()
);

create index if not exists notifikasi_user_idx on public.notifikasi (user_id, dibaca, dibuat_pada desc);
alter table public.notifikasi enable row level security;
revoke all on public.notifikasi from anon, authenticated;

-- Notifikasi otomatis saat status transaksi berubah.
create or replace function public.notif_transaksi() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_judul text; v_isi text;
begin
  if new.status is distinct from old.status then
    v_judul := case new.status::text
      when 'Bertemu' then 'Pesanan siap bertemu'
      when 'Diserahkan' then 'Barang sudah diserahkan'
      when 'Selesai' then 'Transaksi selesai'
      when 'Dibatalkan' then 'Pesanan dibatalkan'
      else 'Pesanan diperbarui' end;
    v_isi := 'Status pesanan berubah menjadi ' || new.status::text || '.';
  elsif new.status_bayar is distinct from old.status_bayar then
    v_judul := case new.status_bayar
      when 'menunggu' then 'Menunggu konfirmasi pembayaran'
      when 'lunas' then 'Pembayaran dikonfirmasi'
      else 'Status pembayaran berubah' end;
    v_isi := case new.status_bayar
      when 'menunggu' then 'Pembeli menandai sudah bayar. Periksa bukti lalu konfirmasi.'
      when 'lunas' then 'Penjual sudah mengonfirmasi pembayaran.'
      else 'Status pembayaran diperbarui.' end;
  else
    return null;
  end if;

  insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
  values (new.buyer_id, 'transaksi', v_judul, v_isi, '/pesanan'),
         (new.seller_id, 'transaksi', v_judul, v_isi, '/pesanan');
  return null;
end; $$;

drop trigger if exists trx_notif_transaksi on public.transactions;
create trigger trx_notif_transaksi after update on public.transactions
for each row execute function public.notif_transaksi();

-- Notifikasi saat klaim kampus diputuskan admin.
create or replace function public.notif_verifikasi() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.status_verifikasi is distinct from old.status_verifikasi
     and new.status_verifikasi in ('diverifikasi', 'ditolak') then
    insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
    values (
      new.id,
      'verifikasi',
      case when new.status_verifikasi = 'diverifikasi'
        then 'Verifikasi kampus disetujui' else 'Verifikasi kampus ditolak' end,
      case when new.status_verifikasi = 'diverifikasi'
        then 'Klaim mahasiswamu sudah disetujui admin.'
        else 'Klaim ditolak. Buka halaman verifikasi untuk melihat alasannya.' end,
      '/profil/verifikasi'
    );
  end if;
  return null;
end; $$;

drop trigger if exists trx_notif_verifikasi on public.profiles;
create trigger trx_notif_verifikasi after update of status_verifikasi on public.profiles
for each row execute function public.notif_verifikasi();

create or replace function public.kirim_laporan(p_item uuid, p_alasan text)
returns public.laporan language plpgsql security definer set search_path = public, pg_temp as $$
declare v_baru public.laporan; v_barang text;
begin
  if auth.uid() is null then
    raise exception 'Kamu harus masuk untuk melaporkan barang' using errcode = '42501';
  end if;
  if char_length(trim(coalesce(p_alasan, ''))) < 10 then
    raise exception 'Jelaskan alasan laporan minimal 10 karakter' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.laporan
    where pelapor_id = auth.uid() and item_id = p_item and status in ('baru', 'ditinjau')
  ) then
    raise exception 'Laporan untuk barang ini masih diproses' using errcode = '22023';
  end if;
  select nama into v_barang from public.items where id = p_item;
  if v_barang is null then
    raise exception 'Barang tidak ditemukan' using errcode = '22023';
  end if;

  insert into public.laporan (pelapor_id, item_id, alasan)
  values (auth.uid(), p_item, trim(p_alasan))
  returning * into v_baru;

  insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
  select p.id, 'laporan', 'Laporan barang baru',
         'Ada laporan untuk "' || v_barang || '". Periksa di halaman admin.',
         '/admin'
  from public.profiles p where p.peran = 'admin';

  return v_baru;
end; $$;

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
    'waktu', l.dibuat_pada
  ) order by (l.status = 'baru') desc, l.dibuat_pada desc), '[]'::json)
  into v_hasil
  from public.laporan l
  join public.profiles p on p.id = l.pelapor_id
  join public.items i on i.id = l.item_id;
  return v_hasil;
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
      ditinjau_pada = now(),
      ditinjau_oleh = auth.uid()
  where id = p_id
  returning * into v_baru;

  select l.pelapor_id, i.nama into v_pelapor, v_barang
  from public.laporan l join public.items i on i.id = l.item_id where l.id = p_id;

  -- Laporan ditangani: barang ditarik dari katalog publik (status draft).
  if p_status = 'ditangani' then
    update public.items set status = 'draft' where id = v_baru.item_id and status <> 'terjual';
  end if;

  insert into public.notifikasi (user_id, jenis, judul, isi, tautan)
  values (
    v_pelapor,
    'laporan',
    case when p_status = 'ditangani' then 'Laporan ditangani' else 'Laporan ditolak' end,
    'Laporanmu untuk "' || v_barang || '" ' ||
      case when p_status = 'ditangani'
        then 'sudah ditangani. Barang ditarik sementara dari katalog.'
        else 'ditolak. ' || coalesce(v_baru.catatan_admin, 'Tidak ada catatan tambahan.') end,
    '/pesanan'
  );
  return v_baru;
end; $$;

create or replace function public.notifikasi_saya() returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_hasil json;
begin
  if auth.uid() is null then return '[]'::json; end if;
  select coalesce(json_agg(json_build_object(
    'id', n.id, 'jenis', n.jenis, 'judul', n.judul, 'isi', n.isi,
    'tautan', n.tautan, 'dibaca', n.dibaca, 'waktu', n.dibuat_pada
  ) order by n.dibuat_pada desc), '[]'::json)
  into v_hasil
  from (
    select * from public.notifikasi
    where user_id = auth.uid()
    order by dibuat_pada desc limit 40
  ) n;
  return v_hasil;
end; $$;

create or replace function public.jumlah_notifikasi() returns integer
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then return 0; end if;
  return (select count(*)::integer from public.notifikasi where user_id = auth.uid() and not dibaca);
end; $$;

create or replace function public.tandai_notifikasi_dibaca(p_id uuid default null)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if auth.uid() is null then
    raise exception 'Kamu harus masuk' using errcode = '42501';
  end if;
  update public.notifikasi
  set dibaca = true
  where user_id = auth.uid() and (p_id is null or id = p_id);
end; $$;

grant execute on function public.kirim_laporan(uuid, text) to authenticated;
grant execute on function public.daftar_laporan() to authenticated;
grant execute on function public.tinjau_laporan(uuid, text, text) to authenticated;
grant execute on function public.notifikasi_saya() to authenticated;
grant execute on function public.jumlah_notifikasi() to authenticated;
grant execute on function public.tandai_notifikasi_dibaca(uuid) to authenticated;
