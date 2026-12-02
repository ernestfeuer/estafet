// Skrip sekali jalan untuk mengecilkan aset gambar dan video Estafet.
//
// Alasannya: poster banner aslinya 1080x1350 (1,2 MB per berkas) padahal di
// layar hanya tampil maksimal 128 px lebar. Mengirim berkas sebesar itu ke
// ponsel membuat muatan pertama berat tanpa manfaat visual sama sekali.
//
// Berkas asli TIDAK dihapus: dipindahkan ke design-assets/source/ supaya
// masih bisa dipakai ulang kalau nanti perlu ekspor ukuran lain.
//
// Jalankan: node scripts/optimasi-aset.mjs

import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import ffmpeg from '@ffmpeg-installer/ffmpeg'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const jalankan = promisify(execFile)
const AKAR = process.cwd()
const SUMBER = path.join(AKAR, 'design-assets/source')
const TUJUAN = path.join(AKAR, 'src/assets')

// lebar = lebar CSS terbesar x 3 (layar retina) + sedikit kelonggaran.
const GAMBAR = [
  // Poster samping: tampil 128 px di desktop, jadi 480 px sudah 3,75x.
  { masuk: 'Banner samping 1.png', keluar: 'banner-samping-1.webp', lebar: 480, mutu: 82 },
  { masuk: 'Banner samping 2.png', keluar: 'banner-samping-2.webp', lebar: 480, mutu: 82 },
  { masuk: 'Banner samping 3.png', keluar: 'banner-samping-3.webp', lebar: 480, mutu: 82 },
  { masuk: 'Banner samping 4.jpeg', keluar: 'banner-samping-4.webp', lebar: 480, mutu: 82 },
  // Banner tengah: tampil 369 px, 1100 px memberi ruang untuk layar lebar.
  { masuk: 'Banner Tengah.jpg', keluar: 'banner-tengah.webp', lebar: 1100, mutu: 86 },
  // Logo horizontal: tinggi 36 px di UI, 600 px lebih dari cukup.
  { masuk: 'estafet-logo-horizontal.png', keluar: 'estafet-logo-horizontal.webp', lebar: 600, mutu: 90 },
  // QRIS tampil 176 px (kotak), 520 px menjaga modul QR tetap tajam.
  { masuk: 'QR Payment.jpg', keluar: 'qr-payment.webp', lebar: 520, mutu: 88 },
]

const VIDEO_MASUK = 'Estafet Logo Animation.mp4'
const VIDEO_KELUAR = 'estafet-logo-animation.mp4'

const kb = (n) => `${(n / 1024).toFixed(0)} KB`

async function main() {
  await fs.mkdir(SUMBER, { recursive: true })

  // 1. Pindahkan berkas asli kalau masih ada di src/assets.
  const namaAsli = [...GAMBAR.map((g) => g.masuk), VIDEO_MASUK]
  for (const nama of namaAsli) {
    const dari = path.join(TUJUAN, nama)
    const ke = path.join(SUMBER, nama)
    try {
      await fs.access(dari)
      await fs.rename(dari, ke)
      console.log(`pindah  ${nama} -> design-assets/source/`)
    } catch {
      // Sudah dipindahkan sebelumnya: tidak masalah.
    }
  }

  // 2. Gambar -> WebP dengan lebar yang sesuai ukuran tampil.
  let totalAsli = 0
  let totalBaru = 0

  for (const item of GAMBAR) {
    const dari = path.join(SUMBER, item.masuk)
    const ke = path.join(TUJUAN, item.keluar)
    const infoAsli = await fs.stat(dari)
    totalAsli += infoAsli.size

    await sharp(dari)
      .resize({ width: item.lebar, withoutEnlargement: true })
      .webp({ quality: item.mutu, effort: 6 })
      .toFile(ke)

    const infoBaru = await fs.stat(ke)
    totalBaru += infoBaru.size
    const dimensi = await sharp(ke).metadata()
    console.log(
      `gambar  ${item.keluar.padEnd(30)} ${kb(infoAsli.size).padStart(8)} -> ${kb(
        infoBaru.size
      ).padStart(7)}  (${dimensi.width}x${dimensi.height})`
    )
  }

  // 3. Video pembuka: audio dibuang (pemutar memakai muted), resolusi dan
  //    durasi tetap, faststart supaya bisa diputar sebelum unduhan selesai.
  const videoDari = path.join(SUMBER, VIDEO_MASUK)
  const videoKe = path.join(TUJUAN, VIDEO_KELUAR)
  const infoVideoAsli = await fs.stat(videoDari)

  await jalankan(ffmpeg.path, [
    '-y',
    '-i', videoDari,
    '-an', // buang trek audio
    '-c:v', 'libx264',
    '-crf', '30',
    '-preset', 'slow',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    videoKe,
  ])

  const infoVideoBaru = await fs.stat(videoKe)
  console.log(
    `video   ${VIDEO_KELUAR.padEnd(30)} ${kb(infoVideoAsli.size).padStart(8)} -> ${kb(
      infoVideoBaru.size
    ).padStart(7)}`
  )

  totalAsli += infoVideoAsli.size
  totalBaru += infoVideoBaru.size

  console.log(
    `\ntotal   ${kb(totalAsli)} -> ${kb(totalBaru)}  (hemat ${(
      100 - (totalBaru / totalAsli) * 100
    ).toFixed(0)}%)`
  )
}

main().catch((galat) => {
  console.error(galat)
  process.exit(1)
})
