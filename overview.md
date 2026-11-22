# Estafet — Ringkasan Prototype

Prototype web jual beli barang kos dan buku bekas antar mahasiswa (React + Vite + Tailwind v3). Data dummy, tanpa backend/login/pembayaran.

## Yang dibuat

**Teknologi:** React 18, Vite 5, Tailwind CSS v3, react-router-dom, lucide-react. State global pakai React Context (`src/context/AppContext.jsx`) — barang, permintaan, transaksi, ulasan, favorit langsung berubah selama halaman terbuka.

**Struktur folder**

```
src/
  main.jsx, App.jsx, index.css
  data/dummy.js            (5 users, 12 items, 5 books, 4 requests, 3 transactions, reviews, mitra donasi)
  utils/suggestPrice.js    (aturan harga disarankan)
  utils/format.js          (format Rupiah, jarak, rating)
  context/AppContext.jsx
  components/  BottomNav, TopBar, Page, Sheet, SmartImage, ItemCard,
               FilterSheet, PriceSuggestion, Stepper, RatingForm, StatusChip, Toast,
               Logo, ProductIllustration, ProductImage
  pages/       Home, ItemDetail, Sell, Wanted, Books, Orders, Profile, Kindness
```

**Rute:** `/` Beranda · `/barang/:id` Detail · `/jual` Jual · `/dicari` Papan Dicari · `/buku` Buku · `/pesanan` Pesanan · `/profil` Profil · `/kebaikan` Estafet Kebaikan

## Keputusan penting

- **Palet & gaya** mengikuti `DESIGN_v2.md` (Lime & Hijau Hutan): lime `#A4CF3A` untuk isian, forest `#14301A` untuk semua teks/ikon, lime-tint `#EAF4D3` untuk latar chip dan ilustrasi, cream `#F7F9EE` untuk latar halaman. Lime tidak pernah dipakai sebagai warna teks.
- **Bentuk:** kartu radius 20 px, foto 16 px, banner/foto besar 24 px, miniatur 12 px, tombol/input/chip bulat penuh (pil). Kartu memakai garis `border`, bukan bayangan; hanya elemen melayang yang memakai bayangan lembut.
- **Layout:** responsif dua mode. Di ponsel setiap halaman maksimal 480 px dengan navigasi pil melayang (maksimal 440 px, 16 px dari bawah). Di layar ≥ 1024 px muncul rel samping 260 px dan kanvas lebar: Beranda/Buku/Detail 1180 px, Jual 1080 px, Pesanan/Profil/Dicari/Kebaikan 960 px. Kisi barang 2 kolom di ponsel, 3 kolom ≥ 768 px, 4 kolom ≥ 1280 px. Navigasi bawah **disembunyikan di Detail barang dan Jual barang** karena keduanya punya bar tombol sendiri.
- **Data pengguna:** lima mahasiswa kampus di Makassar — Universitas Negeri Makassar, Universitas Hasanuddin, Universitas Islam Negeri Alauddin Makassar, dan Universitas Muhammadiyah Makassar. Pengguna aktif: **Agus Pratama, Bisnis Digital, Angkatan 2025, Universitas Negeri Makassar**. Setiap pengguna punya kolom `kampus`, ditampilkan di profil dan di kartu penjual pada halaman detail.
- **Harga disarankan:** `harga_baru × faktor_pemakaian × faktor_kondisi`, rentang ±10% dibulatkan ke Rp 5.000 terdekat. Terverifikasi: 250.000 × 0,55 × 1,00 = 137.500 → **Rp 125.000 - Rp 150.000**.
- **Buku** disimpan di `books[]` lalu digabung ke `items` saat inisialisasi, sehingga chip kategori Buku dan halaman `/buku` membaca sumber data yang sama.
- **Foto** memakai ilustrasi SVG sesuai judul barang (`src/components/ProductIllustration.jsx`, 17 gambar: kipas, rice cooker, lampu belajar, meja, kasur lipat, rak buku, kalkulator, kulkas mini, panci set, kompor listrik, kursi lipat, dispenser, dan 5 sampul buku dengan ikon tematik), diwarnai lime-tint/forest/lime. Jika pengguna mengunggah foto sendiri (form jual), foto itu yang dipakai.
- **Avatar pengguna** memakai ilustrasi lanskap SVG lokal (`src/components/AvatarArt.jsx`), bukan foto manusia: gunung, pantai, hutan, bukit, dan senja. Tiap ilustrasi punya warna dasar berbeda supaya tetap bisa dibedakan di ukuran 28–32 px. Tidak ada permintaan gambar ke layanan luar, jadi avatar tidak pernah gagal dimuat.
- **Tombol Chat Penjual** hanya menampilkan notifikasi, mengubah status barang jadi "dipesan", dan membuat transaksi baru berstatus Kesepakatan.
- **Bar tombol** di Detail barang dan Jual barang melayang di `bottom: 16px` pada ponsel (navigasi bawah disembunyikan di kedua halaman itu, `Page withBar` menambah `pb-[124px]`), dan menjadi bagian alur biasa di kolom kanan pada desktop.

