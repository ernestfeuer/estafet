# DESIGN.md — Estafet Presentasi

## 1. Brief

| Dimensi | Isi |
|---|---|
| Tema | Estafet: pasar barang bekas mahasiswa, dengan bukti kondisi wajib dan serah-terima berstatus |
| Audiens | Dosen penguji dan mahasiswa lain pada sidang proyek |
| Tugas | Meyakinkan bahwa masalahnya nyata (data 29 responden), solusinya sudah dibuktikan lewat prototipe yang berjalan, dan batasannya jujur |
| Nada | Tenang, bukti dulu baru klaim; tanpa jargon pemasaran |
| Jumlah halaman | 13 |
| Bahasa | Indonesia |

## 2. Gaya

**Gaya: 商务现代 (Business Modern) dengan palet produk Estafet.**
Struktur kartu ber- garis 1px, satu warna aksen, angka besar sebagai jangkar.
Palet diambil dari DESIGN v2 aplikasi supaya tangkapan layar menyatu dengan
halaman, bukan bertabrakan.

## 3. Kanvas dan zona

- Kanvas 1280 × 720, padding 60 di keempat sisi → area isi 1160 × 600 (y 60–660).
- Kepala halaman: kicker 14px di y 60, judul 34–36px di y 86, garis 1px di y 152.
- Isi: y 176–628.
- Kaki halaman: y 670, 14px. Kiri: `Estafet · 22 November 2026`. Kanan: nomor halaman.
- Halaman sampul, penutup, dan dua halaman angka besar boleh tanpa kaki halaman.

## 4. Warna

| Peran | Hex | Pemakaian |
|---|---|---|
| Hutan (utama) | `#14301A` | Judul, isi teks utama, latar halaman sampul/penutup, bilah kesimpulan |
| Lime (aksen) | `#A4CF3A` | Angka kunci, penanda, bilah aksen. **Tidak pernah** dipakai sebagai warna teks di atas latar terang |
| Krem (dasar) | `#F7F9EE` | Latar halaman isi |
| Hijau muda | `#EAF4D3` | Latar kartu, sorotan baris |
| Garis | `#DDE6C8` | Garis 1px, batas kartu |
| Teks sekunder | `#5E6B55` | Keterangan, satuan, sumber |
| Merah | `#B42318` | Hanya untuk penanda masalah/risiko, ≤ 2% per halaman |

Kontras: hutan di atas krem ≈ 12:1; hijau muda di atas hutan ≈ 10:1. Lime hanya
sebagai isi bidang dengan teks hutan di atasnya (≈ 8:1).

## 5. Tipografi

- Latin: **Segoe UI** (tersedia di Windows, jatuh ke Helvetica di macOS).
- Satu keluarga untuk seluruh deck; angka memakai Segoe UI Bold.
- Tangga: sampul 96 / angka raksasa 76–96 / judul halaman 34 / judul kartu 24 /
  isi 18–20 / label 16 / kaki 14.
- Judul halaman selalu Bold; isi Regular; angka kunci Bold.
- Tidak ada huruf miring untuk penekanan; penekanan lewat ukuran dan tebal.

## 6. Motif visual

Satu garis 1px selebar area isi di bawah judul setiap halaman isi. Tidak ada
garis hias lain, tidak ada bayangan, tidak ada gradien.

## 7. Ikon dan gambar

| Berkas | Isi | Sumber | Halaman |
|---|---|---|---|
| `assets/beranda.png` | Layar Beranda: banner wisuda, pencarian, chip kategori, kartu barang | tangkapan layar aplikasi | P5 |
| `assets/bukti_kondisi.png` | Bagian Bukti kondisi: 3 foto (depan/detail/kekurangan) + pengakuan | tangkapan layar | P6 |
| `assets/chat.png` | Lembar chat internal dengan pesan terkirim | tangkapan layar | P7 |
| `assets/pesanan.png` | Daftar pesanan dengan status dan hitung mundur 24 jam | tangkapan layar | P8 |
| `assets/tab_chat.png` | Tab Chat berisi daftar percakapan | tangkapan layar | P9 |
| `assets/harga_buku.png` | Saran harga buku 70.000–85.000 dan opsi cepat laku | tangkapan layar | P10 |
| `assets/detail.png`, `assets/pengakuan_kondisi.png`, `assets/barang_saya.png` | Cadangan, tidak dipakai di 13 halaman inti | tangkapan layar | — |

