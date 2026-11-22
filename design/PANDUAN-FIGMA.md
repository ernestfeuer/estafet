# Panduan Memakai Paket Handoff di Figma

Tujuan: membangun file Figma yang nilainya **identik** dengan prototype, supaya desain dan  
kode tidak pernah berbeda warna, ukuran huruf, atau radius.

Waktu yang wajar: 20 menit untuk menyiapkan token dan style, lalu 1–2 jam untuk komponen  
dan layar pertama. Setelah komponen jadi, layar berikutnya cepat.

---

## Langkah 0 — Persiapan

1. **Pasang font.** Unduh *Plus Jakarta Sans* dari Google Fonts, lalu pasang di sistem  
   (bobot 400, 500, 600, 700, 800). Kalau font belum terpasang, Figma akan menggantinya  
   diam-diam dan semua text style jadi meleset.
2. **Pasang plugin** *Tokens Studio for Figma* dari Figma Community (gratis untuk  
   pemakaian dasar). Ini yang membaca `tokens.json`.
3. Siapkan berkas baru di Figma.

---

## Langkah 1 — Struktur berkas

Buat lima halaman (Pages) dengan urutan ini:

```
00 Cover
01 Tokens
02 Components
03 Screens — Mobile (390)
04 Screens — Desktop (1440)
```

Halaman `01 Tokens` tidak dipakai untuk menggambar; isinya hanya style dan variable yang  
dihasilkan plugin. Memisahkannya membuat panel style tetap rapi saat kamu bekerja.

---

## Langkah 2 — Impor token

1. Buka plugin **Tokens Studio**.
2. Pada panel token, pilih **Tools → Import** (atau tempel isi `tokens.json` ke editor  
   JSON di plugin).
3. Pilih berkas `design/tokens.json` dari folder proyek.
4. Setelah masuk, kamu akan melihat grup: `color`, `radius`, `fontFamily`, `fontWeight`,  
   `fontSize`, `lineHeight`, `typography`, `spacing`, `shadow`, `borderWidth`, `sizing`,  
   `opacity`.
5. Buka tab **Styles & Variables** di plugin, centang semua set, lalu klik  
   **Create styles** dan **Create variables**.

Hasil yang seharusnya muncul:

| Jenis                                      | Jumlah      | Nama contoh                           |
| ------------------------------------------ | ----------- | ------------------------------------- |
| Color styles / variables                   | 17          | `color/lime`, `color/forest`          |
| Text styles (dari token `typography`)      | 7           | `typography/title`, `typography/body` |
| Effect styles (dari `shadow`)              | 1           | `shadow/float`                        |
| Number variables (radius, spacing, sizing) | 7 + 12 + 12 | `radius/card`, `spacing/4`            |

Kalau text style tidak muncul, penyebab paling umum: font belum terpasang (lihat Langkah 0).

---

## Langkah 3 — Verifikasi cepat

Sebelum menggambar apa pun, pastikan tiga hal ini:

1. Buat kotak kecil, terapkan `color/forest`. Hex harus `#14301A`.
2. Buat teks, terapkan `typography/section`. Harus 18 px, line-height 25, weight 700.
3. Buat kotak, terapkan `radius/card`. Sudut harus 20 px.

Kalau ketiganya benar, sisa token bisa dipercaya.

---

## Langkah 4 — Frame dan grid

**Mobile** — frame `390 × 844`, lalu:

- Layout grid: kolom 4, margin 16, gutter 12.
- Padding halaman 16.
- Navigasi bawah: pil melayang, lebar 358 (390 − 32), tinggi 64, jarak 16 dari bawah.

**Desktop** — frame `1440 × 900`, lalu:

- Rel samping 260 px, latar `color/surface`, garis kanan 1 px `color/border`.
- Area konten 1180 px, padding 40. Untuk halaman Pesanan/Profil/Dicari/Kebaikan,  
  konten 960 px.
- Kisi barang 4 kolom, gap 20.

Buat juga frame `1024 × 768` kalau ingin memeriksa breakpoint — di lebar ini rel samping  
sudah muncul, tetapi kisi masih 3 kolom.

---

## Langkah 5 — Bangun komponen (urutan ini penting)

Kerjakan berurutan; komponen bawah memakai komponen atas.