## Verifikasi alur (uji smoke)

Semua tombol utama diuji otomatis dengan headless Chrome.

**Putaran 1 (25/25):** memuat beranda, banner wisuda, pencarian "kipas", panel filter, filter < 500 m, halaman detail, stepper serah-terima, kartu penjual, Chat Penjual (notifikasi + status Dipesan), harga disarankan `Rp 125.000 - 150.000`, tombol "Pakai harga ini" → 137.500, submit jual + item baru muncul, validasi kolom wajib, pasang permintaan, "Saya punya barangnya", tab Pesanan Dijual, majukan status, rating 5 bintang, halaman Buku/Profil/Estafet Kebaikan, navigasi bawah, kolom tambahan Buku, filter jurusan.

**Putaran 2 (13/13):** pratinjau foto setelah unggah, sort harga terendah + filter kondisi, empty state pencarian + tombol ke Papan Dicari, sheet pemilihan barang + toast "Tawaranmu terkirim", filter Semester 1, tab Pesanan Dibeli, saklar Estafet Kebaikan + toast, halaman Kebaikan (jumlah donasi + mitra), toggle favorit pada kartu.

**Total 38/38 skenario lulus, 0 error runtime.**

Bug yang ditemukan dan diperbaiki saat uji smoke: bilah aksi yang awalnya `bottom-0` tertimpa navigasi bawah (z-index dan posisi sama), sehingga Chat Penjual dan Pasang Iklan tidak bisa diklik.

## Audit DESIGN v2

Diperiksa otomatis pada 8 halaman, langsung terhadap **link yang sudah online**:

| Yang diperiksa | Hasil |
|---|---|
| Semua rute (8 halaman) | HTTP 200 dan ter-render |
| Teks putih di atas latar lime (dilarang, kontras 1,8:1) | **0 temuan** di semua halaman |
| Tombol utama | latar `rgb(164,207,58)` lime, teks `rgb(20,48,26)` forest, tinggi 52 px, radius pil |
| Navigasi bawah muncul di Beranda, Dicari, Pesanan, Profil, Buku, Kebaikan | sesuai |
| Navigasi bawah disembunyikan di Detail barang dan Jual barang | sesuai |
| Lebar konten di laptop 1280 px | 1020 px (setelah revisi desktop: kanvas + rel 260 px) |
| Latar halaman / rel samping | `#F7F9EE` / `#FFFFFF` |
| Sisa warna lama (tosca `#0F766E`, oranye `#E8A23A`, `#E6F4F2`, `#F5F9F8`) di CSS terdeploy | **0** |
| Error runtime | tidak ada |

### Perbaikan setelah audit

| Temuan | Tindakan |
|---|---|
| Tombol hati di kartu barang hanya 32 x 32 px | Area sentuh diperbesar jadi 44 px, lingkaran putihnya tetap 32 px |
| Tab Dibeli/Dijual di Pesanan 40 px | Dinaikkan jadi 44 px |
| Tautan logo di bilah atas hanya 18 px tinggi | Diberi padding jadi 44 px |
| Avatar bisa tampil ikon gambar rusak kalau layanan foto gagal | Fallback diganti jadi inisial nama di lingkaran `lime-tint` |

Sisa elemen di bawah 44 px setelah perbaikan, semuanya karena dimensi yang ditetapkan §6 DESIGN v2 (bentrok dengan §10):

- **Chip kategori, kondisi, dan lokasi** — §6 menetapkan tinggi 40 px.
- **Saklar** — §6 menetapkan "ukuran tetap 56 x 32 px".
- **Tautan teks di dalam kalimat** ("Lihat detail", judul barang di kartu Pesanan) — kasus tautan inline.

### Penyelesaian konflik §6 vs §10