Semua gambar adalah tangkapan layar asli aplikasi (jenis visual tunggal:
tangkapan produk). Tidak ada ilustrasi, tidak ada 3D.

## 8. Rencana halaman

| No | Judul | type | role | rhythm | layout | density |
|---|---|---|---|---|---|---|
| 1 | Estafet | cover | hero | peak | 大字报 (judul raksasa di bidang hutan) | teks ±40, tanpa gambar |
| 2 | Barang layak pakai berakhir di tempat sampah | content | supporting | valley | 5c: pernyataan kiri + tiga alasan berjarak | teks ±150, tanpa gambar |
| 3 | 29 responden mengubah prioritas | content | hero | peak | 5e: tiga angka besar + bilah kesimpulan | teks ±120, 3 angka |
| 4 | Tiga aturan yang membedakan | content | supporting | valley | 5g: rantai proses 3 tahap | teks ±130 |
| 5 | Beranda: satu layar, tiga keputusan | content | supporting | valley | 5a: ponsel kiri 38%, teks kanan | teks ±110, 1 gambar |
| 6 | Bukti kondisi tidak bisa dilewati | content | hero | peak | 5d: gambar 52% + bukti aturan | teks ±140, 1 gambar |
| 7 | Tanya tidak mengunci, Pesan menahan | content | supporting | valley | 5h: dua kolom berhadapan + bukti layar | teks ±150, 1 gambar |
| 8 | Empat langkah, peran jelas | content | supporting | valley | 5g: rantai 4 tahap + tangkapan pesanan | teks ±130, 1 gambar |
| 9 | Chat di dalam aplikasi | content | supporting | valley | 5m: judul kiri + daftar kanan + layar | teks ±120, 1 gambar |
| 10 | Harga yang tidak menakuti | content | hero | peak | 5l: perbandingan angka sebelum/sesudah | teks ±110, 2 angka |
| 11 | Yang menjaga aturan: basis data | content | supporting | valley | 5i: tiga lapis (layar, RPC, tabel) | teks ±160 |
| 12 | Yang sudah diuji, bukan diklaim | content | supporting | valley | 5d: daftar bukti + angka 16/16 | teks ±170 |
| 13 | Yang belum selesai | ending | hero | peak | 结尾 b: tiga batasan + ajakan | teks ±90 |

Anti-pattern yang dipegang seluruh deck: tanpa kartu seragam tiga kolom, tanpa
gradien, tanpa emoji, tanpa bayangan, tanpa diagram yang tidak menjelaskan
hubungan.

## 9. Angka yang dipakai (semua bisa ditelusuri)

| Angka | Arti | Sumber |
|---|---|---|
| 29 | Jumlah responden survei | `docs/estafet-master-plan.md` |
| 22/29 (76%) | Butuh foto kondisi nyata sebelum memesan | idem |
| 21/27 | Menilai wajar buku Rp 150.000 bekas di bawah Rp 90.000 | idem |
| 23/29 | Menilai saran harga kipas Rp 125.000–150.000 wajar | idem |
| 4/29 | Memilih chat sebagai kebutuhan utama | idem |
| 62% | Responden tidak tinggal di kos | idem |
| 70.000–85.000 | Saran harga baru untuk buku Rp 150.000, 6 bulan, kondisi Bagus | `src/utils/suggestPrice.js` (0,72 × 105.000) |
| 16/16 | Pemeriksaan browser yang lolos | uji asap Playwright, 22 Nov 2026 |
| 11 tabel / 28 policy / 19 fungsi | Isi skema `supabase/` | hasil uji SQL di Postgres |
