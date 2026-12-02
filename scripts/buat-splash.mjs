// Membuat gambar pembuka (splash) untuk PWA yang dipasang di iOS.
//
// iOS tidak memakai `background_color` dari manifest saat aplikasi dibuka;
// tanpa `apple-touch-startup-image` layar akan putih sekejap. Gambar ini
// disimpan di public/splash/ dan dirujuk dari index.html lewat media query
// ukuran layar.
//
// Jalankan: node scripts/buat-splash.mjs

import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const LOGO = path.join(process.cwd(), 'design-assets/source/estafet-logo-horizontal.png')
const TUJUAN = path.join(process.cwd(), 'public/splash')
const LATAR = '#EAF1CF'

// Pasangan ukuran piksel dan ukuran CSS yang dipakai di media query.
const UKURAN = [
  { w: 1170, h: 2532, cssW: 390, cssH: 844, dpr: 3 },
  { w: 1284, h: 2778, cssW: 428, cssH: 926, dpr: 3 },
  { w: 1125, h: 2436, cssW: 375, cssH: 812, dpr: 3 },
  { w: 828, h: 1792, cssW: 414, cssH: 896, dpr: 2 },
  { w: 750, h: 1334, cssW: 375, cssH: 667, dpr: 2 },
]

async function main() {
  await fs.mkdir(TUJUAN, { recursive: true })

  for (const { w, h } of UKURAN) {
    const nama = `splash-${w}x${h}.png`
    const logo = await sharp(LOGO)
      .resize({ width: Math.round(w * 0.52) })
      .toBuffer()

    await sharp({
      create: { width: w, height: h, channels: 4, background: LATAR },
    })
      .composite([{ input: logo, gravity: 'center' }])
      .png({ compressionLevel: 9, palette: true, quality: 90 })
      .toFile(path.join(TUJUAN, nama))

    const { size } = await fs.stat(path.join(TUJUAN, nama))
    console.log(`${nama.padEnd(24)} ${(size / 1024).toFixed(0)} KB`)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
