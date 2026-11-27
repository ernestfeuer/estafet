-- =====================================================================
-- Estafet — hak akses tabel
-- Jalankan setelah 005_storage.sql.
--
-- Kenapa berkas ini ada: tabel yang dibuat lewat MCP atau migrasi di luar
-- SQL Editor Supabase TIDAK mendapat default grant untuk peran anon dan
-- authenticated. Hasilnya, policy RLS sudah benar tetapi query tetap
-- ditolak dengan "permission denied for table ..." (42501).
--
-- Di sini grant diberikan sekali, lalu dibatasi lagi sesuai aturan:
-- - status items tidak bisa ditulis langsung (sudah dicabut di 002);
-- - transaksi dan transaction_events hanya SELECT, semua tulis lewat RPC;
-- - messages hanya bisa mengubah kolom dibaca (sudah diatur di 002).
-- =====================================================================

grant select, insert, update, delete on profiles to authenticated;
grant select, insert, delete on items to authenticated;
grant select, insert, delete on item_photos to authenticated;
grant select, insert, delete, update on favorites to authenticated;
grant select, insert, update on requests to authenticated;
grant select, insert on threads to authenticated;
grant select, insert on messages to authenticated;
grant select on transactions to authenticated;
grant select on transaction_events to authenticated;
grant select, insert on reviews to authenticated;

-- Pastikan pembatasan kolom dari 002 tetap berlaku setelah grant di atas.
revoke update on items from authenticated;
grant update (
  nama, kategori, harga, harga_baru, lama_pakai_bulan, kondisi, deskripsi,
  lokasi_serah_terima, donasi_otomatis, kekurangan, fungsi_normal, lengkap,
  pernah_diperbaiki, jurusan, semester, mata_kuliah
) on items to authenticated;

revoke update on messages from authenticated;
grant update (dibaca) on messages to authenticated;

revoke insert, update, delete on transactions from authenticated;
revoke insert, update, delete on transaction_events from authenticated;

-- Fungsi RPC yang dipakai aplikasi (002/003 sudah memberi sebagian).
grant execute on function publish_item(uuid) to authenticated;
grant execute on function start_inquiry(uuid) to authenticated;
grant execute on function create_order(uuid) to authenticated;
grant execute on function advance_transaction(uuid) to authenticated;
grant execute on function cancel_transaction(uuid, text) to authenticated;
grant execute on function mark_thread_read(uuid) to authenticated;

-- Pemeriksaan:
-- select table_name, string_agg(privilege_type, ',' order by privilege_type)
-- from information_schema.role_table_grants
-- where table_schema = 'public' and grantee = 'authenticated'
-- group by table_name order by table_name;
