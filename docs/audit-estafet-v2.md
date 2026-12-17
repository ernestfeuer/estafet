# Estafet 2.0 · Audit awal dan panduan uji

17 Desember 2026 · Tahap pertama di branch lokal `codex/estafet-2.0`

## Titik awal

Tag lokal `estafet-pra-v2-20261217` menunjuk ke commit `61a38b7`, sama dengan master saat pekerjaan dimulai. Tag menyimpan referensi kode yang dilacak Git. Database, objek Storage, rahasia lokal, dan pengaturan layanan eksternal berada di luar arsip ini. Versi persis saat lomba belum diketahui.

Situs publik mengarahkan domain utama ke https://www.estafetspace.web.id/. Saat diperiksa tanpa login di Chromium, beranda merespons HTTP 200 dan menampilkan 30 tautan barang pada lebar 390 dan 1366 piksel. Jumlah ini hanya menggambarkan katalog yang dirender saat pemeriksaan. Tidak ada transaksi atau perubahan konfigurasi produksi.

## Mencoba perubahan

1. Jalankan `npm ci` pada checkout baru.
2. Jalankan `npm run dev:demo` lalu buka http://127.0.0.1:5187/. Mode ini memakai data contoh dan tidak memerlukan akun. Memuat ulang halaman mengembalikan kondisi awal.
3. Untuk uji browser, siapkan Chromium sekali dengan `npx playwright-core install chromium`. Jalankan `npm run test:katalog`. Tes menjalankan server sendiri di port 5191, mencegat permintaan eksternal dan memakai respons API tiruan.
4. Jalankan `npm run build:web -- --outDir .smoke/build-final` untuk memeriksa build tanpa menimpa dist. Perintah `npm run dev` biasa tetap mengikuti konfigurasi lokal yang bisa terhubung ke produksi.

## Temuan dan perbaikan

| Area | Temuan | Perubahan |
| --- | --- | --- |
| Katalog | Dua kolom cari di desktop dan promosi sebelum harga di ponsel | Pencarian utama di bagian atas, akses buku dipadatkan dan ajakan memasang PWA di bawah katalog |
| Pencarian | Pilihan hilang saat kembali dari detail. Menutup panel langsung mengubah filter | Parameter URL menyimpan pencarian, kategori, jarak, kondisi dan urutan. Perubahan diterapkan lewat Lihat hasil |
| Ketersediaan | Draf milik sendiri dapat ikut masuk daftar | Beranda dan Buku menyaring draf. Barang yang sudah dipesan atau terjual tetap diberi status |
| Jarak | Semua iklan baru diberi angka 400 m | Penjual mengisi perkiraan jarak titik temu dari kampus. Nilai 0 berarti di kampus. Data lama tetap utuh |
| Donasi | Tombol di pesanan aktif bertentangan dengan pembatasan di SQL 007. Saklar profil hanya menyimpan pilihan sementara | Pemilik mencatat penyerahan di Barang Saya untuk barang tersedia tanpa transaksi aktif. Penyimpanan status harus berhasil dahulu. Daftar mitra dilabeli simulasi |
| Koneksi | Kegagalan awal Supabase dapat menyisakan katalog contoh | Data contoh hanya di memori. Mode Supabase memberi pilihan coba lagi dan menghindari pemuatan ulang pada INITIAL_SESSION |
| Tata letak | Detail melebar keluar layar pada lebar 1024 piksel | Lebar foto disesuaikan dengan ruang kolom dan harga ganda disembunyikan di ukuran menengah |

## Batas pengujian dan prioritas sebelum rilis

1. **Validasi staging.** Cek kecocokan skrip SQL 001–019 dengan proyek uji. Pakai akun pembeli, penjual, dan admin terpisah untuk menguji Google OAuth, unggah foto, pembatasan akses, notifikasi serta transisi pesanan. Cek jadwal `expire_holds()` yang disebut di panduan Supabase.
2. **Data kampus.** Periksa kebijakan akses dan retensi KTM, termasuk bukti penghapusan setelah peninjauan. Kode lokal belum membuktikan penghapusan terjadwal di produksi.
3. **Pembayaran.** QR dan komisi 5% masih simulasi dengan konfirmasi manual. Jangan menyamakan status aplikasi dengan perpindahan dana.
4. **Donasi.** Kolom lama `donasi_otomatis` dipertahankan untuk kompatibilitas dan diartikan sebagai minat. Sebelum rilis, pastikan tidak ada pekerjaan eksternal yang menyalurkan barang berdasarkan flag tersebut. Catatan penyerahan berasal dari pemilik. Belum ada konfirmasi independen dari mitra.
5. **Jarak dan katalog.** Minta penjual mengonfirmasi jarak lama saat penyuntingan setelah izin kolom dan aturan validasi backend disiapkan. Angka 400 m saja tidak cukup untuk membedakan nilai lama yang benar dan nilai bawaan.
6. **Skala.** Saat login, `muatSemua()` meminta beberapa kumpulan data sekaligus termasuk pesan. Ukur waktu dan ukuran respons di staging, lalu prioritaskan pagination katalog dan pemuatan pesan per percakapan.

