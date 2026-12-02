// Optimasi foto contoh di public/produk.
//
// Nama berkas TIDAK diubah: path-nya tersimpan sebagai teks di tabel
// item_photos (/produk/nama.jpg), jadi mengganti ekstensi akan memutus
// gambar di aplikasi produksi. Yang diubah hanya isi berkasnya.
//
// Jalankan: node scripts/optimasi-produk.mjs
// Berkas asli tetap ada di riwayat git kalau perlu dibandingkan.

import fs from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const DIR = path.join(process.cwd(), 'public/produk')
const MAKS = 900 // px, sisi terpanjang

const kb = (n) => `${(n / 1024).toFixed(0)} KB`

async function main() {
  const berkas = (await fs.readdir(DIR)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  let sebelum = 0
  let sesudah = 0
  const laporan = []

  for (const nama of berkas) {
    const jalur = path.join(DIR, nama)
    const asli = await fs.stat(jalur)
    sebelum += asli.size

    const ext = path.extname(nama).toLowerCase()
    const buffer = await fs.readFile(jalur)
    const info = await sharp(buffer).metadata()
    const lebarBaru = Math.min(info.width ?? MAKS, MAKS)

    let keluaran
    if (ext === '.png') {
      // Foto berformat PNG sangat boros. Kuantisasi 256 warna pada foto
      // barang masih terlihat wajar di ukuran kartu, dan memangkas ~80%.
      keluaran = await sharp(buffer)
        .resize({ width: lebarBaru, withoutEnlargement: true })
        .png({ compressionLevel: 9, palette: true, quality: 88, effort: 10 })
        .toBuffer()
    } else if (ext === '.webp') {
      keluaran = await sharp(buffer)
        .resize({ width: lebarBaru, withoutEnlargement: true })
        .webp({ quality: 78, effort: 6 })
        .toBuffer()
    } else {
      keluaran = await sharp(buffer)
        .resize({ width: lebarBaru, withoutEnlargement: true })
        .jpeg({ quality: 78, mozjpeg: true, progressive: true })
        .toBuffer()
    }

    // Hanya tulis kalau benar-benar lebih kecil, supaya berkas yang sudah
    // optimal tidak ikut ter-encode ulang dan kehilangan mutu.
    if (keluaran.length < asli.size * 0.95) {
      await fs.writeFile(jalur, keluaran)
      sesudah += keluaran.length
      laporan.push(
        `${nama.padEnd(38)} ${kb(asli.size).padStart(7)} -> ${kb(keluaran.length).padStart(7)}`
      )
    } else {
      sesudah += asli.size
    }
  }

  laporan.sort()
  console.log(laporan.join('\n'))
  console.log(
    `\n${berkas.length} berkas: ${kb(sebelum)} -> ${kb(sesudah)} (hemat ${(
      100 - (sesudah / sebelum) * 100
    ).toFixed(0)}%)`
  )
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
