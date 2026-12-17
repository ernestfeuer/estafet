// Service worker Estafet.
// Ditulis tangan, tanpa plugin, supaya mudah dibaca dan tidak menambah
// dependensi. Strategi:
// - Navigasi halaman: jaringan dulu, kalau offline pakai index.html tersimpan.
// - Berkas statis sesama asal: pakai cache dulu, lalu perbarui di latar.
// - Permintaan lintas asal (Supabase): dibiarkan lewat jaringan.

const CACHE = 'estafet-v22'

const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(precacheLaluAktif())
})

// Saat install, index.html dibaca dulu untuk menemukan nama berkas aset
// yang ber-hash (misalnya /assets/index-abc123.js). Tanpa langkah ini,
// muatan pertama terjadi sebelum service worker aktif sehingga aset tidak
// pernah masuk cache dan halaman jadi kosong saat offline.
async function precacheLaluAktif() {
  const cache = await caches.open(CACHE)
  await cache.addAll(SHELL)

  try {
    const res = await fetch('/index.html', { cache: 'reload' })
    const html = await res.text()
    const aset = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(
      (cocok) => cocok[1]
    )

    if (aset.length > 0) await cache.addAll(aset)

    // Buang aset versi lama supaya cache tidak menumpuk.
    const terbaru = new Set(aset)
    const tersimpan = await cache.keys()
    for (const request of tersimpan) {
      const jalur = new URL(request.url).pathname
      if (jalur.startsWith('/assets/') && !terbaru.has(jalur)) {
        await cache.delete(request)
      }
    }
  } catch {
    // Kalau gagal, aplikasi tetap bisa jalan asal jaringan tersedia.
  }

  await self.skipWaiting()
}

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/auth/callback' || url.searchParams.has('code')) return

  // Halaman: jaringan dulu supaya isi selalu segar, cache hanya saat offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && response.headers.get('content-type')?.includes('text/html') &&
              !url.search && !response.redirected) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put('/index.html', copy)).catch(() => {})
          }
          return response
        })
        .catch(() => caches.match('/index.html'))
    )
    return
  }

  // Aset: cache dulu, perbarui di latar.
  // ignoreVary dipakai karena server pengembangan dan hosting sering
  // menambahkan Vary: Accept-Encoding, yang membuat pencocokan cache gagal
  // padahal berkasnya jelas tersimpan.
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then((cached) => {
      if (cached) {
        fetch(request)
          .then((response) => {
            if (response.ok) {
              const copy = response.clone()
              caches.open(CACHE).then((cache) => cache.put(request, copy))
            }
          })
          .catch(() => {})
        return cached
      }

      return fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE).then((cache) => cache.put(request, copy))
          }
          return response
        })
        .catch(
          () =>
            new Response('Aset tidak tersedia saat offline.', {
              status: 504,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            })
        )
    })
  )
})
