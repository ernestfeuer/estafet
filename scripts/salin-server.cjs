// Salin server produksi ke folder dist supaya ikut terunggah saat deploy.
const fs = require('fs')
const path = require('path')

const sumber = path.join(__dirname, 'static-server.cjs')
const tujuan = path.join(__dirname, '..', 'dist', 'server.cjs')

if (!fs.existsSync(path.dirname(tujuan))) {
  console.error('Folder dist belum ada. Jalankan vite build lebih dulu.')
  process.exit(1)
}

fs.copyFileSync(sumber, tujuan)
console.log('server.cjs disalin ke dist/')