Alih-alih mengubah ukuran visual yang sudah ditetapkan §6, area sentuh chip dan saklar **diperluas lewat pseudo-elemen** (`.tap-44` dan `.chip::after` di `src/index.css`): elemen tetap 40 px / 56 x 32 px secara tampilan, tapi area yang bisa disentuh menjadi minimal 44 px.

Dua hal yang perlu diperhatikan saat memakai cara ini:

1. Baris chip yang bisa digulir horizontal (`overflow-x-auto`) ikut memotong area yang diperluas, karena `overflow-x: auto` membuat `overflow-y` juga menjadi `auto`. Diperbaiki dengan memberi `py-1` pada baris gulir di Beranda dan Buku.
2. Tautan yang memakai `.line-clamp-2` tidak bisa memakai cara ini, karena `line-clamp` memasang `overflow: hidden` pada elemen itu sendiri. Tautan judul barang di kartu Pesanan karena itu dibiarkan sebagai tautan teks inline.

Hasil uji ulang dengan `elementFromPoint` pada jarak 21 px dari titik tengah tiap elemen: **35 lolos, 0 gagal**.

### Perbaikan tumpang-tindih tombol Jual di navigasi

Tombol **Jual** (lingkaran lime 56 px) awalnya diposisikan `absolute` di tengah pil tanpa menyediakan ruang, sehingga pada layar 390 px tombol itu menimpa ikon menu **Dicari** — ikonnya tertutup hampir seluruhnya. Ini juga membuat klik ke menu Dicari berpindah ke halaman Jual.

Perbaikannya: empat menu dibagi menjadi dua kelompok `flex-1` yang sama lebar dengan satu slot kosong `w-14` di tengah untuk tombol Jual. Karena kedua kelompok sama lebar, slot tengah selalu tepat di titik tengah pil, jadi tombol Jual tidak mungkin menimpa menu lain. Jarak antar-menu dirapatkan (`px-2.5`, `gap-1`) agar "Beranda" + "Dicari" tetap muat di separuh pil pada layar 390 px.

Diuji pada Beranda, Dicari, Pesanan, dan Profil: **tumpang-tindih 0 px² di keempat halaman**.

### Uji regresi fungsi setelah redesign

Karena redesign menyentuh hampir semua halaman, fungsi diuji ulang seluruhnya dengan headless Chrome — **33/33 lolos, 0 error runtime**: pencarian, panel filter dari ikon di kolom cari, filter jarak, Chat Penjual, validasi form jual, harga disarankan, submit iklan, kolom tambahan Buku, pasang permintaan, tawarkan barang, tab Pesanan, majukan status, rating, saklar donasi, favorit, dan navigasi bawah.

Uji ini menemukan satu pelanggaran yang sempat terjadi saat redesign: judul kartu Papan Dicari sempat diubah dari `"Dicari: [barang]"` (format yang ditetapkan PRD) menjadi label "DICARI" terpisah, padahal DESIGN v2 §9 melarang teks tampilan berubah. Sudah dikembalikan. Teks lain yang ikut berubah saat redesign juga sudah dikembalikan ke kalimat aslinya.

### Pemeriksaan kepatuhan terakhir

| Yang diperiksa | Aturan | Hasil |
|---|---|---|
| Efek blur | §11 melarang | 0 di 8 halaman (satu sisa `backdrop-blur` pada label kategori di kartu barang sudah dihapus) |
| Gradien | §11 melarang | 0 di 8 halaman |
| Bayangan tebal | §11 melarang | 0 (kartu memakai garis, hanya elemen melayang yang berbayang) |
| Teks alternatif gambar | §10 | 24 ilustrasi barang sudah punya `role="img"` + `aria-label` berisi nama barang |
| Ukuran huruf tiap token | §3 | 224 elemen diperiksa, **0 ukuran salah** |
| Berat huruf | §3 | 69 elemen memakai berat lebih tebal dari token dasarnya (label chip, tombol, menu) — penekanan yang disengaja, ukurannya tetap benar |
| Cincin fokus keyboard | §10 | 27 elemen difokus dengan Tab di 3 halaman, **semuanya** punya cincin `forest` 2 px |
| Lebar konten di 8 ukuran layar | §5 | 360–480 px mengikuti lebar layar; 600 px ke atas terkunci 480 px dengan latar luar `#EEF2E2` |

Catatan: setelah redesign, `text-caption` (12 px/500) dan `text-body` (14 px/400) sering ditumpuk dengan `font-semibold` untuk label chip, tombol, dan menu. Ini bukan pelanggaran — §3 menetapkan gaya dasar tiap token, dan penekanan lewat utility adalah praktik biasa.

