-- =====================================================================
-- Estafet — fungsi transaksi (RPC)
-- Jalankan setelah 002_rls.sql.
--
-- Semua perpindahan status barang dan transaksi melewati fungsi di sini.
-- Klien tidak bisa mengubah status langsung, jadi aturan mainnya konsisten
-- dengan yang ada di aplikasi:
--   Kesepakatan -> Bertemu      : penjual atau pembeli
--   Bertemu     -> Diserahkan   : hanya penjual
--   Diserahkan  -> Selesai      : hanya pembeli
-- Penahanan 24 jam: kalau lewat, transaksi batal dan barang kembali tersedia.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Terbitkan barang (P0-2: tidak tayang tanpa bukti kondisi lengkap)
-- ---------------------------------------------------------------------
create or replace function publish_item(p_item uuid)
returns items
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item items;
  v_foto int;
begin
  select * into v_item from items where id = p_item;

  if v_item is null then
    raise exception 'Barang tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_item.seller_id <> auth.uid() then
    raise exception 'Hanya pemilik barang yang boleh menayangkan' using errcode = '42501';
  end if;

  if v_item.status <> 'draft' then
    raise exception 'Barang sudah pernah ditayangkan' using errcode = 'P0001';
  end if;

  if v_item.kekurangan is null or v_item.fungsi_normal is null or v_item.lengkap is null then
    raise exception 'Pengakuan kondisi belum lengkap' using errcode = 'P0001';
  end if;

  select count(*) into v_foto
    from item_photos p
   where p.item_id = p_item and p.slot in ('depan', 'detail', 'cacat');

  if v_foto < 3 then
    raise exception 'Butuh 3 foto: depan, detail, dan kekurangan' using errcode = 'P0001';
  end if;

  update items set status = 'tersedia' where id = p_item returning * into v_item;
  return v_item;
end;
$$;

-- ---------------------------------------------------------------------
-- Mulai percakapan (Tanya) — tidak mengunci barang
-- ---------------------------------------------------------------------
create or replace function start_inquiry(p_item uuid)
returns threads
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item items;
  v_thread threads;
begin
  select * into v_item from items where id = p_item;

  if v_item is null or v_item.status = 'draft' then
    raise exception 'Barang tidak tersedia' using errcode = 'P0002';
  end if;

  if v_item.seller_id = auth.uid() then
    raise exception 'Tidak bisa menanyakan barang sendiri' using errcode = 'P0001';
  end if;

  select * into v_thread
    from threads
   where item_id = p_item and buyer_id = auth.uid();

  if v_thread.id is not null then
    return v_thread;
  end if;

  insert into threads (item_id, buyer_id, seller_id)
  values (p_item, auth.uid(), v_item.seller_id)
  returning * into v_thread;

  return v_thread;
end;
$$;

-- ---------------------------------------------------------------------
-- Pesan barang (menahan 24 jam)
-- ---------------------------------------------------------------------
create or replace function create_order(p_item uuid)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item items;
  v_trx transactions;
begin
  -- Kunci baris supaya dua pembeli tidak bisa memesan bersamaan.
  select * into v_item from items where id = p_item for update;

  if v_item is null or v_item.status <> 'tersedia' then
    raise exception 'Barang ini sedang tidak tersedia' using errcode = 'P0001';
  end if;

  if v_item.seller_id = auth.uid() then
    raise exception 'Tidak bisa memesan barang sendiri' using errcode = 'P0001';
  end if;

  insert into transactions (item_id, buyer_id, seller_id, status, hold_expires_at)
  values (p_item, auth.uid(), v_item.seller_id, 'Kesepakatan', now() + interval '24 hours')
  returning * into v_trx;

  update items set status = 'dipesan' where id = p_item;

  insert into transaction_events (transaction_id, status, oleh)
  values (v_trx.id, 'Kesepakatan', auth.uid());

  return v_trx;
end;
$$;

-- ---------------------------------------------------------------------
-- Majukan status transaksi
-- ---------------------------------------------------------------------
create or replace function advance_transaction(p_trx uuid)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trx transactions;
  v_next status_transaksi;
