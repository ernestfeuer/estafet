# Estafet — Paket Handoff Desain

Dokumen ini adalah acuan untuk membangun ulang UI Estafet di Figma (atau alat desain lain)
memakai nilai yang **sama persis** dengan kode prototype. Semua angka di sini diambil dari
`tailwind.config.js` dan `src/index.css`, bukan perkiraan.

Berkas pendamping:

- `tokens.json` — token siap impor ke Tokens Studio (plugin Figma).
- `PANDUAN-FIGMA.md` — langkah teknis memakai paket ini.

---

## 1. Empat aturan yang tidak boleh dilanggar

1. **Lime tidak pernah jadi warna teks.** Kontras lime `#A4CF3A` di atas cream hanya
   **1,71:1**. Lime hanya untuk isian: tombol, chip aktif, saklar, tombol Jual.
2. **Teks selalu forest atau text-muted** di atas cream/surface.
3. **Kartu memakai garis, bukan bayangan.** Hanya elemen melayang (navigasi, bilah aksi,
   toast, tombol ikon) yang memakai bayangan.
4. **Satu aksen saja.** Tidak ada warna kedua selain lime. Status memakai pasangan
   success/warning/danger yang sudah ditetapkan.

---

## 2. Warna

| Token | Hex | Dipakai untuk | Kontras terukur |
|---|---|---|---|
| `forest` | `#14301A` | teks utama, ikon, garis tegas, latar kartu profil | 13,45:1 di cream · 7,88:1 di lime |
| `text-muted` | `#5E6B55` | teks sekunder: jarak, waktu, keterangan | 5,32:1 di cream · 5,66:1 di surface |
| `lime` | `#A4CF3A` | isian tombol, chip aktif, saklar, tombol Jual | — (jangan untuk teks) |
| `lime-hover` | `#93BD2B` | hover isian lime | — |
| `lime-tint` | `#EAF4D3` | latar chip, ikon dalam lingkaran, kartu sorotan | forest di atasnya 12,52:1 |
| `forest-soft` | `#1F4A2B` | hover elemen forest | — |
| `on-forest-muted` | `#C9D8B6` | teks sekunder di atas latar forest | 9,53:1 di forest |
| `cream` | `#F7F9EE` | latar halaman | — |
| `surface` | `#FFFFFF` | kartu, input, sheet, navigasi | — |
| `border` | `#DDE6C8` | garis kartu, pemisah, garis input | — |
| `success` / `success-bg` | `#25611E` / `#E3F3C6` | status Selesai, badge terverifikasi | 6,38:1 |
| `warning` / `warning-bg` | `#6B4E00` / `#FFF3C4` | status Bertemu | 6,95:1 |
| `danger` / `danger-bg` | `#B42318` / `#FDE8E6` | pesan galat, ikon favorit aktif | 5,59:1 |

Catatan: `frame #EEF2E2` masih ada di token tetapi **tidak dipakai lagi** sejak layout
desktop menggantikan bingkai 480 px. Jangan dipakai untuk desain baru.

---

## 3. Tipografi

Font: **Plus Jakarta Sans** (Google Fonts). Bobot yang dipakai: 400, 500, 600, 700, 800.

| Token | Ukuran | Baris | Bobot | Dipakai untuk |
|---|---|---|---|---|
| `title` | 24 | 30 | 800 | judul halaman, nama barang di detail |
| `hero` | 24 | 30 | 800 | harga besar di detail |
| `section` | 18 | 25 | 700 | judul bagian, judul sheet, judul banner |
| `price` | 17 | 24 | 800 | harga di kartu dan bar aksi |
| `card` | 14 | 20 | 600 | nama barang di kartu, judul kartu pesanan |
| `body` | 14 | 21 | 400 | teks isi, label, tombol, input |
| `caption` | 12 | 17 | 500 | jarak, waktu, chip kondisi, label statistik |

Huruf tebal tambahan (`semibold`/`bold`) dipakai untuk penekanan di dalam token `body`
dan `caption` — misalnya label tombol, nama menu, angka statistik.

---

## 4. Radius

| Token | Nilai | Dipakai untuk |
|---|---|---|
| `chip` | 999 | tombol, chip, input, navigasi, avatar |
| `banner` | 24 | banner beranda, foto besar detail, kartu profil |
| `card` | 20 | kartu barang, kartu ulasan, kartu pesanan |
| `photo` | 16 | foto di dalam kartu |
| `bar` | 28 | bar aksi melayang |
| `thumb` | 12 | miniatur 56–80 px |

---

## 5. Jarak

Skala 4 px: `4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64`.

Yang paling sering muncul:

- Padding halaman: **16** di ponsel, **40** di desktop.
- Jarak antar-kartu: **12** di ponsel, **20** di desktop.
- Padding dalam kartu: **12** (kartu barang 8–12, kartu pesanan 12).
- Jarak label ke input: **4**; antar-field form: **16**.
- Jarak judul bagian ke konten: **8–12**.

---

## 6. Layout

### Ponsel (< 1024 px)

- Lebar konten: **480 px** maksimal, padding 16 px.
- Kisi barang: **2 kolom**, gap 12.
- Navigasi bawah: pil melayang, tinggi 64, lebar maksimal 440 (480 − 16 kiri-kanan),
  16 px dari bawah.
