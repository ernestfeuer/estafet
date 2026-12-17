// Gunakan SDK asli untuk REST dan Storage. Auth dan Realtime hanya disimulasikan
// oleh plugin di server uji ini. Semua trafik keluar selain localhost dicegat.
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { buatCsv } from '../src/utils/csv.js'

assert.equal(buatCsv([{ nama: '   =1+1', nilai: -2, detail: { a: 'b' } }]),
  '"nama","nilai","detail"\r\n"\'   =1+1","-2","{""a"":""b""}"')
for (const input of ['+1', '-2', '@nama', '\t123', '\r1', '＝2']) {
  assert(buatCsv([{ input }]).endsWith('"\'' + input + '"'))
}

const base = 'http://127.0.0.1:5193'
const api = 'https://estafet-test.invalid'
process.env.VITE_DATA_SOURCE = 'supabase'
process.env.VITE_SUPABASE_URL = api
process.env.VITE_SUPABASE_ANON_KEY = 'test'

const fixture = `
const listeners = new Set()
const channels = new Set()
let session = { user: {id:'admin'}, access_token:'test' }
supabase.auth.getSession = async () => ({data:{session}})
supabase.auth.onAuthStateChange = fn => {
  listeners.add(fn)
  return {data:{subscription:{unsubscribe:()=>listeners.delete(fn)}}}
}
window.pilihAkunUji = id => {
  session = id ? {user:{id},access_token:'test'} : null
  for (const fn of listeners) fn(id ? 'SIGNED_IN' : 'SIGNED_OUT', session)
}
supabase.auth.signInWithPassword = async () => {
  window.pilihAkunUji('admin')
  return {data:session}
}
supabase.channel = () => ({
  events: [],
  on(type,filter,fn) { this.events.push({filter,fn}); return this },
  subscribe() { channels.add(this); return this }
})
supabase.removeChannel = channel => channels.delete(channel)
window.notifUji = () => {
  for(const channel of channels) for(const {filter,fn} of channel.events) {
    if(filter.table === 'notifikasi' && filter.filter === 'user_id=eq.admin' && filter.event === 'INSERT')
      fn({new:{id:'n1',jenis:'transaksi',judul:'Pesanan berubah',dibaca:false}})
  }
}
`
const server = await createServer({
  mode: 'test',
  envDir: false,
  cacheDir: '.smoke/vite-admin',
  server: { host: '127.0.0.1', port: 5193, strictPort: true, hmr: false },
  plugins: [{
    name: 'estafet-uji-akun', enforce: 'pre',
    transform(code, id) {
      if (id.endsWith('/src/lib/supabaseClient.js')) return code + fixture
    },
  }],
})
const browser = await chromium.launch()
const page = await browser.newPage({ reducedMotion: 'reduce', viewport: {width: 360, height: 830} })
const errors = []
page.on('pageerror', (error) => errors.push(error.message))
page.setDefaultTimeout(10000)
page.setDefaultNavigationTimeout(35000)
const button = (name) => page.getByRole('button', { name, exact: true })
const dialog = page.getByRole('dialog')
const visit = path => page.goto(base + path, { waitUntil: 'domcontentloaded' })
const capture = async name => {
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ' terlalu lebar')
  if (process.env.ESTAFET_PREVIEW) await page.screenshot({ path: '.smoke/' + name + '.png', animations: 'disabled' })
}

