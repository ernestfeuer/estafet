# Screenshot Prototype Estafet

Tangkapan layar dari build yang **persis sama dengan yang online** di
`https://f6d92efcf6954fa6a941a9c6fa4c4680.sg2.agentos-app.run`
(berkas `index-BRjxQXQL.js` / `index-DM-ZsFmP.css`).

## Isi

```
00-desktop-contact-sheet.png     ringkasan 8 layar desktop (1788 x 744)
00-mobile-contact-sheet.png      ringkasan 8 layar mobile  (908 x 1024)
desktop/                        8 PNG, viewport 1440 x 900, skala 2x (2880 x 1800)
mobile/                         8 PNG, viewport 390 x 844,  skala 2x (780 x 1688)
mobile-full/                    8 PNG, seluruh halaman pada lebar 390, skala 1x
```

Daftar layar (nama berkas sama di semua folder):

| Berkas | Layar | Rute |
|---|---|---|
| `01-beranda.png` | Beranda | `/` |
| `02-detail.png` | Detail barang | `/barang/i1` |
| `03-jual.png` | Jual barang | `/jual` |
| `04-dicari.png` | Papan Dicari | `/dicari` |
| `05-buku.png` | Buku | `/buku` |
| `06-pesanan.png` | Pesanan | `/pesanan` |
| `07-profil.png` | Profil | `/profil` |
| `08-kebaikan.png` | Estafet Kebaikan | `/kebaikan` |

Total **26 berkas PNG**, sekitar 6 MB.

## Catatan teknis

- **Desktop hanya viewport**, tidak full-page. Rel samping 260 px memakai `position: fixed`;
  pada tangkapan full-page ia hanya tergambar sekali di bagian atas, sehingga sisa halaman
  tampak tanpa rel. Tangkapan viewport lebih jujur untuk perspektif desktop.
- **Mobile full-page** menurunkan semua elemen melayang (navigasi bawah, bar aksi Detail/Jual)
  ke akhir alur dokumen. Tanpa itu, navigasi akan mengapung di tengah halaman panjang dan
  menutupi konten.
- Sebelum memotret full-page, halaman digulir dari atas ke bawah agar **foto produk yang
  dimuat malas ikut termuat**. Tanpa langkah ini hanya 10 dari 17 foto yang muncul di Beranda.
  Hasil akhir: 17/17 di Beranda, 5/5 di Buku.
- Tidak ada gradien atau efek blur di UI, jadi tangkapan layar identik dengan tampilan asli.

## Hasil pemeriksaan

```
24 tangkapan   : 0 gambar rusak · 0 geser horizontal · 0 error runtime
Semua rute     : HTTP 200 dan ter-render penuh
```

## Cara memperbarui

Screenshot diambil dari `npm run preview` (port 5173) memakai Chrome headless. Kalau ada
perubahan UI, minta saja untuk menghasilkan ulang paket ini — nama berkas dan ukurannya
akan tetap sama supaya mudah dibandingkan.
