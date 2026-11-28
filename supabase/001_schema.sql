-- =====================================================================
-- Estafet — skema database (Supabase / PostgreSQL 15)
-- Tempel berkas ini di SQL Editor Supabase, lalu lanjutkan 002 dan 003.
--
-- Prinsip yang dipegang:
-- 1. Aturan yang menyangkut uang dan status barang ditegakkan di database,
--    bukan hanya di tampilan.
-- 2. Bukti kondisi wajib: barang tidak bisa tayang tanpa 3 foto dan
--    pengakuan kondisi (P0-2).
-- 3. Penahanan 24 jam dan perpindahan status punya satu pintu (RPC),
--    supaya tidak bisa dilangkahi dari klien.
-- =====================================================================

-- pgcrypto dipakai untuk crypt() pada data contoh. Di Supabase ekstensi ini
-- tersedia; kalau lingkunganmu tidak mengizinkannya, lewati saja karena
-- gen_random_uuid() sudah bawaan PostgreSQL 13 ke atas.
do $$
begin
  create extension if not exists "pgcrypto";
exception
  when others then
    raise notice 'pgcrypto tidak tersedia, dilewati: %', sqlerrm;
end
$$;

-- ---------------------------------------------------------------------
-- Tipe enumerasi
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_type where typname = 'kategori_barang') then
    create type kategori_barang as enum ('Furnitur', 'Elektronik', 'Dapur', 'Buku', 'Lainnya');
  end if;

  if not exists (select 1 from pg_type where typname = 'kondisi_barang') then
    create type kondisi_barang as enum ('Seperti baru', 'Bagus', 'Cukup');
  end if;

  if not exists (select 1 from pg_type where typname = 'status_barang') then
    create type status_barang as enum ('draft', 'tersedia', 'dipesan', 'terjual', 'didonasikan');
  end if;

  if not exists (select 1 from pg_type where typname = 'status_transaksi') then
    create type status_transaksi as enum ('Kesepakatan', 'Bertemu', 'Diserahkan', 'Selesai', 'Dibatalkan');
  end if;

  if not exists (select 1 from pg_type where typname = 'slot_foto') then
    create type slot_foto as enum ('depan', 'detail', 'cacat');
  end if;
end
$$;

-- ---------------------------------------------------------------------
-- Profil mahasiswa (melengkapi auth.users)
-- ---------------------------------------------------------------------
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nama text not null,
  jurusan text not null,
  angkatan int not null check (angkatan between 1990 and 2100),
  kampus text not null,
  avatar text,
  terverifikasi boolean not null default false,
  rating_rata numeric(2, 1) not null default 0 check (rating_rata between 0 and 5),
  jumlah_terjual int not null default 0,
  dibuat_pada timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Barang
-- ---------------------------------------------------------------------
create table if not exists items (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references profiles (id) on delete cascade,
  nama text not null check (char_length(trim(nama)) between 3 and 120),
  kategori kategori_barang not null,
  harga int not null check (harga >= 0),
  harga_baru int not null check (harga_baru >= 0),
  lama_pakai_bulan int not null check (lama_pakai_bulan >= 0),
  kondisi kondisi_barang not null,
  deskripsi text not null default '',
  lokasi_serah_terima text not null,
  jarak_m int not null default 0 check (jarak_m >= 0),
  donasi_otomatis boolean not null default false,
  status status_barang not null default 'draft',

  -- P0-2: pengakuan kondisi wajib. Null berarti belum diisi, sehingga
  -- publish_item() akan menolak menayangkan barang.
  kekurangan text,
  fungsi_normal boolean,
  lengkap boolean,
  pernah_diperbaiki boolean not null default false,

  -- Khusus buku
  jurusan text,
  semester int check (semester between 1 and 14),
  mata_kuliah text,

  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now()
);

create index if not exists items_status_idx on items (status, dibuat_pada desc);
create index if not exists items_seller_idx on items (seller_id, dibuat_pada desc);
create index if not exists items_kategori_idx on items (kategori) where status = 'tersedia';

-- ---------------------------------------------------------------------
-- Foto barang (3 slot wajib sebelum tayang)
-- ---------------------------------------------------------------------
create table if not exists item_photos (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items (id) on delete cascade,
  slot slot_foto not null,
  url text not null,
  dibuat_pada timestamptz not null default now(),
  unique (item_id, slot)
);

-- ---------------------------------------------------------------------
-- Favorit
-- ---------------------------------------------------------------------
create table if not exists favorites (
  user_id uuid not null references profiles (id) on delete cascade,
  item_id uuid not null references items (id) on delete cascade,
  dibuat_pada timestamptz not null default now(),
  primary key (user_id, item_id)
);

-- ---------------------------------------------------------------------
-- Papan Dicari
-- ---------------------------------------------------------------------
create table if not exists requests (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references profiles (id) on delete cascade,
  nama_barang text not null check (char_length(trim(nama_barang)) between 3 and 120),
  harga_maks int not null check (harga_maks > 0),
  catatan text not null default '',
  status text not null default 'terbuka' check (status in ('terbuka', 'terpenuhi', 'ditutup')),
  dibuat_pada timestamptz not null default now()
);

