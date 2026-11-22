-- =====================================================================
-- Estafet — Row Level Security
-- Jalankan setelah 001_schema.sql.
--
-- Aturan singkat:
-- - Semua orang yang login boleh melihat barang yang sudah tayang.
-- - Barang yang masih draft hanya terlihat pemiliknya.
-- - Perubahan status barang dan transaksi TIDAK boleh lewat UPDATE biasa;
--   hanya lewat fungsi di 003_functions.sql (security definer).
-- =====================================================================

alter table profiles enable row level security;
alter table items enable row level security;
alter table item_photos enable row level security;
alter table favorites enable row level security;
alter table requests enable row level security;
alter table threads enable row level security;
alter table messages enable row level security;
alter table transactions enable row level security;
alter table transaction_events enable row level security;
alter table reviews enable row level security;

-- ---------------------------------------------------------------------
-- Fungsi bantu (security definer supaya tidak memicu rekursi RLS)
-- ---------------------------------------------------------------------
create or replace function is_thread_member(p_thread uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from threads t
     where t.id = p_thread
       and (t.buyer_id = auth.uid() or t.seller_id = auth.uid())
  );
$$;

create or replace function is_trx_participant(p_trx uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from transactions t
     where t.id = p_trx
       and (t.buyer_id = auth.uid() or t.seller_id = auth.uid())
  );
$$;

create or replace function can_view_item(p_item uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from items i
     where i.id = p_item
       and (i.status <> 'draft' or i.seller_id = auth.uid())
  );
$$;

-- ---------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------
drop policy if exists profiles_select on profiles;
create policy profiles_select on profiles
  for select to authenticated using (true);

drop policy if exists profiles_insert on profiles;
create policy profiles_insert on profiles
  for insert to authenticated with check (id = auth.uid());

drop policy if exists profiles_update on profiles;
create policy profiles_update on profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- ---------------------------------------------------------------------
-- items
-- ---------------------------------------------------------------------
drop policy if exists items_select on items;
create policy items_select on items
  for select to authenticated
  using (status <> 'draft' or seller_id = auth.uid());

drop policy if exists items_insert on items;
create policy items_insert on items
  for insert to authenticated
  with check (seller_id = auth.uid() and status = 'draft');

drop policy if exists items_update on items;
create policy items_update on items
  for update to authenticated
  using (seller_id = auth.uid())
  with check (seller_id = auth.uid());

drop policy if exists items_delete on items;
create policy items_delete on items
  for delete to authenticated
  using (
    seller_id = auth.uid()
    and not exists (
      select 1 from transactions t
       where t.item_id = items.id and t.status not in ('Dibatalkan', 'Selesai')
    )
  );

-- Kolom status hanya boleh diubah lewat RPC (publish_item, create_order, ...).
revoke update on items from authenticated;
grant update (
  nama, kategori, harga, harga_baru, lama_pakai_bulan, kondisi, deskripsi,
  lokasi_serah_terima, donasi_otomatis, kekurangan, fungsi_normal, lengkap,
  pernah_diperbaiki, jurusan, semester, mata_kuliah
) on items to authenticated;

-- ---------------------------------------------------------------------
-- item_photos
-- ---------------------------------------------------------------------
drop policy if exists item_photos_select on item_photos;
create policy item_photos_select on item_photos
  for select to authenticated using (can_view_item(item_id));

drop policy if exists item_photos_insert on item_photos;
create policy item_photos_insert on item_photos
  for insert to authenticated
  with check (
    exists (
      select 1 from items i
       where i.id = item_id
         and i.seller_id = auth.uid()
         and i.status = 'draft'
    )
  );

drop policy if exists item_photos_delete on item_photos;
create policy item_photos_delete on item_photos
  for delete to authenticated
  using (
    exists (
      select 1 from items i
       where i.id = item_id and i.seller_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------
-- favorites
-- ---------------------------------------------------------------------
drop policy if exists favorites_all on favorites;
create policy favorites_all on favorites
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------
-- requests
-- ---------------------------------------------------------------------
drop policy if exists requests_select on requests;
create policy requests_select on requests
  for select to authenticated using (true);

drop policy if exists requests_insert on requests;
create policy requests_insert on requests
  for insert to authenticated with check (buyer_id = auth.uid());

drop policy if exists requests_update on requests;
create policy requests_update on requests
  for update to authenticated
  using (buyer_id = auth.uid())
  with check (buyer_id = auth.uid());

-- ---------------------------------------------------------------------
-- threads & messages
-- ---------------------------------------------------------------------
drop policy if exists threads_select on threads;
create policy threads_select on threads
  for select to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid());

drop policy if exists threads_insert on threads;
create policy threads_insert on threads
  for insert to authenticated
  with check (
    buyer_id = auth.uid()
    and seller_id <> auth.uid()
    and exists (
      select 1 from items i
       where i.id = item_id and i.seller_id = threads.seller_id and i.status <> 'draft'
    )
  );

drop policy if exists messages_select on messages;
create policy messages_select on messages
  for select to authenticated using (is_thread_member(thread_id));

drop policy if exists messages_insert on messages;
create policy messages_insert on messages
  for insert to authenticated
  with check (sender_id = auth.uid() and is_thread_member(thread_id));

-- Penerima boleh menandai pesan sudah dibaca; isi pesan tidak bisa diubah.
revoke update on messages from authenticated;
grant update (dibaca) on messages to authenticated;

drop policy if exists messages_update_dibaca on messages;
create policy messages_update_dibaca on messages
  for update to authenticated
  using (is_thread_member(thread_id) and sender_id <> auth.uid())
  with check (is_thread_member(thread_id));

-- ---------------------------------------------------------------------
-- transactions & transaction_events
-- ---------------------------------------------------------------------
drop policy if exists transactions_select on transactions;
create policy transactions_select on transactions
  for select to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid());

-- Tidak ada policy INSERT/UPDATE/DELETE: semua lewat RPC di 003.
revoke insert, update, delete on transactions from authenticated;

drop policy if exists transaction_events_select on transaction_events;
create policy transaction_events_select on transaction_events
  for select to authenticated using (is_trx_participant(transaction_id));

revoke insert, update, delete on transaction_events from authenticated;

-- ---------------------------------------------------------------------
-- reviews
-- ---------------------------------------------------------------------
drop policy if exists reviews_select on reviews;
create policy reviews_select on reviews
  for select to authenticated using (true);

drop policy if exists reviews_insert on reviews;
create policy reviews_insert on reviews
  for insert to authenticated
  with check (
    from_user_id = auth.uid()
    and exists (
      select 1 from transactions t
       where t.id = transaction_id
         and t.status = 'Selesai'
         and (t.buyer_id = auth.uid() or t.seller_id = auth.uid())
    )
  );
