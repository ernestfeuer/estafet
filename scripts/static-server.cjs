// Server produksi untuk hasil `vite build`.
//
// Hosting statis biasa tidak punya fallback SPA, sehingga tautan langsung
// seperti /masuk atau /profil akan 404. Server kecil ini menyajikan berkas
// dari folder dist dan mengembalikan index.html untuk rute aplikasi.
const http = require('http')
const fs = require('fs')
const path = require('path')

const ROOT = __dirname
const PORT = Number(process.env.PORT) || 3000
const INDEX = path.join(ROOT, 'index.html')

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
}

function berkasUntuk(pathname) {
  let dekode
  try {
    dekode = decodeURIComponent(pathname)
  } catch {
    return null
  }
  const bersih = path.posix.normalize(dekode)
  if (bersih.includes('..')) return null
  const relatif = bersih === '/' ? 'index.html' : bersih.replace(/^\/+/, '')
  const berkas = path.join(ROOT, relatif)
  if (berkas !== INDEX && !berkas.startsWith(ROOT + path.sep)) return null
  return berkas
}

function cacheUntuk(pathname, ekstensi) {
  if (pathname === '/' || pathname.endsWith('/') || ekstensi === '.html') {
    return 'no-cache'
  }
  if (pathname === '/sw.js' || pathname === '/manifest.webmanifest') {
    return 'no-cache'
  }
  return 'public, max-age=31536000, immutable'
}

function kirim(req, res, berkas, pathname, status = 200) {
  let info
  try {
    info = fs.statSync(berkas)
  } catch {
    return kirimIndex(req, res, 404)
  }
  if (!info.isFile()) return kirimIndex(req, res, 404)

  const ekstensi = path.extname(berkas).toLowerCase()
  const tipe = MIME[ekstensi] || 'application/octet-stream'
  const header = {
    'Content-Type': tipe,
    'Cache-Control': cacheUntuk(pathname, ekstensi),
    'X-Content-Type-Options': 'nosniff',
  }

  const rentang = req.headers.range
  if (rentang && info.size > 0) {
    const cocok = /^bytes=(\d*)-(\d*)$/.exec(rentang)
    if (cocok) {
      let awal = cocok[1] ? Number(cocok[1]) : 0
      let akhir = cocok[2] ? Number(cocok[2]) : info.size - 1
      if (Number.isNaN(awal) || Number.isNaN(akhir) || awal > akhir) {
        res.writeHead(416, { 'Content-Range': `bytes */${info.size}` })
        return res.end()
      }
      if (awal >= info.size) {
        res.writeHead(416, { 'Content-Range': `bytes */${info.size}` })
        return res.end()
      }
      akhir = Math.min(akhir, info.size - 1)
      header['Content-Range'] = `bytes ${awal}-${akhir}/${info.size}`
      header['Accept-Ranges'] = 'bytes'
      header['Content-Length'] = akhir - awal + 1
      res.writeHead(206, header)
      if (req.method === 'HEAD') return res.end()
      return fs.createReadStream(berkas, { start: awal, end: akhir }).pipe(res)
    }
  }

  header['Content-Length'] = info.size
  header['Accept-Ranges'] = 'bytes'
  res.writeHead(status, header)
  if (req.method === 'HEAD') return res.end()
  fs.createReadStream(berkas).pipe(res)
}

function kirimIndex(req, res, status = 200) {
  let info
  try {
    info = fs.statSync(INDEX)
  } catch {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    return res.end('index.html tidak ditemukan')
  }
  res.writeHead(status, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-cache',
    'Content-Length': info.size,
    'X-Content-Type-Options': 'nosniff',
  })
  if (req.method === 'HEAD') return res.end()
  fs.createReadStream(INDEX).pipe(res)
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' })
    return res.end()
  }

  let pathname
  try {
    pathname = new URL(req.url, 'http://localhost').pathname
  } catch {
    res.writeHead(400)
    return res.end('Permintaan tidak valid')
  }

  const berkas = berkasUntuk(pathname)
  if (!berkas) {
    res.writeHead(400)
    return res.end('Path tidak valid')
  }

  try {
    const info = fs.statSync(berkas)
    if (info.isFile()) return kirim(req, res, berkas, pathname)
  } catch {
    // Bukan berkas: lanjut ke fallback SPA di bawah.
  }

  // Aset yang hilang harus 404, bukan HTML, supaya kesalahan build terlihat.
  if (path.extname(pathname)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
    return res.end('Berkas tidak ditemukan')
  }

  return kirimIndex(req, res)
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Estafet berjalan di http://0.0.0.0:${PORT}`)
})