## Perbaikan navigasi dan foto produk

### Navigasi bawah

Sebelumnya menu aktif menampilkan label di sampingnya, sehingga item itu melebar jadi ~90 px sementara slotnya hanya ~68 px — ikon saling mendesak ke arah tombol **+**, dan pada layar 390 px ikon Dicari tertutup tombol.

Sekarang: lima slot `flex-1` sama lebar, tiap menu tampil sebagai ikon saja, dan tombol Jual berupa lingkaran lime 48 px yang duduk sebaris dengan ikon lain (tidak lagi menonjol ke atas).

Hasil ukur di Beranda, Dicari, Pesanan, dan Profil:

```
pusat ikon : 57, 126, 195, 264, 333
jarak antar: 69, 69, 69, 69  (selisih maks-min = 0 px)
tombol +   : tepat di tengah pil (selisih 0 px)
```

Catatan: menghapus label di samping ikon menyimpang dari DESIGN_v2 §6. Ini atas permintaan langsung pengguna untuk meratakan jarak; label tidak muat karena pada layar 390 px lima slot hanya kebagian 68 px sementara label terpanjang butuh ~90 px.

### Foto produk

17 ilustrasi diganti **foto produk asli** di `public/produk/` (800 × 800 JPEG, total 741 KB), satu foto per barang dan sesuai namanya. Foto dibuat khusus untuk prototype ini, jadi tidak ada masalah lisensi.

Foto dicoba dulu lewat jalur berlisensi bebas (API Openverse, 2 putaran ±27 query, kandidat diperiksa visual). Hasilnya tidak memadai: hanya ~10 dari 17 produk dapat foto layak, dan beberapa jelas salah — kipas kuningan antik untuk kipas angin meja, foto kabel untuk kulkas mini, foto makanan untuk kompor listrik. Bukti ada di `.workbuddy-ai/artifacts/kandidat-foto-gratis-1..3.png`.

`ProductImage` memilih: foto unggahan pengguna → foto produk → ilustrasi SVG (kalau foto gagal dimuat).

### Uji regresi setelah perubahan

Karena navigasi dirombak dan seluruh gambar produk diganti, semua alur diuji ulang — **31/31 lolos, 0 error runtime, 0 aset gagal dimuat**:

- **8 halaman** render tanpa gambar rusak
- **Navigasi** di 4 halaman: 5 menu, selisih jarak 0 px, tombol + tepat di tengah (selisih 0 px), tidak ada target di bawah 44 px
- **Alur:** pencarian, panel filter, Chat Penjual, validasi form jual, harga disarankan 137500, submit iklan, format judul "Dicari: ...", sheet tawaran, rating, saklar donasi, favorit, dan navigasi antar halaman
- **Cadangan gambar:** saat foto produk sengaja digagalkan, ilustrasi SVG muncul dengan `aria-label` nama barang

### Cabang kode yang belum diuji, dan satu bug yang ketemu

Aku telusuri jalur yang belum pernah diuji sama sekali. Tiga di antaranya ternyata baik-baik saja, satu menyimpan bug:

| Yang diuji | Hasil |
|---|---|
| Avatar gagal dimuat → inisial nama | Benar: "AP" untuk Agus Pratama, dengan `aria-label` lengkap |
| Ilustrasi `EmptyState` (Buku kosong, halaman Kebaikan) | Muncul dengan benar |
| Cincin fokus keyboard di 3 halaman | 27 dari 27 elemen punya cincin `forest` 2 px |
| Lebar konten di 8 ukuran layar | Tidak pernah melebihi 480 px |

**Bug yang ditemukan:** pada layar pendek (HP lanskap 740 × 400, atau jendela 390 × 500), panel Sheet tingginya melebihi layar dan bagian atasnya terpotong ke luar viewport. Akibatnya **judul dan tombol tutup tidak terlihat dan tidak bisa dijangkau** — hanya bisa ditutup dengan menekan latar gelap.

**Perbaikan:** panel Sheet diberi `max-h-[85vh]` dengan judul sebagai kepala tetap dan isi yang bisa digulir. Sekarang di 5 ukuran layar (740×400, 390×500, 390×667, 390×900, 1280×800) judul dan tombol tutup selalu terlihat, dan isi bisa digulir sampai tombol utama terjangkau.

