# Rencana peningkatan panel admin Estafet

Dokumen ini merangkum kondisi panel admin saat ini dan rencana pengembangannya.
Tujuannya: membuat pengelola bisa menjaga kepercayaan komunitas tanpa perlu
membuka database langsung.

## Status eksekusi (29 November 2026)

| Bagian | Status |
|---|---|
| Fase 1 — metrik, tandai cair, riwayat laporan + SLA, kotak masuk notifikasi admin, ekspor CSV, pencarian | **Selesai** (migrasi `019_admin_ops.sql`) |
| Fase 2 — antrean barang `draft`, nonaktifkan/aktifkan pengguna, buka kasus, audit log | **Selesai** |
| Fase 3 — analitik PostHog/Sentry | **Tertunda**, menunggu akun dan kredensial eksternal |
| Fase 3 — ekspor CSV & pencarian global | **Selesai** |

Panel sekarang punya tujuh tab: Komisi, Verifikasi KTM, Laporan, Notifikasi,
Barang, Pengguna, dan Audit. Semua keputusan admin tercatat di `admin_log`.

## Kondisi sekarang

Panel admin (`/admin`, hanya untuk `peran = 'admin'`) sudah punya tiga tab:

| Tab | Isi | Status |
|---|---|---|
| Komisi | Total komisi simulasi 5%, jumlah transaksi, rincian per barang | Berjalan, belum ada penanda "dicairkan" |
| Verifikasi KTM | Antrean klaim, foto KTM privat via signed URL, Setujui/Tolak + alasan | Berjalan |
| Laporan | Daftar laporan barang/chat, alasan, Tangani/Tolak + catatan | Berjalan (migrasi `017`) |

Prinsip yang sudah dipakai dan harus dipertahankan:

- Semua data sensitif lewat RPC, bukan tabel terbuka.
- Keputusan admin selalu menghasilkan notifikasi ke pengguna.
- Label simulasi tetap jujur: komisi tidak benar-benar diterima.

## Fase 1 — penutup operasional harian

Prioritas tertinggi karena efeknya langsung terasa dan risikonya rendah.

1. **Ringkasan di atas tab.** Empat kartu metrik: barang aktif, transaksi
   berjalan, laporan baru, klaim menunggu. Angka diambil dari RPC ringkas,
   bukan dari seluruh tabel.
2. **Tandai komisi dicairkan.** Tambah kolom `status_cair` pada
   `komisi_ledger` (`belum`/`cair`), tombol per baris, dan filter. Ini menutup
   buku komisi yang sekarang hanya berupa angka akumulatif.
3. **Riwayat laporan per barang/pengguna.** Lihat semua laporan untuk satu
   item, termasuk yang sudah ditinjau, agar admin bisa melihat pola berulang.
   Tambahkan aksi "Sembunyikan barang" sebagai alternatif "Tangani".
4. **Kotak masuk notifikasi admin.** Laporan baru sudah membuat notifikasi;
   tampilkan daftarnya di tab tersendiri dengan *tandai dibaca* dan tautan
   langsung ke kartu laporan.

**Perkiraan perubahan:** migrasi `019_admin_ops.sql`, penambahan kartu metrik
di `Admin.jsx`, tanpa mengubah alur pengguna umum.

## Fase 2 — moderasi & akun

1. **Review barang baru.** Barang yang dipublish masuk status `draft` bila
   penjual belum terverifikasi; admin menyetujui atau meminta perbaikan.
   Ini mencegah foto/deskripsi menyesatkan tampil sebelum ditinjau.
2. **Manajemen pengguna.** Halaman profil pengguna dari sisi admin: riwayat
   transaksi, jumlah laporan masuk, status verifikasi, serta tombol
   suspend/aktifkan. Butuh kolom `aktif` di `profiles` dan RLS yang
   memblokir akun nonaktif di RPC tulis.
3. **Penanganan sengketa.** Ubah laporan menjadi "kasus" dengan lampiran
   chat, keputusan, dan tenggat tanggapan (SLA sederhana, misalnya 2x24 jam).
4. **Audit trail.** Tabel `admin_log` berisi actor, aksi, target, dan waktu.
   Setiap Setujui/Tolak/Tangani dicatat supaya keputusan bisa ditelusuri.

## Fase 3 — pengukuran & scaling

1. **Analitik ringan.** Pasang PostHog/Sentry dan ukur funnel:
   lihat barang → tanya → pesan → bayar → selesai. Ini melengkapi bukti
   uji pengguna yang masih tertunda.
2. **Ekspor CSV.** Komisi dan laporan bisa diunduh untuk keperluan laporan
   akademik atau serah terima ke pengelola berikutnya.
3. **Pencarian & filter global.** Cari berdasarkan nama barang, pelapor,
   atau status di seluruh tab admin.

## Yang sengaja tidak dilakukan dulu

- Grafik berat dan dashboard realtime: belum ada volume data yang cukup.
- Pembayaran/escrow sungguhan: butuh badan usaha dan approval payment gateway.
- OCR KTM otomatis: verifikasi manual sudah cukup untuk evaluasi akademik.
- Mengubah RLS lama tanpa migrasi dan uji ulang: 28 policy sudah lolos uji.

## Urutan yang disarankan

Fase 1 sebelum uji pengguna, karena admin perlu alat untuk membersihkan data
dan menutup komisi. Fase 2 setelah ada pengguna nyata. Fase 3 setelah alur
intinya stabil dan datanya cukup untuk dianalisis.
