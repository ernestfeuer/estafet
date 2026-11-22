# Kerangka database Estafet

Empat berkas SQL yang siap ditempel ke **SQL Editor Supabase**, berurutan.
Belum ada kredensial di repo ini; semuanya masih bisa dijalankan kapan saja
setelah project Supabase dibuat.

| Urutan | Berkas | Isi |
|---|---|---|
| 1 | `001_schema.sql` | Tabel, tipe enum, indeks, trigger `diperbarui_pada`, trigger transaksi selesai → barang terjual, agregasi rating |
| 2 | `002_rls.sql` | Row Level Security: 23 policy + pencabutan hak `UPDATE` pada kolom status |
| 3 | `003_functions.sql` | RPC: `publish_item`, `start_inquiry`, `create_order`, `advance_transaction`, `cancel_transaction`, `expire_holds`, `mark_thread_read` |
| 4 | `004_seed.sql` | 5 akun demo, 6 barang, 18 foto, 3 permintaan, 1 percakapan, 2 transaksi, 1 ulasan |

## Aturan yang ditegakkan database, bukan hanya tampilan

1. **Bukti kondisi wajib.** `publish_item()` menolak menayangkan barang bila
   `kekurangan`, `fungsi_normal`, atau `lengkap` masih kosong, atau foto
   belum lengkap tiga slot (depan, detail, cacat).
2. **Satu barang, satu transaksi aktif.** Indeks unik parsial
   `transactions_aktif_uniq` menolak transaksi kedua selama yang pertama
   belum batal atau selesai.
3. **Penahanan 24 jam.** `create_order()` mengisi `hold_expires_at`.
   `expire_holds()` membatalkan yang kedaluwarsa dan mengembalikan barang
   ke `tersedia`.
4. **Perpindahan status berperan.** `advance_transaction()` hanya
   mengizinkan penjual menandai "diserahkan" dan hanya pembeli menandai
   "selesai".
5. **Status tidak bisa diubah dari klien.** Hak `UPDATE` pada kolom
   `items.status` dicabut; semua perubahan lewat RPC.

## Setelah ditempel

1. Aktifkan **Authentication → Email** di Supabase.
2. Buat bucket Storage `item-photos` (public read), lalu ganti kolom
   `item_photos.url` dengan URL bucket tersebut.
3. Jadwalkan `select expire_holds();` tiap 10 menit lewat `pg_cron`:

   ```sql
   select cron.schedule('expire-holds', '*/10 * * * *', $$ select expire_holds(); $$);
   ```

4. Isi `.env.local` aplikasi:

   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

## Cara menguji berkas ini tanpa Supabase

Berkas SQL sudah dijalankan pada Postgres sungguhan (PGlite/WASM) lewat
`tools/smoke/uji-sql.cjs` di ruang kerja. Hasil terakhir: keempat berkas
lolos, 23 policy, 13 fungsi, dan dua aturan bisnis di atas terbukti
menolak input yang salah.