Setelah perbaikan, uji regresi dijalankan ulang dengan fokus pada alur yang memakai Sheet — **21/21 lolos, 0 error runtime**.

### Aturan harga disarankan diuji menyeluruh

Ini fitur andalan aplikasi, tapi sebelumnya hanya **satu** kombinasi yang pernah diuji (250.000 / 12 bulan / Bagus). Sekarang seluruh aturan diuji langsung ke fungsi aslinya di `src/utils/suggestPrice.js` — **26/26 lolos**:

| Yang diuji | Cakupan |
|---|---|
| Faktor pemakaian | Batas tiap rentang: 1, **6**, **7**, **12**, **13**, **24**, **25**, 60 bulan |
| Faktor kondisi | Seperti baru 1,10 · Bagus 1,00 · Cukup 0,80 · kondisi tak dikenal → 0 |
| Contoh PRD | 250.000 / 12 bulan / Bagus → 125.000-150.000, tengah 137.500 |
| Pembulatan Rp 5.000 | 8 kasus, semuanya kelipatan 5.000 |
| Sapuan penuh | 12 kombinasi (4 rentang × 3 kondisi) dicocokkan ke rumus |
| Masukan tidak lengkap | Harga kosong → null, harga 0 → null, kondisi kosong → null, bulan kosong → dianggap 0,70 |

Nilai batas diperiksa dari dua sisi (6 vs 7 bulan, 12 vs 13, 24 vs 25) karena kesalahan di situ akan membuat harga salah untuk barang yang persis di ambang rentang.

## Revisi layout desktop

Ponsel tetap memakai tampilan 480 px seperti sebelumnya. Yang berubah hanya layar ≥ 1024 px (`lg`), karena bingkai 480 px di tengah monitor terbaca seperti tangkapan layar ponsel.

| Bagian | Ponsel (< 1024 px) | Desktop (≥ 1024 px) |
|---|---|---|
| Navigasi | pil melayang di bawah | rel samping tetap 260 px: logo, sapaan, 4 menu, tombol Jual Barang, kartu pengguna |
| Lebar halaman | 480 px | Beranda/Buku/Detail 1180 px · Jual 1080 px · Pesanan/Profil/Dicari/Kebaikan 960 px |
| Kisi barang | 2 kolom | 3 kolom (≥ 768 px), 4 kolom (≥ 1280 px) |
| Detail barang | satu kolom + bar melayang | foto menempel di kiri, info di kanan, tombol Chat jadi bagian alur |
| Jual barang | satu kolom | foto menempel di kiri, isian di kanan |
| Pesanan & Dicari | satu kolom | dua kolom |
| Profil | satu kolom | profil + menu di kiri, ulasan + Kebaikan di kanan |
| Sheet | panel geser dari bawah | modal di tengah, maksimal 520 px, radius penuh |

Urutan isi di ponsel tidak berubah: pembungkus dua kolom memakai `display: contents` pada layar sempit, jadi elemen tetap mengalir satu kolom dengan urutan semula (profil → ulasan → riwayat → kebaikan → menu).

**Verifikasi headless Chrome (1440×900, 1280×800, 390×844):**

- 8 rute: `main` 1180/1080/960 px sesuai halaman, rel 260 px, tanpa geser horizontal, 0 gambar rusak
- Navigasi bawah **sembunyi** di desktop dan **tampil** di ponsel; rel samping sebaliknya
- 5 menu bawah tetap sejajar: pusat 57, 126, 195, 264, 333 — jarak 69 px semua
- Sheet desktop: 520 × 455 px, tepat di tengah (atas 223 px, bawah 222 px), radius 24 px
- Alur **24/24 lolos**: 5 tujuan rel samping, pencarian, filter harga, favorit, Chat Penjual, validasi + submit iklan, permintaan baru, tab Pesanan
- 0 error runtime

## Berkas pendukung

- `DESIGN_v2.md` — panduan tampilan yang dipakai sekarang (menggantikan `DESIGN.md`).
- `PANDUAN-UJI.md` — skenario dan checklist untuk uji ke 5–10 mahasiswa, sesuai PRD §12.
- `README.md` — panduan menjalankan, struktur, dan catatan desain v2.

## Link publik

https://f6d92efcf6954fa6a941a9c6fa4c4680.sg2.agentos-app.run

## Cara menjalankan

```bash
npm install
npm run dev     # buka http://localhost:5173
npm run build   # pastikan tidak ada error
```

Build sudah diverifikasi: `vite build` sukses (1602 modul, 0 error).