1. **Button** — 4 varian (primary, secondary, dark, text) × 3 state (default, hover,  
   disabled). Tinggi 52, radius `chip`, teks `body` bold.
2. **Field** — default, focus, error. Tinggi 52, radius `chip`, garis `border` 1 px;  
   saat focus jadi 2 px `forest`.
3. **Chip** — active (`lime`), idle (putih + garis). Tinggi 40, padding 16.
4. **StatusChip** — 7 status, pasangan warna ada di `HANDOFF.md` §2.
5. **Card** — barang, pesanan, ulasan, permintaan. Garis 1 px, **tanpa bayangan**.
6. **IconButton** — 44 × 44, lingkaran putih, `shadow/float`.
7. **BottomNav** dan **SideNav**.
8. **Sheet** — dua varian: ponsel (menempel bawah, radius atas 24) dan desktop (modal  
   tengah, radius penuh, lebar 520).
9. **Stepper**, **RatingForm**, **Toast**, **Switch**.

Semua komponen memakai **auto layout**. Jarak di dalam komponen diambil dari token  
`spacing`, bukan angka bebas.

---

## Langkah 6 — Susun layar

Urutan yang paling efisien, karena tiap layar memakai komponen yang sudah ada:

1. Beranda — banner, kolom cari, chip, kisi kartu.
2. Detail barang — dua kolom di desktop, satu kolom di ponsel.
3. Jual barang — form dan kotak foto.
4. Papan Dicari, Buku, Pesanan, Profil, Kebaikan.

Daftar isi tiap layar ada di `HANDOFF.md` §9. Untuk layar yang punya keadaan khusus  
(misalnya Pesanan dengan rating, atau Buku dengan hasil kosong), buat sebagai frame  
terpisah dengan nama `Pesanan — rating terkirim`, bukan menumpuk di satu frame.

---

## Langkah 7 — Menjaga agar tetap sinkron

Aturan mainnya: **kode adalah sumber kebenaran, Figma adalah cermin.**

- Jangan mengubah nilai warna atau radius langsung di Figma. Kalau berubah di Figma,  
  kode dan desain akan berbeda dan tidak ada yang tahu mana yang benar.
- Kalau ada perubahan di kode (`tailwind.config.js`), minta aku membuat ulang  
  `tokens.json`, lalu impor lagi. Plugin akan memperbarui style yang sudah ada —  
  layer dan komponenmu tidak hilang.
- Kalau kamu ingin mencoba arah visual baru, lakukan di Figma dulu, lalu kirim  
  keputusannya ke aku untuk diterapkan ke kode. Arah sebaliknya (Figma → kode) selalu  
  manual, dan itu wajar.

---

## Jebakan yang sering terjadi

| Gejala                                                   | Penyebab                                                     | Solusi                                           |
| -------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------ |
| Text style tidak muncul                                  | font belum terpasang                                         | pasang Plus Jakarta Sans, restart Figma          |
| Warna jadi abu-abu                                       | plugin membuat *variable*, bukan *style*, dan mode-nya salah | pakai style, atau pastikan mode collection benar |
| Radius pil jadi kotak                                    | nilai `999` diubah manual jadi `auto`                        | biarkan `999`                                    |
| Bayangan tidak ikut                                      | `shadow` jadi *effect style*, bukan variable                 | terapkan lewat panel Effects                     |
| Chip terlihat 40 px tapi sulit diklik di prototype Figma | area sentuh 44 px dicapai lewat perluasan tak terlihat       | buat hotspot 44 px terpisah kalau perlu          |
| Teks lime tidak terbaca                                  | lime dipakai sebagai warna teks                              | ganti ke `forest`; lime hanya isian              |

---

## Checklist sebelum dianggap selesai

- [ ] 17 color styles, 7 text styles, 1 effect style, 7 radius variables.
- [ ] Font Plus Jakarta Sans aktif di semua text style.
- [ ] Semua tombol 52 px (kecil 44 px), semua chip 40 px.
- [ ] Tidak ada kartu yang memakai bayangan.
- [ ] Tidak ada teks berwarna lime.
- [ ] Frame 390 dan 1440 keduanya ada untuk 8 layar.
- [ ] Komponen memakai auto layout, bukan posisi absolut.
- [ ] Nama layer memakai istilah yang sama dengan kode (`ItemCard`, `StatusChip`,  
  `BottomNav`) supaya mudah dicocokkan saat implementasi.
