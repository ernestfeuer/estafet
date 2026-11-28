# Panduan Uji Pengguna — Estafet

> Skenario dan catatan observasi untuk uji ke 5–10 mahasiswa. Prototipe ini memakai Supabase sebagai backend, tetapi semua pembayaran dan komisi masih **simulasi** — tidak ada uang yang benar-benar dikirim ke penjual. Pengunjung tanpa akun bisa melihat beranda dan barang; diminta masuk hanya saat memesan, bertanya, atau memasang barang.

## Tujuan uji

Mengukur apakah prototype Estafet mudah dipahami dan dipakai oleh mahasiswa. Ukuran keberhasilan (dari PRD §12):

| Ukuran | Target |
|---|---|
| Peserta dapat menemukan dan membuka barang tertentu tanpa bantuan | minimal 80% |
| Peserta dapat memasang iklan jual sampai selesai dalam < 3 menit | minimal 80% |
| Peserta dapat menjelaskan sendiri fungsi **harga disarankan** dan **Papan Dicari** | 100% |
| Rata-rata skor kejelasan tampilan | minimal 4 dari 5 |

## Cara menjalankan

1. Buka `http://localhost:5173/` (jalankan `npm install && npm run dev` di folder Estafet).
2. Sapa peserta, jelaskan ini prototype tugas kuliah, **bukan** aplikasi sungguhan.
3. Baca skenario satu per satu. Jangan bantu kecuali peserta benar-benar macet lebih dari 2 menit.
4. Catat hasil di tabel di bawah atau di spreadsheet terpisah.

## Skenario

### 1. Cari barang
> "Coba cari **kipas angin** yang dijual paling dekat dari kampus. Buka detailnya."

Amati: berapa lama sampai barang ditemukan, apakah peserta langsung menggunakan kolom pencarian atau mencoba kategori.

### 2. Pasang iklan
> "Kamu baru saja lulus dan ingin menjual **rice cooker** yang sudah dipakai 1,5 tahun, kondisinya masih bagus, perkiraan harga baru Rp 300.000. Pasang iklannya."

Amati: apakah peserta mengisi harga jual sendiri atau memakai **Pakai harga ini**; apakah mereka membaca penjelasan harga disarankan; waktu total pemasangan.

### 3. Papan Dicari
> "Temanmu butuh **meja belajar lipat** dengan budget maksimal Rp 150.000. Pasang permintaan untuknya, lalu lihat permintaanmu muncul di papan."

Amati: apakah peserta memahami bedanya papan ini dengan beranda; apakah mereka menjelaskan sendiri bahwa ini tempat **pembeli** meminta barang.

### 4. Lihat permintaan orang lain
> "Ada permintaan **buku Akuntansi Biaya**. Kalau kamu punya buku yang cocok, tawarkan ke mereka."

Amati: apakah peserta mengklik **Saya punya barangnya**, memilih barang yang sesuai, dan melihat notifikasi apakah terjadi.

### 5. Selesaikan transaksi
> "Kamu sudah janjian ketemu penjual dan barang sudah diterima. Tandai pesanan selesai dan beri rating."

Amati: tab mana yang dipilih (Dibeli/Dijual); apakah mereka menggeser status satu per satu; rating berapa yang diberikan.

## Checklist observasi

Centang saat peserta menunjukkan perilaku yang diharapkan.

| Topik | Ya | Tidak |
|---|---|---|
| Mengenal logo Estafet sebagai platform antar-mahasiswa | | |
| Memahami banner wisuda sebagai konteks penggunaan | | |
| Memahami bedanya beranda, Papan Dicari, dan halaman Buku | | |
| Memahami harga disarankan (bukan harga pasti) | | |
| Memahami saklar Estafet Kebaikan sebagai donasi otomatis | | |
| Mengenali chip status (Tersedia / Dipesan / Terjual / Didonasikan) | | |
| Mengenali stepper 3 langkah serah-terima | | |
| Merasa tombol-tombol mudah dijangkau di mobile | | |
| Merasa teks singkat dan ramah | | |
| Menginginkan fitur tambahan (catat di catatan) | | |

## Skor kejelasan tampilan

Minta peserta memberi skor 1–5 untuk pertanyaan:

> "Secara keseluruhan, seberapa jelas dan mudah dipahami tampilan Estafet?"

| Peserta | Skor |
|---|---|
| 1 | |
| 2 | |
| 3 | |
| 4 | |
| 5 | |
| 6 | |
| 7 | |
| 8 | |
| 9 | |
| 10 | |

## Catatan peserta

| Peserta | Skenario yang macet | Lama (detik) | Komentar |
|---|---|---|---|

## Hasil akhir

Setelah 5–10 peserta diuji, hitung:

- **Tingkat keberhasilan per skenario** (jumlah yang berhasil ÷ total peserta).
- **Waktu rata-rata** pemasangan iklan.
- **Rata-rata skor** kejelasan.
- **Fitur tambahan** yang paling sering diminta (untuk iterasi berikutnya).