- Bilah aksi (Detail & Jual): melayang di atas, radius 28, navigasi disembunyikan.

### Desktop (≥ 1024 px)

- Rel samping: **260 px**, latar putih, garis kanan 1 px.
- Konten: **1180** (Beranda, Buku, Detail) · **1080** (Jual) · **960**
  (Pesanan, Profil, Dicari, Kebaikan), padding 40.
- Kisi barang: **3 kolom** (1024–1279), **4 kolom** (≥ 1280), gap 20.
- Detail & Jual: dua kolom — foto 460 / 380 px, sisanya isian.
- Sheet: modal di tengah, lebar maksimal 520, radius 24.

Breakpoint: `lg` = 1024 px, `xl` = 1280 px. Tidak ada breakpoint `md` untuk kisi, karena
di 768 px konten masih 480 px.

---

## 7. Ukuran komponen

| Komponen | Ukuran |
|---|---|
| Tombol utama / sekunder / input | tinggi **52**, radius pil, padding horizontal 20 |
| Tombol kecil, tombol ikon, tab | **44 × 44** |
| Chip kategori/kondisi/lokasi | tinggi **40**, padding horizontal 16, gap 6 |
| Area sentuh minimum | **44** (pada chip & saklar dicapai lewat perluasan tak terlihat) |
| Saklar | **56 × 32**, kenop 24 |
| Navigasi bawah | tinggi **64**, item **44**, tombol Jual **56** + cincin 4 px cream |
| Avatar | **80** (profil), **44** (bilah atas), **32** (ulasan/pesanan) |
| Ikon dalam lingkaran | **44** |
| Bayangan `float` | `0 8 24 rgba(20,48,26,0.10)` |

---

## 8. Inventaris komponen

Buat sebagai komponen Figma dengan varian berikut:

| Komponen | Varian | Catatan |
|---|---|---|
| Button | primary, secondary, dark, text · default/hover/disabled · full/auto | primary = lime + teks forest; secondary = putih + garis forest 1,5 |
| Field | default, focus, error | focus = garis forest 2 px |
| Chip | active (lime), idle (putih + garis) | tinggi 40, radius pil |
| Card | barang, pesanan, ulasan, permintaan | garis `border` 1 px, tanpa bayangan |
| StatusChip | tersedia, dipesan, terjual, didonasikan, kesepakatan, bertemu, selesai | lihat pasangan warna di §2 |
| IconButton | default, hover | 44 × 44, lingkaran putih, bayangan float |
| BottomNav | 5 item, item aktif | item aktif = latar lime-tint; Jual = lingkaran lime |
| SideNav | item aktif/non-aktif | 260 px, ikon + label |
| Sheet | ponsel (dari bawah), desktop (modal) | judul tetap, isi bisa digulir, maks 85vh |
| Stepper | 3 langkah, aktif/selesai | Kesepakatan → Bertemu → Selesai |
| RatingForm | kosong, terisi | 5 bintang, bintang terisi lime |
| Toast | satu baris | latar forest, teks putih, radius pil |
| Switch | on, off | 56 × 32 |

---

## 9. Inventaris layar

| Layar | Rute | Isi utama |
|---|---|---|
| Beranda | `/` | sapaan, banner wisuda, kolom cari + filter, chip kategori, kisi barang |
| Detail barang | `/barang/:id` | foto, harga, hemat, info barang, kartu penjual, stepper, bar Chat |
| Jual barang | `/jual` | unggah foto, 7 field wajib, harga disarankan, saklar donasi |
| Papan Dicari | `/dicari` | daftar permintaan, tombol pasang, sheet form & tawaran |
| Buku | `/buku` | filter jurusan & semester, daftar buku |
| Pesanan | `/pesanan` | tab Dibeli/Dijual, kartu transaksi, majukan status, rating |
| Profil | `/profil` | kartu forest, statistik, ulasan, Kebaikan, menu |
| Estafet Kebaikan | `/kebaikan` | angka donasi, mitra, daftar barang disalurkan |

---

## 10. Aksesibilitas

- Semua target sentuh **≥ 44 px**.
- Cincin fokus keyboard: **2 px forest**, offset 1 px cream.
- Teks isi minimal `text-muted` (5,32:1) — jangan pakai lime untuk teks apa pun.
- Ikon dekoratif diberi `aria-hidden`; avatar memakai nama orang sebagai label.
- Status tidak boleh dibedakan hanya lewat warna: "Selesai" memakai ikon centang.

---

## 11. Yang tidak ada di token

- **Animasi**: `slideUp` 200 ms ease-out untuk sheet, `fadeDown` 180 ms untuk toast.
- **Transisi warna**: 150 ms.
- **Pola dekoratif**: dua lingkaran putih transparan 20–30% di banner dan kartu Kebaikan.
- **Ilustrasi**: 17 foto produk di `public/produk/`, 5 avatar lanskap di `AvatarArt.jsx`,
  3 ilustrasi empty state.

Kalau butuh, aset-aset itu bisa diekspor terpisah — bilang saja.
