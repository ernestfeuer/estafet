// Jalankan SDK Supabase asli dengan transport tiruan. Tidak memakai sesi atau proyek pengguna.
import assert from 'node:assert/strict'
import { createServer } from 'vite'

process.env.VITE_DATA_SOURCE = 'supabase'
process.env.VITE_SUPABASE_URL = 'https://estafet-test.invalid'
process.env.VITE_SUPABASE_ANON_KEY = 'test'
const server = await createServer({
  configFile: false,
  envDir: false,
  cacheDir: '.smoke/vite-repo',
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
})
const original = globalThis.fetch
const calls = []
let reject = ''
let stored = null
globalThis.fetch = async (input, init = {}) => {
  const { origin, pathname } = new URL(input.url || input)
  assert.equal(origin, process.env.VITE_SUPABASE_URL)
  const route = pathname.replace('/rest/v1/', '')
  const method = init.method || 'GET'
  const data = typeof init.body === 'string' ? JSON.parse(init.body) : null
  calls.push({ route, method, data })
  if (route === reject) return Response.json({ message: 'Ditolak dalam uji' }, { status: 403 })
  if (route === 'items' && method === 'POST') stored = { ...data, id: 'i-test' }
  if (route === 'items') return Response.json(stored || { id: 'i-test' })
  if (route === 'rpc/publish_item') return Response.json({ ...stored, status: 'tersedia' })
  if (route === 'messages' || route === 'reviews') {
    return Response.json({ ...data, id: 'new', dibuat_pada: '2025-01-01T00:00:00Z' })
  }
  if (route.startsWith('/storage/')) return Response.json({ Key: pathname })
  return new Response(null, { status: 204 })
}
try {
  const { repo } = await server.ssrLoadModule('/src/lib/repo/index.js')
  assert.equal(repo.nama, 'supabase')
  const id = { userId: 'u-test', itemId: 'i-test' }
  const review = { transactionId: 't', fromUserId: 'u-test', toUserId: 'u2', skor: 5, komentar: 'OK' }
  for (const [route, method, execute] of [
    ['favorites', 'POST', () => repo.favorit({ ...id, aktif: true })],
    ['favorites', 'DELETE', () => repo.favorit({ ...id, aktif: false })],
    ['items', 'DELETE', () => repo.hapusBarang(id)],
    ['items', 'PATCH', () => repo.ubahBarang({ ...id, patch: { nama: 'Baru' } })],
    ['rpc/mark_thread_read', 'POST', () => repo.tandaiDibaca({ threadId: 'th1' })],
    ['messages', 'POST', () => repo.kirimPesan({ ...id, threadId: 'th1', teks: 'Halo' })],
    ['reviews', 'POST', () => repo.ulasan({ review })],
  ]) {
    for (const fail of [false, true]) {
      reject = fail ? route : ''
      calls.length = 0
      const result = await execute()
      assert.equal(result.ok, !fail, route + ' ' + JSON.stringify(result))
      assert.deepEqual(calls.map(c => [c.route, c.method]), [[route, method]])
      if (!fail && route === 'reviews') assert.notEqual(result.data.waktu, 'Baru saja')
    }
  }

  const photo = new Blob(['test'], { type: 'image/jpeg' })
  const publish = () => repo.publish({
    userId: id.userId,
    item: { nama: 'Barang uji', kategori: 'Dapur', jarakM: 725, buktiKondisi: { kekurangan: 'Lecet' } },
    fotoFile: { depan: photo, detail: photo, cacat: photo },
  })
  calls.length = 0
  reject = 'item_photos'
  assert.equal((await publish()).ok, false)
  assert(!calls.some(c => c.route === 'rpc/publish_item'))
  calls.length = 0
  reject = ''
  const result = await publish()
  assert.equal(result.ok, true, JSON.stringify(result))
  assert.equal(calls.filter(c => c.route.startsWith('/storage/')).length, 3)
  const photos = calls.find(c => c.route === 'item_photos').data
  assert.deepEqual(photos.map(p => p.slot), ['depan', 'detail', 'cacat'])
  assert.equal(calls.at(-1).route, 'rpc/publish_item')
  assert.equal(result.data.jarakM, 725)
  assert.equal(result.data.foto, photos[0].url)
  assert.equal(result.data.buktiKondisi.foto.cacat, photos[2].url)
  console.log('SDK Supabase · favorit, edit dan hapus barang, chat, status baca, ulasan dan publikasi tiga foto OK')
} finally {
  globalThis.fetch = original
  await server.close()
}