const profil = { id: 'admin', peran: 'admin', aktif: true, nama: 'Admin Uji', jurusan: 'Teknik', kampus: 'Kampus Uji', angkatan: 2025, profil_lengkap: true }
const siswa = { ...profil, id: 'siswa', nama: 'Mahasiswa Uji', peran: 'mahasiswa' }
const daftar = Array.from({ length: 14 }, (_, i) => ({
  ...siswa, id: 'a' + i, nama: 'Pengaju ' + (i + 1), status: 'menunggu',
  ktmPath: 'a' + i + '/ktm-contoh.png', nimTerakhir: '8910',
}))
const pesan = Array.from({ length: 53 }, (_, i) => ({
  id: 'p' + i, thread_id: 'th1', sender_id: 'siswa', teks: 'Contoh pesan ' + (53 - i),
  dibaca: i > 1, dibuat_pada: new Date(1730000000000 - i * 1000).toISOString(),
}))
let gagalDaftar = true
let unduhan = 0
let unggahan = 0
let status = 'diverifikasi'
let statusPesanan = null
let pengajuan = 0
let keputusan = 0
let jeda
const calls = []
await page.route('**/*', async (route) => {
  const req = route.request()
  const url = new URL(req.url())
  if (url.origin === base || url.protocol === 'blob:') return route.continue()
  if (url.origin !== api) return route.abort()
  if (req.method() === 'OPTIONS') return route.fulfill({ status: 204 })
  const path = url.pathname.replace('/rest/v1/', '')
  calls.push({ path, query: url.searchParams })
  const jawab = (json, status = 200) => route.fulfill({ json, status })
  if (statusPesanan && path === 'items') return jawab([{
    id: 'i1', seller_id: 'siswa', nama: 'Buku Uji', harga: 10000, status: 'dipesan',
  }])
  if (statusPesanan && path === 'transactions') return jawab([{
    id: 't1', item_id: 'i1', buyer_id: 'admin', seller_id: 'siswa', status: statusPesanan,
    dibuat_pada: '2024-01-01T00:00:00Z', hold_expires_at: '2024-01-02T00:00:00Z',
  }])
  if (path.startsWith('/storage/')) {
    if (req.method() === 'POST') {
      unggahan++
      if (!path.endsWith('.jpg')) errors.push('WebP belum dikonversi')
      return jawab({ Key: path })
    }
    unduhan++
    if (!path.endsWith('/a0/ktm-contoh.png')) errors.push('Jalur KTM salah')
    if (unduhan === 1) return jawab({ message: 'Foto gagal' }, 403)
    return route.fulfill({ path: 'public/icons/icon-192.png', contentType: 'image/png' })
  }
  if (path === 'profiles') {
    if (jeda) await jeda
    return jawab([profil, siswa])
  }
  if (path === 'rpc/admin_komisi') return jawab({ total: 0, baris: [] })
  if (path === 'rpc/daftar_verifikasi') {
    if (gagalDaftar) {
      gagalDaftar = false
      return jawab({ message: 'Koneksi gagal' }, 403)
    }
    return jawab(daftar)
  }
  if (path === 'rpc/daftar_pengguna_admin') return jawab([profil, siswa])
  if (path === 'rpc/tinjau_verifikasi') {
    keputusan++
    daftar[0].status = 'diverifikasi'
    return jawab({ status: 'diverifikasi' })
  }
  if (path === 'rpc/info_verifikasi') {
    if (status === 'gagal') return jawab({ message: 'Coba lagi' }, 403)
    return jawab({ status, profilLengkap: true })
  }
  if (path === 'rpc/ajukan_verifikasi') {
    pengajuan++
    if (pengajuan === 1) return jawab({ message: 'Coba lagi' }, 403)
    return jawab({ ...profil, status_verifikasi: 'menunggu' })
  }
  if (path === 'threads') return jawab([{
    id: 'th1', buyer_id: 'admin', seller_id: 'siswa', item_id: 'i1', messages: [pesan[0]],
  }])
  if (path === 'messages') {
    if (!url.searchParams.has('thread_id')) return jawab(pesan.slice(0, 2).map(({id, thread_id, sender_id, dibaca}) =>
      ({id, thread_id, sender_id, dibaca})))
    const offset = Number(url.searchParams.get('offset'))
    return jawab(pesan.slice(offset, offset + Number(url.searchParams.get('limit'))))
  }
  return jawab([])
})

