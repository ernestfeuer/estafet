import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'

const fotoAsli = new Set(['013_foto_produk.sql', '014_buku.sql'].flatMap(file =>
  readFileSync('supabase/' + file, 'utf8').match(/\/produk\/[\w-]+\.(?:jpg|webp)/g)))
assert.equal(fotoAsli.size, 30)
const browser = await chromium.launch({ headless: true })
const errors = []
async function check(mode) {
  const server = await createServer({ mode, server: { host: '127.0.0.1', port: 5191, strictPort: true } })
  await server.listen()
  const base = 'http://127.0.0.1:5191'
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(10000)
  page.setDefaultNavigationTimeout(30000)
  page.on('pageerror', error => errors.push(error.message))
  let requests = 0
  let offline = true
  await page.route('**/*', route => {
    const url = new URL(route.request().url())
    if (url.origin === base) return route.continue()
    if (url.pathname.startsWith('/rest/v1/')) {
      requests++
      return route.fulfill(offline ? {status: 403, json: {message: 'test'}} : {json: []})
    }
    return route.abort()
  })
  const button = name => page.getByRole('button', {name, exact:true})
  const cards = page.locator('main article')
  const fit = async () => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url())
  try {
    if (mode !== 'demo') {
      await page.goto(base, { waitUntil: 'domcontentloaded' })
      await button('Coba lagi').waitFor()
      assert.equal(await cards.count(),0)
      assert.equal(requests,4)
      offline = false
      await button('Coba lagi').click()
      await page.getByText('Jelajahi barang').waitFor()
      assert.equal(await cards.count(),0)
      console.log('API gagal dan coba lagi OK')
      return
    }
    for (const width of [1366, 390, 320, 1024]) {
      await page.setViewportSize({ width, height: 850 })
      await page.goto(base, { waitUntil: 'domcontentloaded' })
      await cards.first().waitFor()
      await fit()
      assert.equal(await cards.count(),30)
      const urls = await cards.locator('img').evaluateAll(async images => {
        await Promise.all(images.map(img => { img.loading = 'eager'; return img.decode() }))
        return images.map(img => new URL(img.currentSrc).pathname)
      })
      assert.equal(urls.length, 30)
      assert.deepEqual(new Set(urls), fotoAsli)
      const search = page.getByLabel('Cari barang, buku, atau jurusan')
      await search.fill('tidakada123')
      await page.getByText('0 hasil').waitFor()
      await button('Hapus pencarian').click()
      await button('Filter').click()
      await button('Maksimal 500 m').click()
      await button('Tutup').click()
      assert.equal(await cards.count(),30)
      await button('Filter').click()
      await button('Maksimal 500 m').click()
      await button('Harga terendah').click()
      await button('Lihat hasil').click()
      assert.equal(await cards.count(),23)
      const prices = (await cards.locator('p:first-of-type').allTextContents()).map(t=>Number(t.replace(/\D/g,'')))
      assert.deepEqual(prices,[...prices].sort((a,b)=>a-b))
      await button('Reset semua').click()
      await button('Buku').click()
      assert.equal(await cards.count(),12)
      await button('Reset semua').click()
      await search.fill('kipas')
      assert.equal(await cards.count(),2)
      await cards.first().getByRole('button').click()
      await cards.first().getByLabel('Hapus dari favorit').waitFor()
      await cards.first().click({position:{x:40,y:45}})
      await page.waitForURL('**/barang/*')
      await fit()
      await page.goBack()
      assert.equal(await search.inputValue(),'kipas')
      console.log(width,'katalog, filter, favorit, detail OK')
    }
    for (const path of [
      'profil', 'profil/edit', 'profil/lengkapi', 'profil/verifikasi', 'pesanan', 'pesanan?tab=chat',
      'buku', 'dicari', 'kebaikan', 'favorit', 'masuk', 'privasi', 'ketentuan', 'admin', 'jual', 'barang-saya',
    ]) {
      await page.goto(base + '/' + path, { waitUntil: 'domcontentloaded' })
      await page.locator('main h1').first().waitFor()
      for (const width of [320, 390, 768, 1024, 1366]) {
        await page.setViewportSize({ width, height: 850 })
        await fit()
      }
      if (path !== 'jual') continue
      const input = page.getByPlaceholder('Contoh 500', { exact: true })
      await input.fill('-1')
      await button('Pasang Iklan').click()
      assert.equal(await input.getAttribute('aria-invalid'), 'true')
      await input.fill('0')
      await button('Pasang Iklan').click()
      assert.equal(await input.getAttribute('aria-invalid'), 'false')
      for (const [label, file] of [['Tampak depan', 'i1.jpg'], ['Detail', 'i1-detail.png'], ['Kekurangan', 'i1-cacat.png']]) {
        const pick = page.waitForEvent('filechooser')
        await page.getByRole('button', { name: new RegExp('^' + label) }).click()
        await (await pick).setFiles('public/produk/' + file)
      }
      await page.getByPlaceholder('Misalnya: Kipas Angin Meja').fill('Kipas uji jarak')
      await button('Elektronik').click()
      await page.getByPlaceholder('Ceritakan barangmu').fill('Kipas untuk pengujian lokal')
      for (const value of ['250000', '12', '137500']) {
        await page.getByPlaceholder(value, { exact: true }).fill(value)
      }
      await button('Bagus').click()
      for (const answer of await button('Ya').all()) await answer.click()
      await page.getByPlaceholder('Tulis apa adanya').fill('Lecet di sudut')
      await input.fill('725')
      await button('Gerbang kampus').click()
      await button('Pasang Iklan').click()
      await page.waitForURL(base + '/')
      const listing = cards.filter({ hasText: 'Kipas uji jarak' })
      await listing.getByText('725 m dari kampus').waitFor()
      await listing.click({ position: { x: 40, y: 45 } })
      await button('Kekurangan').click()
      await button('Perbesar foto Kekurangan').click()
      await button('Foto berikutnya').click()
      await page.getByRole('dialog').getByText('Depan · 1 dari 3').waitFor()
      await page.keyboard.press('Escape')
      await page.goBack()
      await listing.waitFor()
    }
    const donate = page.getByRole('button',{name:/Catat donasi/})
    const n = await donate.count()
    await donate.first().click()
    await button('Batal').click()
    assert.equal(await donate.count(),n)
    await donate.first().click()
    await button('Sudah diserahkan').click()
    await page.getByText('Donasi tercatat').waitFor()
    assert.equal(await donate.count(),n-1)
    assert.equal(requests,0)
    console.log('Halaman akun, jarak, donasi, isolasi demo OK')
  } finally {
    await page.close()
    await server.close()
  }
}
try {
  process.env.VITE_DATA_SOURCE='supabase'
  process.env.VITE_SUPABASE_URL='https://test.invalid'
  process.env.VITE_SUPABASE_ANON_KEY='dummy'
  await check('demo')
  await check('development')
} finally {
  await browser.close()
  assert.deepEqual(errors, [])
}
