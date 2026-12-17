# Kerangka database Estafet

Sebelas berkas SQL yang siap ditempel ke **SQL Editor Supabase**, berurutan.
Belum ada kredensial di repo ini; semuanya masih bisa dijalankan kapan saja
setelah project Supabase dibuat. Panduan langkah demi langkahnya ada di
`PANDUAN-SUPABASE.md` di akar proyek.

| Urutan | Berkas | Isi |
|---|---|---|
| 1 | `001_schema.sql` | Tabel, tipe enum, indeks, trigger `diperbarui_pada`, trigger transaksi selesai → barang terjual, agregasi rating |
| 2 | `002_rls.sql` | Row Level Security: 23 policy + pencabutan hak `UPDATE` pada kolom status |
| 3 | `003_functions.sql` | RPC: `publish_item`, `start_inquiry`, `create_order`, `advance_transaction`, `cancel_transaction`, `expire_holds`, `mark_thread_read` |
| 4 | `004_seed.sql` | 5 akun demo, 6 barang, 18 foto, 3 permintaan, 1 percakapan, 2 transaksi, 1 ulasan |
| 5 | `005_storage.sql` | Bucket `item-photos` (5 MB, hanya JPEG/PNG/WebP) + 4 policy: baca publik, unggah/ganti/hapus hanya di folder sendiri |
| 6 | `006_grants.sql` | Hak akses tabel untuk peran `authenticated` (wajib kalau tabel dibuat lewat MCP, bukan SQL Editor) |
| 7 | `007_status_barang.sql` | RPC `tandai_status_barang`: ubah status dari Barang Saya tanpa menimpa status yang sedang ditransaksikan |
| 8 | `008_auth_profile.sql` | Trigger `on_auth_user_created`: membuat `public.profiles` otomatis untuk pengguna baru email/Google |
| 9 | `009_pembayaran.sql` | Kolom `metode_bayar`, `status_bayar`, `dibayar_pada`; RPC `bayar_qr` dan `konfirmasi_bayar_qr`; status tidak bisa maju sebelum bayar dikonfirmasi |
| 10 | `010_admin_profil.sql` | Peran admin, buku besar `komisi_ledger`, RPC `simpan_profil` dan `admin_komisi` |
| 11 | `011_publik.sql` | Hak SELECT untuk `anon` pada profil, barang, foto, dan Papan Dicari |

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
5. **Pembayaran QR simulasi.** Hanya pembeli yang bisa menandai sudah bayar
   dan hanya penjual yang bisa mengonfirmasi. `advance_transaction()` menolak
   langkah Kesepakatan → Bertemu sebelum pembayaran dikonfirmasi. QRIS yang
   ditampilkan aplikasi hanya contoh simulasi dan tidak memindahkan dana.
6. **Status tidak bisa diubah dari klien.** Hak `UPDATE` pada kolom
   `items.status` dicabut; semua perubahan lewat RPC.

## Setelah ditempel

1. Aktifkan **Authentication → Email** di Supabase.
2. Untuk Google, aktifkan provider **Authentication → Providers → Google**,
   isi Client ID/Secret dari Google Cloud, dan daftarkan
   `https://<project>.supabase.co/auth/v1/callback` sebagai *Authorized
   redirect URI*. Tambahkan origin aplikasi ke *Authorized JavaScript origins*
   dan ke *URL Configuration → Redirect URLs* dengan akhiran `/auth/callback`.
3. Bucket Storage dibuat oleh `005_storage.sql`; setelah itu ganti kolom
   `item_photos.url` dengan URL bucket tersebut (atau biarkan adapter yang
   mengisinya saat unggah).
4. Periksa penahanan sebelum mengaktifkan [Supabase Cron](https://supabase.com/docs/guides/cron/install).
   Eksekusi pertama dapat membatalkan semua pesanan lama yang melewati batas.
   Tinjau hitungan per status barang dan selesaikan ketidaksesuaian terlebih dahulu.

   ```sql
   select i.status, count(*) as lewat_batas
   from public.transactions t join public.items i on i.id = t.item_id
   where t.status = 'Kesepakatan' and t.hold_expires_at < now()
   group by i.status;
   ```

   Uji pada staging dengan pesanan aktif dan kedaluwarsa. Setelah perubahan data
   disetujui, aktifkan pg_cron dan pastikan tidak ada penjadwal lain untuk fungsi ini.
   Jalankan [020_jadwal_penahanan.sql](020_jadwal_penahanan.sql) sebagai pengelola
   database. Skrip membatasi izin eksekusi, memeriksa jadwal yang sudah ada,
   lalu menjadwalkan `public.expire_holds()` setiap 10 menit. Semua status simulasi
   pembayaran ikut diproses selama pesanan masih di tahap Kesepakatan.

   Periksa hasil setelah satu siklus dan ulangi hitungan di atas. Pembatalan harus
   tercatat sekali di transaction_events. Barang yang dipesan kembali tersedia.

   ```sql
   select r.start_time, r.status from cron.job_run_details r
   join cron.job j using (jobid) where j.jobname = 'expire-holds'
   order by r.start_time desc limit 3;
   ```

   Untuk menghentikan eksekusi berikutnya, gunakan `select cron.unschedule('expire-holds');`.
   Ini tidak mengembalikan pesanan yang sudah dibatalkan.

5. Isi `.env.local` aplikasi:

   ```
   VITE_DATA_SOURCE=supabase
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

   Selama `VITE_DATA_SOURCE` masih `memori`, aplikasi berjalan penuh tanpa
   jaringan dan kunci di atas tidak dipakai.

## Cara menguji berkas ini tanpa Supabase

Berkas 001–004, 008, 009, 010, dan 011 sudah dijalankan pada Postgres
sungguhan (PGlite/WASM) lewat `tools/smoke/uji-sql.cjs` di ruang kerja.
Hasil terakhir: delapan berkas lolos, 28 policy, 19 fungsi, profil pengguna
baru dibuat otomatis, dan aturan bisnis di atas terbukti menolak input salah.

`005_storage.sql` tidak ikut uji itu karena memakai skema `storage` milik
Supabase, yang tidak ada di Postgres biasa. Berkas itu baru terbukti benar
setelah dijalankan di proyek Supabase sungguhan.
