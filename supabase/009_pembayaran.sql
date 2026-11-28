-- Pembayaran QR simulasi (tanpa payment gateway).
-- QR berisi detail pesanan, bukan QRIS resmi; dana tidak benar-benar berpindah.

alter table public.transactions
  add column if not exists metode_bayar text not null default 'QR',
  add column if not exists status_bayar text not null default 'belum'
    check (status_bayar in ('belum', 'menunggu', 'lunas')),
  add column if not exists dibayar_pada timestamptz;

-- Transaksi lama dianggap lunas supaya alur yang sudah diuji tetap bisa
-- dilanjutkan setelah migrasi ini dipasang.
update public.transactions
   set status_bayar = 'lunas',
       dibayar_pada = coalesce(dibayar_pada, now())
 where status_bayar = 'belum';

-- ---------------------------------------------------------------------
-- Pembeli menandai sudah membayar lewat QR
-- ---------------------------------------------------------------------
create or replace function public.bayar_qr(p_trx uuid)
returns transactions
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_trx transactions;
begin
  select * into v_trx from transactions where id = p_trx for update;

  if v_trx is null then
    raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
  end if;

  if auth.uid() <> v_trx.buyer_id then
    raise exception 'Hanya pembeli yang bisa menandai sudah bayar' using errcode = '42501';
  end if;

  if v_trx.status in ('Dibatalkan', 'Selesai') then
    raise exception 'Transaksi sudah tidak aktif' using errcode = 'P0001';
  end if;

  update transactions
     set metode_bayar = 'QR',
         status_bayar = 'menunggu',
         dibayar_pada = null,
         diperbarui_pada = now()
   where id = p_trx
   returning * into v_trx;

  return v_trx;
end;
$$;

-- ---------------------------------------------------------------------
-- Penjual mengonfirmasi pembayaran QR
-- ---------------------------------------------------------------------
create or replace function public.konfirmasi_bayar_qr(p_trx uuid)
returns transactions
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_trx transactions;
begin
  select * into v_trx from transactions where id = p_trx for update;

  if v_trx is null then
    raise exception 'Transaksi tidak ditemukan' using errcode = 'P0002';
  end if;

  if auth.uid() <> v_trx.seller_id then
    raise exception 'Hanya penjual yang bisa mengonfirmasi pembayaran' using errcode = '42501';
  end if;

  if v_trx.status in ('Dibatalkan', 'Selesai') then
    raise exception 'Transaksi sudah tidak aktif' using errcode = 'P0001';
  end if;

  if v_trx.status_bayar <> 'menunggu' then
    raise exception 'Pembeli belum menandai sudah bayar' using errcode = 'P0001';
  end if;

  update transactions
     set status_bayar = 'lunas',
         dibayar_pada = now(),
         diperbarui_pada = now()
   where id = p_trx
   returning * into v_trx;

  return v_trx;
end;
$$;

-- ---------------------------------------------------------------------
-- Status transaksi tidak bisa maju sebelum pembayaran dikonfirmasi.
-- Salinan advance_transaction dari 003_functions.sql dengan satu syarat
-- tambahan; 003_functions.sql juga diperbarui agar instalasi baru identik.
-- ---------------------------------------------------------------------
create or replace function advance_transaction(p_trx uuid)
returns transactions
language plpgsql
security definer
set search_path = public, pg_temp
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

grant execute on function public.bayar_qr(uuid) to authenticated;
grant execute on function public.konfirmasi_bayar_qr(uuid) to authenticated;
