# Estafet — Prototype Web

> Barang tidak dibuang, tapi diestafetkan.

Aplikasi web jual-beli barang kos dan buku bekas antar mahasiswa satu kampus. Dibuat untuk tugas kuliah dan uji pengguna.

Backend memakai **Supabase** (database, Auth, Storage, Realtime). Frontend React + Vite dapat dijalankan lokal, dideploy ke WorkBuddy sebagai HTTP service, atau ke Vercel dengan domain sendiri.

## Cara menjalankan

```bash
npm install
cp .env.example .env.local   # isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY
npm run dev      # buka http://localhost:5173
npm run build:web   # build statis untuk Vercel
npm run build       # build + server.cjs (untuk deploy HTTP service di WorkBuddy)
npm run preview     # cek hasil build
```

Butuh Node 18+ dan npm. Tanpa `.env.local`, aplikasi jatuh ke mode memori dengan data
contoh; dengan `VITE_DATA_SOURCE=supabase`, data dibaca dari Supabase.

Untuk deploy ke Vercel (termasuk pemasangan domain `estafetspace.web.id`), lihat
`docs/deploy-vercel.md`.

## Tumpukan teknologi

- **React 18 + Vite 5** — kerangka dan bundler
- **Tailwind CSS v3** — sistem desain dan tata letak
- **react-router-dom v6** — navigasi antar halaman
- **lucide-react** — ikon (Lucide, 20 px, garis 2 px)
- **React Context** — state global (`items`, `requests`, `transactions`, `reviews`, `favorites`, `toast`, notifikasi) dengan adaptor repo `src/lib/repo/` (Supabase atau memori).
- **Supabase** — Postgres + RLS, Auth (email/password & Google), Storage (`avatars`, `ktm`, `item-photos`), Realtime (chat & notifikasi). Skema ada di `supabase/`.

## Struktur folder

```
public/
  produk/                  30 foto katalog asli dan aset prototipe lama
design/
  tokens.json              token warna, tipografi, radius, jarak, bayangan (Tokens Studio)
  HANDOFF.md               spesifikasi desain untuk membangun ulang di Figma
  PANDUAN-FIGMA.md         langkah impor token dan menyusun komponen di Figma
brand/
  estafet-mark.svg         logo vektor + PNG/JPG berbagai ukuran
screenshots/
  desktop/, mobile/, mobile-full/   26 PNG dari 8 layar (2 perspektif)
  00-*-contact-sheet.png  ringkasan visual
src/
  main.jsx, App.jsx, index.css
  data/katalogDemo.js       18 barang nonbuku dan 12 buku sesuai katalog SQL 004, 013 dan 014
  data/dummy.js             5 mahasiswa kampus Makassar (UNM, Unhas, UIN Alauddin, Unismuh), 4 permintaan, 3 transaksi, ulasan, mitra donasi
  utils/suggestPrice.js     aturan harga disarankan
  utils/format.js           format Rupiah, jarak, rating
  context/AppContext.jsx    state bersama dan aksi-aksi
  components/
    SideNav.jsx             rel samping desktop 260 px (hanya ≥ 1024 px)
    BottomNav.jsx           navigasi pil melayang 5 menu untuk ponsel (sembunyi di Detail & Jual)
    TopBar.jsx              logo, sapaan, tombol notifikasi, avatar
    Page.jsx                wrapper halaman: 480 px di ponsel, 960–1180 px di desktop
    Sheet.jsx               panel geser dari bawah (modal di tengah pada desktop)
    SmartImage.jsx          avatar pengguna (ilustrasi lanskap) dengan fallback inisial
    AvatarArt.jsx           5 ilustrasi lanskap SVG: gunung, pantai, hutan, bukit, senja
    ProductImage.jsx        foto produk, fallback ke ilustrasi SVG
    ProductIllustration.jsx 17 ilustrasi SVG sesuai jenis barang (cadangan foto)
    ItemCard.jsx            kartu barang 2 kolom
    EmptyState.jsx          tampilan kosong berilustrasi
    FilterSheet.jsx         filter jarak, urutan harga, kondisi
    PriceSuggestion.jsx     kotak "Harga disarankan"
    Stepper.jsx             tiga langkah serah-terima
    RatingForm.jsx          input bintang dan komentar
    StatusChip.jsx          chip status (tersedia/dipesan/terjual/didonasikan/transaksi)
    Toast.jsx               notifikasi di atas
    LogoHorizontal.jsx      logo horizontal baru (ikon buku + tulisan Estafet, varian hijau)
  pages/
    Home.jsx                beranda dengan pencarian, chip, filter, kisi kartu
    ItemDetail.jsx          detail barang + profil penjual + stepper + bar melayang
    Sell.jsx                form jual + harga disarankan + saklar donasi
    Wanted.jsx              papan dicari + pasang permintaan + tawarkan barang
    Books.jsx               filter jurusan & semester + kartu horizontal
    Orders.jsx              tab Dibeli & Dijual + majukan status + rating
    Profile.jsx             kartu profil, ulasan, Estafet Kebaikan, menu
    Kindness.jsx            ringkasan donasi, mitra, daftar barang yang disalurkan
```

