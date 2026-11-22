# Logo Estafet

Semua berkas diturunkan dari SVG logo yang dipakai di aplikasi (`src/components/Logo.jsx`),
jadi bentuknya identik dengan yang tampil di antarmuka.

## Berkas

| Berkas | Format | Ukuran | Latar | Dipakai untuk |
|---|---|---|---|---|
| `estafet-mark.svg` | SVG | vektor 24×24 | transparan | sumber utama, bisa diperbesar tanpa pecah |
| `estafet-mark-1024.png` | PNG | 1024×1024 | transparan | aplikasi, materi presentasi, App Store |
| `estafet-mark-512.png` | PNG | 512×512 | transparan | ikon web, avatar kanal |
| `estafet-mark-256.png` | PNG | 256×256 | transparan | ikon kecil, favicon retina |
| `estafet-favicon-64.png` | PNG | 64×64 | transparan | favicon |
| `estafet-mark-1024.jpg` | JPG | 1024×1024 | putih | dokumen, WhatsApp, cetak cepat |
| `estafet-logo-horizontal.svg` | SVG | vektor 1200×320 | transparan | lockup horizontal (butuh font Plus Jakarta Sans) |
| `estafet-logo-horizontal.png` | PNG | 1050×320 | transparan | header situs, slide |
| `estafet-logo-horizontal.jpg` | JPG | 1050×320 | putih | dokumen, laporan |
| `estafet-logo-horizontal-dark.jpg` | JPG | 1050×320 | hijau hutan `#14301A` | latar gelap; kotak logo menyatu dengan latar (efek knockout) |

## Warna

| Nama | Hex |
|---|---|
| Hijau hutan (forest) | `#14301A` |
| Lime | `#A4CF3A` |
| Krem (cream) | `#F7F9EE` |

## Catatan

- JPG tidak mendukung transparansi, jadi semua versi JPG memakai latar penuh.
- Untuk latar berwarna selain putih, pakai PNG transparan lalu tempatkan di atas warna tersebut.
- `estafet-logo-horizontal.svg` memakai teks hidup. Kalau dibuka di perangkat tanpa font
  Plus Jakarta Sans, hurufnya jatuh ke system-ui. Untuk hasil pasti, gunakan versi PNG.