try {
  await server.listen()
  await visit('/admin?redirect=/admin')
  await button('Perbarui').waitFor()
  await page.getByLabel('Bagian panel admin').selectOption('verifikasi')
  await button('Coba lagi').click()
  await page.getByText('14 hasil').waitFor()
  assert.equal(await button('Tinjau KTM').count(), 12)
  assert.equal(unduhan, 0)
  assert.equal(await page.getByText(/8910/).count(), 0)
  await capture('admin3')
  await button('Berikutnya').click()
  assert.equal(await button('Tinjau KTM').count(), 2)
  const cari = page.getByLabel('Cari data admin')
  await cari.fill('Pengaju 14')
  await page.getByText('1 hasil', { exact: true }).waitFor()
  await cari.clear()
  await button('Tinjau KTM').first().click()
  await dialog.getByText(/tidak bisa dibuka/).waitFor()
  assert(await button('Setujui').isDisabled())
  await button('Coba lagi').click()
  await page.waitForFunction(() => document.querySelector('[role="dialog"] img')?.naturalWidth)
  assert.equal(unduhan, 2)
  const url = await dialog.getByAltText('Foto KTM untuk ditinjau').getAttribute('src')
  assert(url.startsWith('blob:'))
  assert(await button('Tolak').isDisabled())
  await capture('pratinjau3')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  assert(await page.evaluate(url => fetch(url).then(() => false, () => true), url))
  await button('Tinjau KTM').first().click()
  let lanjut
  jeda = new Promise(resolve => { lanjut = resolve })
  await page.evaluate(() => window.pilihAkunUji('siswa'))
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(await page.getByText('Pengaju 1', {exact: true}).count(), 0)
  lanjut()
  await page.getByText(/hanya bisa dibuka oleh pengelola/).waitFor()
  await page.evaluate(() => window.pilihAkunUji(null))
  await page.locator('input[type=email]').fill('admin@example.invalid')
  await page.locator('input[type=password]').fill('uji-lokal')
  await page.locator('button[type=submit]').click()
  await button('Perbarui').waitFor()
  await page.setViewportSize({ width: 1366, height: 860 })
  await button('Verifikasi KTM').click()
  await button('Tinjau KTM').first().click()
  await button('Setujui').click()
  await page.getByText('Terverifikasi', {exact: true}).first().waitFor()
  assert.equal(keputusan, 1)
  await capture('adminLebar3')
  await button('Pengguna').click()
  await button('Nonaktifkan').first().waitFor()
  assert(await button('Nonaktifkan').first().isDisabled())
  assert(await button('Nonaktifkan').last().isEnabled())
  await page.evaluate(() => { window.notifUji(); window.notifUji() })
  await page.waitForResponse(r => new URL(r.url()).searchParams.get('select') === '*,items(status)')
  assert.equal(calls.filter(c => c.query.get('select') === '*,items(status)').length, 1)

  await visit('/profil/verifikasi')
  await page.getByText(/Akunmu sudah terverifikasi/).waitFor()
  assert.equal(await page.locator('input[type=file]').count(), 0)
  status = 'gagal'
  await visit('/profil/verifikasi')
  await button('Coba muat status lagi').waitFor()
  assert.equal(await page.locator('input[type=file]').count(), 0)
  status = 'menunggu'
  await button('Coba muat status lagi').click()
  await page.getByText(/sedang ditinjau admin/).waitFor()
  assert.equal(await page.locator('input[type=file]').count(), 0)
  status = 'belum'
  await page.setViewportSize({width: 320, height: 850})
  await visit('/profil/verifikasi')
  await page.getByLabel('NIM', {exact: true}).fill('TEST123456')
  const webp = await page.evaluate(() => document.createElement('canvas').toDataURL('image/webp').split(',')[1])
  await page.locator('input[type=file]').setInputFiles({name: 'uji.webp', mimeType: 'image/webp', buffer: Buffer.from(webp, 'base64')})
  await button('Kirim untuk verifikasi').click()
  await page.getByText(/akan dipakai kembali/).waitFor()
  await capture('pengajuan3')
  await button('Kirim untuk verifikasi').click()
  await page.waitForURL(base + '/profil')
  assert.equal(unggahan, 1)
  assert.equal(pengajuan, 2)

  await page.setViewportSize({width: 390, height: 850})
  await visit('/pesanan?tab=chat')
  await page.getByText('Contoh pesan 53', {exact: true}).waitFor()
  assert(calls.filter(c => c.path === 'threads').every(c => c.query.get('messages.limit') === '1'))
  assert(calls.filter(c => c.path === 'messages').every(c => !c.query.get('select').includes('teks') && c.query.get('select') !== '*'))
  await page.getByText('Contoh pesan 53', {exact: true}).click()
  await button('Muat pesan sebelumnya').click()
  await dialog.getByText('Contoh pesan 1', {exact: true}).waitFor()
  assert.equal(await dialog.getByText(/^Contoh pesan /).count(), 53)
  await page.keyboard.press('Escape')
  await dialog.waitFor({state: 'hidden'})
  assert.equal(await page.getByText('Contoh pesan 1', {exact: true}).count(), 0)
  await visit('/privasi')
  await page.getByText(/empat karakter terakhir/).waitFor()
  await capture('privasi3')
  await visit('/auth/callback?error=access_denied')
  await page.getByRole('link', { name: 'Kembali ke halaman masuk' }).waitFor()
  assert.equal(page.url(), base + '/auth/callback')
  await page.evaluate(() => sessionStorage.setItem('estafet_redirect', '/pesanan?tab=dibeli'))
  statusPesanan = 'Kesepakatan'
  await visit('/auth/callback')
  await page.waitForURL(base + '/pesanan?tab=dibeli')
  await page.getByText(/Server belum mengonfirmasi/).waitFor()
  assert.equal(await page.getByText(/Pesanan dibatalkan|Tandai sudah bayar|Tandai sudah bertemu/).count(), 0)
  statusPesanan = 'Dibatalkan'
  await button('Perbarui status').click()
  await page.getByText(/Pesanan dibatalkan/).waitFor()
  assert.equal(await button('Perbarui status').count(), 0)
  assert.deepEqual(errors, [])
  console.log('Lulus — sesi, admin, KTM, ekspor CSV, notifikasi dan 53 pesan dengan API tiruan.')
} catch (error) {
  console.error(errors, (await page.locator('body').innerText()).slice(0, 390))
  throw error
} finally {
  await browser.close()
  await server.close()
}