## Layar dan rute

| Rute | Layar | Catatan |
|---|---|---|
| `/` | Beranda | Banner wisuda, pencarian, chip kategori, filter, kisi barang |
| `/barang/:id` | Detail barang | Foto, kondisi, deskripsi, penjual, stepper, Chat Penjual |
| `/jual` | Jual barang | Form + harga disarankan otomatis |
| `/dicari` | Papan Dicari | Pasang permintaan dan tawarkan barang |
| `/buku` | Buku | Filter jurusan & semester, kartu horizontal |
| `/pesanan` | Pesanan | Tab Dibeli & Dijual, majukan status, rating |
| `/profil` | Profil | Data diri, ulasan, Estafet Kebaikan, menu |
| `/kebaikan` | Estafet Kebaikan | Ringkasan donasi, mitra, barang yang disalurkan |

## Aturan harga disarankan

`harga_baru × faktor_pemakaian × faktor_kondisi`, lalu rentang dibulatkan ke Rp 5.000 terdekat.

| Lama pemakaian | Faktor |
|---|---|
| ≤ 6 bulan | 0,70 |
| 7–12 bulan | 0,55 |
| 13–24 bulan | 0,45 |
| > 24 bulan | 0,30 |

| Kondisi | Faktor |
|---|---|
| Seperti baru | 1,10 |
| Bagus | 1,00 |
| Cukup | 0,80 |

Contoh: kipas angin harga baru Rp 250.000, dipakai 12 bulan, kondisi Bagus → `250.000 × 0,55 × 1,00 = 137.500` → rentang **Rp 125.000 - Rp 150.000**.

Logika berada di `src/utils/suggestPrice.js`.

## Catatan desain

Acuan tampilan: **`DESIGN_v2.md`** (Lime dan Hijau Hutan), menggantikan `DESIGN.md` versi pertama.

- **Palet:** `lime #A4CF3A` untuk isian (tombol utama, chip aktif, tab aktif, saklar, banner), `forest #14301A` untuk semua teks dan ikon, `lime-tint #EAF4D3` untuk latar chip dan ilustrasi, `cream #F7F9EE` untuk latar halaman, latar luar layar lebar `#EEF2E2`.
- **Aturan kontras:** lime tidak pernah dipakai sebagai warna teks, dan tidak ada teks putih di atas lime. Di atas lime selalu `forest`.
- **Bentuk:** kartu 20 px, foto 16 px, banner dan foto besar 24 px, miniatur 12 px, tombol/input/chip bulat penuh. Tombol dan input tinggi 52 px. Kartu memakai garis, bukan bayangan — **kecuali** rel samping desktop (revisi 2026-11-28 mengikuti referensi `design/reference/`): menu aktif berupa pil putih dengan bayangan halus token `shadow-pill`, panel memakai `frame #EEF2E2`, dan badge Pesanan `rounded-badge` warna forest.
- **Layout:** responsif. Ponsel: lebar maksimal 480 px dengan navigasi pil melayang di bawah. Desktop (≥ 1024 px): rel samping 260 px berisi logo, menu, tombol Jual, dan kartu pengguna; kanvas 960–1180 px sesuai halaman. Kisi barang 2 kolom di ponsel, 3 kolom ≥ 768 px, 4 kolom ≥ 1280 px. Detail dan Jual memakai dua kolom di desktop (foto di kiri, isi di kanan).
- **Navigasi:** pil putih melayang 64 px (maksimal 440 px, 16 px dari bawah). Menu aktif berupa pil `lime-tint` dengan ikon dan label; menu tidak aktif hanya ikon. Navigasi disembunyikan di **Detail barang** dan **Jual barang** karena keduanya punya bar tombol melayang sendiri.
- **Gambar barang:** demo menggunakan 30 foto asli dari folder public/produk. Mode Supabase mengambil URL dari tabel item_photos. Kalau pengguna mengunggah foto sendiri di form Jual, foto itu yang dipakai. Kalau foto gagal dimuat, `ProductImage` otomatis kembali ke ilustrasi SVG di `src/components/ProductIllustration.jsx`.
- **Navigasi bawah:** lima slot sama lebar (Beranda, Dicari, Jual, Pesanan, Profil) supaya jarak antar ikon rata. Tombol Jual berupa lingkaran lime 48 px sebaris dengan ikon lain, dan menu aktif ditandai pil `lime-tint` di belakang ikonnya.
- Font Plus Jakarta Sans (Google Fonts), cadangan `system-ui`.

## Berkas pendukung

- `DESIGN_v2.md` — panduan tampilan yang dipakai sekarang.
- `PANDUAN-UJI.md` — skenario dan checklist untuk uji ke 5–10 mahasiswa.
- `overview.md` — ringkasan keputusan dan hasil audit.

## Verifikasi

`npm run build` harus sukses tanpa error. Untuk uji alur utama (pencarian, filter, jual, permintaan, pesanan, rating) dan hasil audit desain, lihat `overview.md`.