begin
  select * into v_trx from transactions where id = p_trx for update;

  if v_trx is null then
    raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
  end if;

  if auth.uid() not in (v_trx.buyer_id, v_trx.seller_id) then
    raise exception 'Bukan peserta transaksi ini' using errcode = '42501';
  end if;

  if v_trx.status = 'Kesepakatan' then
    if coalesce(v_trx.status_bayar, 'belum') <> 'lunas' then
      raise exception 'Pembayaran QR belum dikonfirmasi penjual' using errcode = 'P0001';
    end if;
    if v_trx.hold_expires_at is not null and v_trx.hold_expires_at < now() then
      raise exception 'Penahanan 24 jam sudah berakhir' using errcode = 'P0001';
    end if;
    v_next := 'Bertemu';
  elsif v_trx.status = 'Bertemu' then
    if auth.uid() <> v_trx.seller_id then
      raise exception 'Hanya penjual yang menandai barang diserahkan' using errcode = '42501';
    end if;
    v_next := 'Diserahkan';
  elsif v_trx.status = 'Diserahkan' then
    if auth.uid() <> v_trx.buyer_id then
      raise exception 'Hanya pembeli yang mengonfirmasi barang diterima' using errcode = '42501';
    end if;
    v_next := 'Selesai';
  else
    raise exception 'Status transaksi tidak bisa dimajukan lagi' using errcode = 'P0001';
  end if;

  update transactions
     set status = v_next,
         hold_expires_at = case when v_next = 'Bertemu' then null else hold_expires_at end
   where id = p_trx
   returning * into v_trx;

  insert into transaction_events (transaction_id, status, oleh)
  values (p_trx, v_next, auth.uid());

  return v_trx;
end;
$$;

-- ---------------------------------------------------------------------
-- Batalkan transaksi
-- ---------------------------------------------------------------------
create or replace function cancel_transaction(p_trx uuid, p_alasan text default null)
returns transactions
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trx transactions;
begin
  select * into v_trx from transactions where id = p_trx for update;

  if v_trx is null then
    raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
  end if;

  if auth.uid() not in (v_trx.buyer_id, v_trx.seller_id) then
    raise exception 'Bukan peserta transaksi ini' using errcode = '42501';
  end if;

  if v_trx.status in ('Selesai', 'Dibatalkan') then
    raise exception 'Transaksi ini sudah selesai' using errcode = 'P0001';
  end if;

  -- Setelah barang diserahkan, pembatalan tidak boleh sepihak.
  if v_trx.status = 'Diserahkan' then
    raise exception 'Barang sudah diserahkan; selesaikan lewat konfirmasi pembeli' using errcode = 'P0001';
  end if;

  update transactions
     set status = 'Dibatalkan',
         alasan_batal = coalesce(p_alasan, 'Dibatalkan pengguna')
   where id = p_trx
   returning * into v_trx;

  insert into transaction_events (transaction_id, status, oleh, keterangan)
  values (p_trx, 'Dibatalkan', auth.uid(), coalesce(p_alasan, 'Dibatalkan pengguna'));

  return v_trx;
end;
$$;

-- ---------------------------------------------------------------------
-- Bersihkan penahanan yang kedaluwarsa
-- Panggil dari cron (pg_cron) tiap 10 menit, atau dari Edge Function.
-- ---------------------------------------------------------------------
create or replace function expire_holds()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trx record;
  v_jumlah int := 0;
begin
  for v_trx in
    select * from transactions
     where status = 'Kesepakatan'
       and hold_expires_at is not null
       and hold_expires_at < now()
     for update
  loop
    update transactions
       set status = 'Dibatalkan',
           alasan_batal = 'Penahanan 24 jam berakhir'
     where id = v_trx.id;

    insert into transaction_events (transaction_id, status, keterangan)
    values (v_trx.id, 'Dibatalkan', 'Penahanan 24 jam berakhir');

    v_jumlah := v_jumlah + 1;
  end loop;

  return v_jumlah;
end;
$$;

-- ---------------------------------------------------------------------
-- Tandai pesan sudah dibaca
-- ---------------------------------------------------------------------
create or replace function mark_thread_read(p_thread uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update messages
     set dibaca = true
   where thread_id = p_thread
     and sender_id <> auth.uid()
     and dibaca = false
     and is_thread_member(p_thread);
$$;

-- ---------------------------------------------------------------------
-- Hak eksekusi
-- ---------------------------------------------------------------------
grant execute on function publish_item(uuid) to authenticated;
grant execute on function start_inquiry(uuid) to authenticated;
grant execute on function create_order(uuid) to authenticated;
grant execute on function advance_transaction(uuid) to authenticated;
grant execute on function cancel_transaction(uuid, text) to authenticated;
grant execute on function mark_thread_read(uuid) to authenticated;
-- expire_holds hanya untuk service_role (cron), bukan pengguna biasa.
revoke execute on function expire_holds() from authenticated, anon;
