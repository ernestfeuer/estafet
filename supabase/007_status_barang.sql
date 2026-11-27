-- =====================================================================
-- Estafet — status barang dari halaman Barang Saya
-- Jalankan setelah 006_grants.sql.
--
-- Kolom items.status memang sengaja dicabut hak UPDATE-nya di 002_rls.sql.
-- Tiga aksi pemilik (tandai terjual, tandai donasi, pasang lagi) lewat RPC
-- ini supaya aturan "barang sedang ditransaksi tidak bisa diubah sepihak"
-- tetap ditegakkan di server.
-- =====================================================================

create or replace function tandai_status_barang(p_item uuid, p_status text)
returns items
language plpgsql
security definer
set search_path = public
as $$
declare
  v_item items;
begin
  select * into v_item from items where id = p_item for update;

  if v_item is null then
    raise exception 'Barang tidak ditemukan' using errcode = 'P0002';
  end if;

  if v_item.seller_id <> auth.uid() then
    raise exception 'Hanya pemilik barang yang boleh mengubah status' using errcode = '42501';
  end if;

  if p_status not in ('tersedia', 'terjual', 'didonasikan') then
    raise exception 'Status barang tidak dikenal' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from transactions t
     where t.item_id = p_item
       and t.status not in ('Dibatalkan', 'Selesai')
  ) then
    raise exception 'Barang sedang dalam transaksi' using errcode = 'P0001';
  end if;

  update items set status = p_status::status_barang where id = p_item returning * into v_item;
  return v_item;
end;
$$;

grant execute on function tandai_status_barang(uuid, text) to authenticated;