create index if not exists requests_status_idx on requests (status, dibuat_pada desc);

-- ---------------------------------------------------------------------
-- Percakapan internal (bukan WhatsApp)
-- ---------------------------------------------------------------------
create table if not exists threads (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items (id) on delete cascade,
  buyer_id uuid not null references profiles (id) on delete cascade,
  seller_id uuid not null references profiles (id) on delete cascade,
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now(),
  unique (item_id, buyer_id),
  check (buyer_id <> seller_id)
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references threads (id) on delete cascade,
  sender_id uuid not null references profiles (id) on delete cascade,
  teks text not null check (char_length(trim(teks)) between 1 and 2000),
  dibaca boolean not null default false,
  dibuat_pada timestamptz not null default now()
);

create index if not exists messages_thread_idx on messages (thread_id, dibuat_pada);

-- ---------------------------------------------------------------------
-- Transaksi
-- ---------------------------------------------------------------------
create table if not exists transactions (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references items (id) on delete restrict,
  buyer_id uuid not null references profiles (id) on delete cascade,
  seller_id uuid not null references profiles (id) on delete cascade,
  status status_transaksi not null default 'Kesepakatan',
  metode_bayar text not null default 'QR',
  status_bayar text not null default 'belum'
    check (status_bayar in ('belum', 'menunggu', 'lunas')),
  dibayar_pada timestamptz,
  hold_expires_at timestamptz,
  alasan_batal text,
  dibuat_pada timestamptz not null default now(),
  diperbarui_pada timestamptz not null default now(),
  check (buyer_id <> seller_id)
);

-- Satu barang hanya boleh punya satu transaksi yang masih berjalan.
create unique index if not exists transactions_aktif_uniq
  on transactions (item_id)
  where status <> 'Dibatalkan';

create index if not exists transactions_buyer_idx on transactions (buyer_id, dibuat_pada desc);
create index if not exists transactions_seller_idx on transactions (seller_id, dibuat_pada desc);

-- Riwayat perpindahan status, tidak pernah ditimpa.
create table if not exists transaction_events (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references transactions (id) on delete cascade,
  status status_transaksi not null,
  oleh uuid references profiles (id) on delete set null,
  keterangan text,
  dibuat_pada timestamptz not null default now()
);

create index if not exists transaction_events_idx
  on transaction_events (transaction_id, dibuat_pada);

-- ---------------------------------------------------------------------
-- Ulasan
-- ---------------------------------------------------------------------
create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references transactions (id) on delete cascade,
  from_user_id uuid not null references profiles (id) on delete cascade,
  to_user_id uuid not null references profiles (id) on delete cascade,
  skor int not null check (skor between 1 and 5),
  komentar text not null default '',
  dibuat_pada timestamptz not null default now(),
  unique (transaction_id, from_user_id),
  check (from_user_id <> to_user_id)
);

-- ---------------------------------------------------------------------
-- Trigger: perbarui kolom diperbarui_pada
-- ---------------------------------------------------------------------
create or replace function set_diperbarui_pada()
returns trigger
language plpgsql
as $$
begin
  new.diperbarui_pada := now();
  return new;
end;
$$;

drop trigger if exists items_touch on items;
create trigger items_touch
  before update on items
  for each row execute function set_diperbarui_pada();

drop trigger if exists threads_touch on threads;
create trigger threads_touch
  before update on threads
  for each row execute function set_diperbarui_pada();

drop trigger if exists transactions_touch on transactions;
create trigger transactions_touch
  before update on transactions
  for each row execute function set_diperbarui_pada();

-- ---------------------------------------------------------------------
-- Trigger: transaksi selesai -> barang terjual, penjual dapat hitungan
-- ---------------------------------------------------------------------
create or replace function on_transaction_selesai()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'Selesai' and old.status <> 'Selesai' then
    update items set status = 'terjual' where id = new.item_id and status <> 'terjual';
    update profiles
       set jumlah_terjual = jumlah_terjual + 1
     where id = new.seller_id;
  end if;

  if new.status = 'Dibatalkan' and old.status not in ('Dibatalkan', 'Selesai') then
    update items set status = 'tersedia' where id = new.item_id and status = 'dipesan';
  end if;

  return new;
end;
$$;

drop trigger if exists transactions_selesai on transactions;
create trigger transactions_selesai
  after update on transactions
  for each row execute function on_transaction_selesai();

-- ---------------------------------------------------------------------
-- Trigger: ulasan baru -> perbarui rating rata-rata penerima
-- ---------------------------------------------------------------------
create or replace function on_review_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update profiles
     set rating_rata = (
       select round(avg(skor)::numeric, 1) from reviews where to_user_id = new.to_user_id
     )
   where id = new.to_user_id;
  return new;
end;
$$;

drop trigger if exists reviews_rating on reviews;
create trigger reviews_rating
  after insert on reviews
  for each row execute function on_review_insert();