Tidak ada migrasi, perubahan DNS, push Git, atau deployment dalam tahap ini.

## Hasil verifikasi lokal

- Build web produksi berhasil memproses 1.680 modul ke direktori uji terpisah.
- Chromium lulus pada lebar 320, 390, 1024 dan 1366 piksel. Pengujian mencakup pencarian kosong, pembatalan filter, batas jarak, pengurutan harga, favorit, navigasi kembali dari detail, dan lebar halaman.
- Mode demo berhasil memasang iklan dengan tiga foto dan jarak 725 m. Nilai negatif ditolak dan nol diterima. Pencatatan donasi diuji dengan pembatalan dan konfirmasi.
- Simulasi empat respons API publik yang ditolak menampilkan tombol Coba lagi tanpa kartu contoh. Setelah respons normal dikembalikan, katalog dapat dibuka kembali.

## Tahap kedua · Detail, chat, pesanan dan profil

17 Desember 2026. Perubahan ada di branch yang sama. Gunakan akun demo bawaan untuk mencoba skenario berikut.

| Halaman | Alur yang dapat dicoba |
| --- | --- |
| [Kipas contoh](http://127.0.0.1:5187/barang/i1) | Pilih foto kekurangan, perbesar dan gunakan zoom. Tutup dengan Escape. Tanya membuka chat. Pesan menampilkan ringkasan dan meminta konfirmasi sebelum menahan barang. |
| [Pesanan pembeli](http://127.0.0.1:5187/pesanan?tab=dibeli) | Cek tahapan serah terima, lokasi dan batas waktu. Pembayaran tetap simulasi. Pembatalan memerlukan konfirmasi. |
| [Pesanan penjual](http://127.0.0.1:5187/pesanan?tab=dijual) | Buka chat pembeli rice cooker. Transaksi kursi yang selesai dapat diberi ulasan meskipun pembeli sudah mengulas penjual. |
| [Profil](http://127.0.0.1:5187/profil) | Cek jumlah pesanan aktif per peran dan pesan belum dibaca. Buka tab terkait, favorit, atau barang milik sendiri. |

### Perubahan pada data

- Adapter menunggu respons SDK untuk penulisan favorit, perubahan iklan, penandaan pesan dibaca dan pencatatan foto. Aplikasi menunggu hasil sebelum menampilkan perubahan favorit, rating, edit dan penghapusan iklan.
- Ketiga berkas foto diunggah ke Storage. URL dicatat bersama melalui satu INSERT ke tabel item_photos sebelum publish_item dipanggil. Ini sesuai dengan hak akses di skrip 006. Jika unggahan terhenti, draf dan sebagian berkas masih bisa tertinggal. Tidak ada pembersihan otomatis dalam tahap ini.
- Urutan chat mengikuti waktu pesan terakhir. UI menggunakan identitas lawan bicara untuk kedua peran dan memakai ID pesan agar respons REST dan peristiwa Realtime tidak menggandakan pesan. Percakapan yang baru masuk diambil berdasarkan ID jika belum ada di daftar. Tanda dibaca bergantung pada sinkronisasi Realtime.
- Waktu ulasan diambil dari tanggal pembuatan. Status sudah mengulas mengikuti pasangan transaksi dan pemberi ulasan, sesuai batas unik pada skema lokal.
- Font Plus Jakarta Sans dimuat bersama aplikasi. Lisensi tersedia di public/plus-jakarta-sans-license.txt.

### Pemeriksaan berulang

Jalankan `npm test` setelah pemasangan dependensi dan Chromium. Sediakan port lokal 5191 dan 5192. Tes SDK menggunakan fetch tiruan di Node. Tes browser memblokir permintaan eksternal dan memakai mode demo maupun API tiruan. Untuk menyimpan cuplikan layar di .smoke, jalankan `$env:ESTAFET_PREVIEW='1'; npm run test:transaksi` dalam PowerShell. Berkas ini diabaikan Git.

Konektor Supabase yang tersedia tidak memiliki akses ke proyek Estafet saat diperiksa. Konfigurasi layanan produksi, migrasi terpasang, RLS aktual, pengiriman Realtime antara dua sesi, dan login Google tetap perlu diverifikasi menggunakan lingkungan uji yang sesuai. Tidak ada kredensial, isi percakapan pengguna, atau data KTM yang disalin ke pengujian.
