// Adapter Supabase untuk lapisan data Estafet.
// Metodenya sama persis dengan adapter memori (lihat index.js), jadi layar
// tidak berubah. Semua tulisan lewat RPC atau tabel yang sudah dijaga RLS.

import { formatWaktu } from '../../utils/format.js'
import { supabase } from '../supabaseClient.js'
import { penahananKedaluwarsa, transaksiAktif, hitungFotoLengkap } from './aturan.js'

const gagal = (kode, pesan) => ({ ok: false, kode, pesan })
const berhasil = (data) => ({ ok: true, data })

// Pesan galat Supabase Auth datang dalam bahasa Inggris dan berbau teknis
// ("Unable to validate email address", "over_email_send_rate_limit").
// Pengguna Estafet adalah mahasiswa, bukan pengembang, jadi setiap galat
// yang sering muncul diterjemahkan ke kalimat yang menyebut langkah
// perbaikannya. Galat tak dikenal tetap dicatat di konsol untuk penelusuran.
function pesanGalatAuth(error, bawaan = 'Pendaftaran gagal. Coba lagi sebentar lagi.') {
  const pesan = String(error?.message || '')
  const kode = String(error?.code || error?.error_code || '')

  if (kode === 'email_address_invalid' || /email address .* is invalid|unable to validate email/i.test(pesan)) {
    return 'Email tidak valid. Periksa lagi bagian setelah @, misalnya nama@gmail.com.'
  }
  if (kode === 'email_address_not_authorized') {
    return 'Domain email ini tidak diizinkan. Pakai email Gmail, Yahoo, atau email kampus.'
  }
  if (kode === 'weak_password' || /password should be at least|password is too weak/i.test(pesan)) {
    return 'Kata sandi terlalu lemah. Pakai minimal 6 karakter.'
  }
  if (kode === 'over_email_send_rate_limit' || /email rate limit|only request this after/i.test(pesan)) {
    return 'Email konfirmasi sudah dikirim beberapa kali. Tunggu sekitar satu jam, lalu coba lagi.'
  }
  if (kode === 'over_request_rate_limit' || /too many requests/i.test(pesan)) {
    return 'Terlalu banyak percobaan dalam waktu singkat. Tunggu sebentar lalu coba lagi.'
  }
  if (kode === 'email_exists' || kode === 'user_already_exists' || /already registered|already exists/i.test(pesan)) {
    return 'Email ini sudah terdaftar. Coba masuk dengan kata sandi lamamu.'
  }
  if (kode === 'signup_disabled' || /signups not allowed/i.test(pesan)) {
    return 'Pendaftaran lewat email sedang ditutup. Sementara ini pakai “Lanjut dengan Google”.'
  }
  if (kode === 'email_not_confirmed' || /email not confirmed/i.test(pesan)) {
    return 'Email belum dikonfirmasi. Buka tautan verifikasi di emailmu (cek juga folder spam).'
  }
  if (kode === 'invalid_credentials' || /invalid login credentials/i.test(pesan)) {
    return 'Email atau kata sandi salah.'
  }
  if (/database error saving new user/i.test(pesan)) {
    return 'Pendaftaran gagal disimpan di server. Coba lagi, atau hubungi admin bila tetap gagal.'
  }

  console.warn('[auth] galat tak dikenal:', kode, pesan)
  return bawaan
}

const ms = (nilai) => (nilai ? new Date(nilai).getTime() : null)
const jam = (nilai) =>
  nilai
    ? new Date(nilai).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    : ''

const periksa = (hasil) => {
  if (hasil.error) throw new Error(hasil.error.message)
  return hasil.data
}

function petaFoto(barisFoto) {
  const peta = {}
  for (const f of barisFoto || []) {
    if (!peta[f.item_id]) peta[f.item_id] = {}
    peta[f.item_id][f.slot] = f.url
  }
  return peta
}

function petaItem(row, foto) {
  const fotoBarang = foto[row.id] || {}
  const lengkap = hitungFotoLengkap(fotoBarang) >= 3
  return {
    id: row.id,
    sellerId: row.seller_id,
    nama: row.nama,
    kategori: row.kategori,
    harga: row.harga,
    hargaBaru: row.harga_baru,
    lamaPakaianBulan: row.lama_pakai_bulan,
    kondisi: row.kondisi,
    deskripsi: row.deskripsi,
    jarakM: row.jarak_m,
    lokasiSerahTerima: row.lokasi_serah_terima,
    status: row.status,
    donasiOtomatis: row.donasi_otomatis,
    foto: fotoBarang.depan || null,
    ...(lengkap || row.kekurangan
      ? {
          buktiKondisi: {
            foto: fotoBarang,
            kekurangan: row.kekurangan || '',
            checklist: {
              fungsiNormal: row.fungsi_normal,
              lengkap: row.lengkap,
              pernahDiperbaiki: row.pernah_diperbaiki,
            },
          },
        }
      : {}),
    ...(row.jurusan ? { jurusan: row.jurusan } : {}),
    ...(row.semester ? { semester: row.semester } : {}),
    ...(row.mata_kuliah ? { mataKuliah: row.mata_kuliah } : {}),
  }
}

function petaProfil(row) {
  return {
    id: row.id,
    nama: row.nama,
    avatar: row.avatar || 'gunung',
    fotoUrl: row.foto_url || null,
    jurusan: row.jurusan,
    angkatan: row.angkatan,
    kampus: row.kampus,
    peran: row.peran || 'mahasiswa',
    terverifikasi: row.terverifikasi,
    statusVerifikasi: row.status_verifikasi || 'belum',
    fakultas: row.fakultas || null,
    profilLengkap: row.profil_lengkap ?? false,
    aktif: row.aktif ?? true,
    rating: Number(row.rating_rata),
    jumlahTerjual: row.jumlah_terjual,
  }
}

function petaTransaksi(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    buyerId: row.buyer_id,
    sellerId: row.seller_id,
    status: row.status,
    metodeBayar: row.metode_bayar || 'QR',
    statusBayar: row.status_bayar || 'belum',
    dibayarPada: ms(row.dibayar_pada),
    waktu: ms(row.dibuat_pada),
    holdExpiresAt: ms(row.hold_expires_at),
    alasanBatal: row.alasan_batal || undefined,
  }
}

function petaThread(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    buyerId: row.buyer_id,
    sellerId: row.seller_id,
    createdAt: ms(row.dibuat_pada),
    updatedAt: ms(row.diperbarui_pada),
  }
}

function petaPesan(row) {
  return {
    id: row.id,
    threadId: row.thread_id,
    senderId: row.sender_id,
    teks: row.teks,
    dibaca: row.dibaca,
    waktu: jam(row.dibuat_pada),
    createdAt: ms(row.dibuat_pada),
  }
}

function petaNotifikasi(row) {
  return {
    id: row.id,
    jenis: row.jenis,
    judul: row.judul,
    isi: row.isi,
    tautan: row.tautan,
    dibaca: row.dibaca,
    waktu: ms(row.waktu || row.dibuat_pada),
  }
}

function petaPermintaan(row) {
  return {
    id: row.id,
    buyerId: row.buyer_id,
    namaBarang: row.nama_barang,
    hargaMaks: row.harga_maks,
    catatan: row.catatan,
    status: row.status,
    waktu: 'Baru saja',
  }
}

function petaUlasan(row) {
  return {
    id: row.id,
    transactionId: row.transaction_id,
    toUserId: row.to_user_id,
    fromUserId: row.from_user_id,
    skor: row.skor,
    komentar: row.komentar,
    waktu: formatWaktu(ms(row.dibuat_pada)),
  }
}

function petaTransaksiDariRpc(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    buyerId: row.buyer_id,
    sellerId: row.seller_id,
    status: row.status,
    metodeBayar: row.metode_bayar || 'QR',
    statusBayar: row.status_bayar || 'belum',
    dibayarPada: ms(row.dibayar_pada),
    waktu: ms(row.dibuat_pada),
    holdExpiresAt: ms(row.hold_expires_at),
    riwayat: [{ status: row.status, oleh: row.buyer_id, waktu: Date.now() }],
  }
}

// Ambil seluruh data yang dipakai layar. RLS otomatis membatasi hasil
// sesuai pengguna yang sedang masuk.
async function muatSemua(expectedId) {
  // Pengunjung belum masuk: RLS hanya mengizinkan tabel publik. Jangan
  // meminta tabel privat, kalau tidak akan muncul galat 401/42501.
  const sesi = periksa(await supabase.auth.getSession())
  if (expectedId !== undefined && expectedId !== (sesi.session?.user.id ?? null)) {
    throw new Error('Sesi berubah. Muat ulang halaman.')
  }
  if (!sesi?.session) {
    const [items, photos, profiles, requests] = await Promise.all([
      supabase.from('items').select('*').order('dibuat_pada', { ascending: false }),
      supabase.from('item_photos').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('requests').select('*').order('dibuat_pada', { ascending: false }),
    ])
    for (const hasil of [items, photos, profiles, requests]) {
      if (hasil.error) throw new Error(hasil.error.message)
    }
    const foto = petaFoto(photos.data)
    return {
      users: (profiles.data || []).map(petaProfil),
      items: (items.data || []).map((row) => petaItem(row, foto)),
      requests: (requests.data || []).map(petaPermintaan),
      transactions: [],
      threads: [],
      messages: [],
      favorites: [],
      reviews: [],
      notifikasi: [],
    }
  }

  const [items, photos, profiles, trx, threads, messages, favorites, requests, reviews, notifikasi] =
    await Promise.all([
      supabase.from('items').select('*').order('dibuat_pada', { ascending: false }),
      supabase.from('item_photos').select('*'),
      supabase.from('profiles').select('*'),
      supabase.from('transactions').select('*').order('dibuat_pada', { ascending: false }),
      // Satu cuplikan terbaru per percakapan. Riwayat diminta saat panel dibuka.
      supabase.from('threads').select('*,messages(*)')
        .order('diperbarui_pada', { ascending: false })
        .order('dibuat_pada', { referencedTable: 'messages', ascending: false })
        .order('id', { referencedTable: 'messages', ascending: false })
        .limit(1, { referencedTable: 'messages' }),
      supabase.from('messages').select('id,thread_id,sender_id,dibaca')
        .eq('dibaca', false).neq('sender_id', sesi.session.user.id),
      supabase.from('favorites').select('item_id'),
      supabase.from('requests').select('*').order('dibuat_pada', { ascending: false }),
      supabase.from('reviews').select('*').order('dibuat_pada', { ascending: false }),
      supabase.rpc('notifikasi_saya'),
    ])

  for (const hasil of [
    items, photos, profiles, trx, threads, messages, favorites, requests, reviews, notifikasi,
  ]) {
    if (hasil.error) throw new Error(hasil.error.message)
  }

  const foto = petaFoto(photos.data)
  const inbox = new Map()
  for (const m of messages.data || []) inbox.set(m.id, petaPesan(m))
  for (const t of threads.data || []) {
    const last = t.messages?.[0]
    if (last) inbox.set(last.id, petaPesan(last))
  }

  return {
    users: (profiles.data || []).map(petaProfil),
    items: (items.data || []).map((row) => petaItem(row, foto)),
    transactions: (trx.data || []).map(petaTransaksi),
    threads: (threads.data || []).map(petaThread),
    messages: [...inbox.values()],
    favorites: (favorites.data || []).map((row) => row.item_id),
    requests: (requests.data || []).map(petaPermintaan),
    reviews: (reviews.data || []).map(petaUlasan),
    notifikasi: (notifikasi.data || []).map(petaNotifikasi),
  }
}

// RPC 015 memeriksa empat karakter terakhir jalur. Konversi WebP ke JPG
// sebelum unggah agar berkas lama dan server aktif tetap kompatibel.
async function ktmJpeg(file) {
  const bitmap = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const skala = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height))
    canvas.width = Math.max(1, Math.round(bitmap.width * skala))
    canvas.height = Math.max(1, Math.round(bitmap.height * skala))
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9))
  } finally {
    bitmap.close()
  }
}

async function unggahFoto(userId, itemId, fotoFile) {
  const foto = []
  for (const [slot, file] of Object.entries(fotoFile || {})) {
    if (!(file instanceof Blob)) continue
    const jalur = `${userId}/${itemId}/${slot}.jpg`
    const { error } = await supabase.storage
      .from('item-photos')
      .upload(jalur, file, { upsert: true, contentType: file.type || 'image/jpeg' })
    if (error) throw new Error(error.message)
    const { data } = supabase.storage.from('item-photos').getPublicUrl(jalur)
    foto.push({ item_id: itemId, slot, url: data.publicUrl })
  }
  // Iklan baru selalu memiliki id baru. Catat semua slot dalam satu INSERT.
  if (foto.length) periksa(await supabase.from('item_photos').insert(foto))
  return petaFoto(foto)
}

export const repoSupabase = {
  nama: 'supabase',

  async sesi() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw new Error(error.message)
    return data.session?.user || null
  },

  async masuk({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      return gagal(
        'LOGIN_GAGAL',
        pesanGalatAuth(error, 'Tidak bisa masuk sekarang. Coba lagi sebentar lagi.')
      )
    }
    return berhasil(data.user)
  },

  async daftar({ email, password, nama }) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nama: String(nama || '').trim() || email.split('@')[0],
          avatar: 'gunung',
        },
      },
    })
    if (error) return gagal('DAFTAR_GAGAL', pesanGalatAuth(error))

    // Supabase menyembunyikan keberadaan akun: mendaftar dengan email yang
    // sudah terpakai tidak menghasilkan galat, melainkan objek pengguna palsu
    // dengan daftar identities kosong dan tanpa email konfirmasi. Kalau kasus
    // ini dianggap "akun dibuat", pengguna akan menunggu email yang tidak
    // pernah datang. Jadi deteksi lewat identities.
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return berhasil({ sudahTerdaftar: true })
    }

    // Tanpa sesi berarti Supabase masih menunggu verifikasi email.
    if (!data.session) return berhasil({ user: data.user, butuhKonfirmasi: true })
    return berhasil({ user: data.user, butuhKonfirmasi: false })
  },

  async masukGoogle() {
    // Link publik WorkBuddy memakai ?sharecode=... untuk membuka aplikasi.
    // Bawa nilai itu ke callback supaya halaman balikan tidak kena gerbang 403.
    const callback = new URL('/auth/callback', window.location.origin)
    const sharecode = new URLSearchParams(window.location.search).get('sharecode')
    if (sharecode) callback.searchParams.set('sharecode', sharecode)
    const redirectTo = callback.toString()
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: { prompt: 'select_account' },
      },
    })
    if (error) return gagal('GOOGLE_GAGAL', error.message)
    return berhasil({ url: data.url })
  },

  async keluar() {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
  },

  async kirimUlangKonfirmasi({ email }) {
    const { error } = await supabase.auth.resend({ type: 'signup', email })
    if (error) {
      return gagal(
        'GAGAL_KIRIM_ULANG',
        pesanGalatAuth(error, 'Email konfirmasi gagal dikirim ulang. Coba lagi sebentar lagi.')
      )
    }
    return berhasil(true)
  },

  async simpanProfil({ nama, jurusan, angkatan, kampus, avatar, fotoUrl }) {
    try {
      const row = periksa(
        await supabase.rpc('simpan_profil', {
          p_nama: nama,
          p_jurusan: jurusan,
          p_angkatan: angkatan,
          p_kampus: kampus,
          p_avatar: avatar,
          p_foto_url: fotoUrl ?? null,
        })
      )
      return berhasil({ profil: petaProfil(row) })
    } catch (error) {
      return gagal('GAGAL_SIMPAN_PROFIL', error.message)
    }
  },

  // Unggah foto profil ke bucket avatars. Validasi ukuran dan tipe di sisi
  // klien; policy storage menjamin pengguna hanya menulis di foldernya.
  async unggahFotoProfil({ userId, file }) {
    const BATAS = 2 * 1024 * 1024 // 2 MB
    const TIPE = ['image/jpeg', 'image/png', 'image/webp']
    if (!file) return gagal('GAGAL_FOTO', 'Belum ada berkas yang dipilih')
    if (file.size > BATAS) {
      return gagal('GAGAL_FOTO', 'Ukuran foto maksimal 2 MB')
    }
    if (!TIPE.includes(file.type)) {
      return gagal('GAGAL_FOTO', 'Foto harus berformat JPG, PNG, atau WebP')
    }
    try {
      const ekstensi = (file.name.split('.').pop() || 'jpg').toLowerCase()
      const jalur = `${userId}/${Date.now()}.${ekstensi}`
      const unggah = await supabase.storage
        .from('avatars')
        .upload(jalur, file, { cacheControl: '3600', upsert: false })
      periksa(unggah)
      const { data } = supabase.storage.from('avatars').getPublicUrl(jalur)
      return berhasil({ url: data.publicUrl })
    } catch (error) {
      return gagal('GAGAL_FOTO', error.message)
    }
  },

  async adminKomisi() {
    try {
      return berhasil(periksa(await supabase.rpc('admin_komisi')))
    } catch (error) {
      return gagal('GAGAL_ADMIN_KOMISI', error.message)
    }
  },

  // Klaim kampus: NIM dan KTM tidak pernah dikirim lewat tabel profiles.
  async infoVerifikasi() {
    try {
      return berhasil(periksa(await supabase.rpc('info_verifikasi')))
    } catch (error) {
      return gagal('GAGAL_INFO_VERIFIKASI', error.message)
    }
  },

  async unggahKtm({ userId, file }) {
    const BATAS = 2 * 1024 * 1024
    const TIPE = ['image/jpeg', 'image/png', 'image/webp']
    if (!file) return gagal('GAGAL_KTM', 'Belum ada berkas KTM yang dipilih')
    if (file.size > BATAS) return gagal('GAGAL_KTM', 'Ukuran KTM maksimal 2 MB')
    if (!TIPE.includes(file.type)) {
      return gagal('GAGAL_KTM', 'KTM harus berformat JPG, PNG, atau WebP')
    }
    try {
      if (file.type === 'image/webp') {
        file = await ktmJpeg(file).catch(() => null)
        if (!file || file.size > BATAS) return gagal('GAGAL_KTM', 'Coba gunakan foto JPG atau PNG maksimal 2 MB.')
      }
      const ekstensi = file.type === 'image/png' ? 'png' : 'jpg'
      const jalur = `${userId}/ktm-${Date.now()}.${ekstensi}`
      periksa(
        await supabase.storage
          .from('ktm')
          .upload(jalur, file, { cacheControl: '0', upsert: false })
      )
      return berhasil({ path: jalur })
    } catch (error) {
      return gagal('GAGAL_KTM', error.message)
    }
  },

  async ajukanVerifikasi({ nim, ktmPath, fakultas, jurusan, angkatan, kampus }) {
    try {
      const row = periksa(
        await supabase.rpc('ajukan_verifikasi', {
          p_nim: nim,
          p_ktm_path: ktmPath,
          p_fakultas: fakultas ?? null,
          p_jurusan: jurusan,
          p_angkatan: angkatan,
          p_kampus: kampus,
        })
      )
      return berhasil({ profil: petaProfil(row) })
    } catch (error) {
      return gagal('GAGAL_VERIFIKASI', error.message)
    }
  },

  async simpanDataKampus({ fakultas, jurusan, angkatan, kampus }) {
    try {
      const row = periksa(
        await supabase.rpc('simpan_data_kampus', {
          p_fakultas: fakultas ?? null,
          p_jurusan: jurusan,
          p_angkatan: angkatan,
          p_kampus: kampus,
        })
      )
      return berhasil({ profil: petaProfil(row) })
    } catch (error) {
      return gagal('GAGAL_SIMPAN_PROFIL', error.message)
    }
  },

  async tandaiLengkap() {
    try {
      periksa(await supabase.rpc('tandai_profil_lengkap'))
      return berhasil(true)
    } catch (error) {
      return gagal('GAGAL_SIMPAN_PROFIL', error.message)
    }
  },

  async daftarVerifikasi() {
    try {
      return berhasil(periksa(await supabase.rpc('daftar_verifikasi')))
    } catch (error) {
      return gagal('GAGAL_ADMIN_VERIFIKASI', error.message)
    }
  },

  async lihatKtm({ path, signal }) {
    if (!path) return gagal('GAGAL_BACA_KTM', 'Foto KTM tidak tersedia.')
    try {
      const file = periksa(await supabase.storage.from('ktm')
        .download(path, {}, { cache: 'no-store', signal }))
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 2 * 1024 * 1024) {
        return gagal('GAGAL_BACA_KTM', 'Berkas KTM tidak sesuai.')
      }
      return berhasil(file)
    } catch {
      return gagal('GAGAL_BACA_KTM', 'Foto KTM tidak bisa dimuat.')
    }
  },

  async tinjauVerifikasi({ userId, setuju, catatan }) {
    try {
      return berhasil(
        periksa(
          await supabase.rpc('tinjau_verifikasi', {
            p_user: userId,
            p_setuju: setuju,
            p_catatan: catatan || null,
          })
        )
      )
    } catch (error) {
      return gagal('GAGAL_TINJAU', error.message)
    }
  },

  async laporkan({ itemId, alasan }) {
    try {
      return berhasil(
        periksa(
          await supabase.rpc('kirim_laporan', { p_item: itemId, p_alasan: alasan })
        )
      )
    } catch (error) {
      return gagal('GAGAL_LAPORAN', error.message)
    }
  },

  async daftarLaporan() {
    try {
      return berhasil(periksa(await supabase.rpc('daftar_laporan')))
    } catch (error) {
      return gagal('GAGAL_ADMIN_LAPORAN', error.message)
    }
  },

  async tinjauLaporan({ id, status, catatan }) {
    try {
      return berhasil(
        periksa(
          await supabase.rpc('tinjau_laporan', {
            p_id: id,
            p_status: status,
            p_catatan: catatan || null,
          })
        )
      )
    } catch (error) {
      return gagal('GAGAL_TINJAU_LAPORAN', error.message)
    }
  },

  async daftarNotifikasi() {
    try {
      return berhasil(periksa(await supabase.rpc('notifikasi_saya')))
    } catch (error) {
      return gagal('GAGAL_NOTIFIKASI', error.message)
    }
  },

  async tandaiNotifikasiDibaca({ id } = {}) {
    try {
      periksa(
        await supabase.rpc('tandai_notifikasi_dibaca', { p_id: id || null })
      )
      return berhasil(true)
    } catch (error) {
      return gagal('GAGAL_NOTIFIKASI', error.message)
    }
  },

  async tandaiKomisiCair({ id }) {
    try {
      return berhasil(periksa(await supabase.rpc('tandai_komisi_cair', { p_id: id })))
    } catch (error) {
      return gagal('GAGAL_CAIR_KOMISI', error.message)
    }
  },

  async batalkanCairKomisi({ id }) {
    try {
      return berhasil(periksa(await supabase.rpc('batalkan_cair_komisi', { p_id: id })))
    } catch (error) {
      return gagal('GAGAL_BATALKAN_CAIR', error.message)
    }
  },

  async daftarBarangReview() {
    try {
      return berhasil(periksa(await supabase.rpc('daftar_barang_review')))
    } catch (error) {
      return gagal('GAGAL_ADMIN_BARANG', error.message)
    }
  },

  async putuskanBarang({ id, setuju, catatan }) {
    try {
      return berhasil(
        periksa(
          await supabase.rpc('putuskan_barang', {
            p_item: id,
            p_setuju: setuju,
            p_catatan: catatan || null,
          })
        )
      )
    } catch (error) {
      return gagal('GAGAL_PUTUSKAN_BARANG', error.message)
    }
  },

  async bukaKasusLaporan({ id, catatan }) {
    try {
      return berhasil(
        periksa(
          await supabase.rpc('buka_kasus_laporan', {
            p_id: id,
            p_catatan: catatan || null,
          })
        )
      )
    } catch (error) {
      return gagal('GAGAL_BUKA_KASUS', error.message)
    }
  },

  async ubahAktifPengguna({ userId, aktif }) {
    try {
      return berhasil(
        periksa(
          await supabase.rpc('ubah_aktif_pengguna', {
            p_user: userId,
            p_aktif: aktif,
          })
        )
      )
    } catch (error) {
      return gagal('GAGAL_UBAH_AKUN', error.message)
    }
  },

  async daftarPenggunaAdmin() {
    try {
      return berhasil(periksa(await supabase.rpc('daftar_pengguna_admin')))
    } catch (error) {
      return gagal('GAGAL_ADMIN_PENGGUNA', error.message)
    }
  },

  async daftarAdminLog() {
    try {
      return berhasil(periksa(await supabase.rpc('daftar_admin_log')))
    } catch (error) {
      return gagal('GAGAL_ADMIN_LOG', error.message)
    }
  },

  // Realtime mengikuti RLS: pengguna hanya menerima notifikasinya sendiri.
  langgananNotifikasi(userId, tangkap) {
    if (!supabase) return () => {}
    const channel = supabase
      .channel('estafet-notifikasi')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifikasi', filter: 'user_id=eq.' + userId },
        (payload) => tangkap(petaNotifikasi(payload.new))
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notifikasi', filter: 'user_id=eq.' + userId },
        (payload) => tangkap(petaNotifikasi(payload.new))
      )
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  },

  muatSemua,

  async ringkasanPesanan(signal) {
    const rows = periksa(await supabase.from('transactions').select('*,items(status)')
      .order('dibuat_pada', { ascending: false }).abortSignal(signal))
    return {
      pesanan: rows.map(petaTransaksi),
      status: new Map(rows.map((row) => [row.item_id, row.items?.status])),
    }
  },

  async publish({ item, userId, fotoFile }) {
    const kolom = {
      seller_id: userId,
      nama: item.nama,
      kategori: item.kategori,
      harga: item.harga,
      harga_baru: item.hargaBaru,
      lama_pakai_bulan: item.lamaPakaianBulan,
      kondisi: item.kondisi,
      deskripsi: item.deskripsi,
      lokasi_serah_terima: item.lokasiSerahTerima,
      jarak_m: item.jarakM,
      donasi_otomatis: item.donasiOtomatis,
      status: 'draft',
      kekurangan: item.buktiKondisi?.kekurangan || null,
      fungsi_normal: item.buktiKondisi?.checklist?.fungsiNormal ?? null,
      lengkap: item.buktiKondisi?.checklist?.lengkap ?? null,
      pernah_diperbaiki: item.buktiKondisi?.checklist?.pernahDiperbaiki ?? false,
      jurusan: item.jurusan || null,
      semester: item.semester || null,
      mata_kuliah: item.mataKuliah || null,
    }
    try {
      const baris = periksa(await supabase.from('items').insert(kolom).select().single())
      const foto = await unggahFoto(userId, baris.id, fotoFile)
      const tayang = periksa(await supabase.rpc('publish_item', { p_item: baris.id }))
      return berhasil(petaItem(tayang, foto))
    } catch (error) {
      return gagal('GAGAL_TAYANG', error.message)
    }
  },

  async pesan({ item }) {
    try {
      const row = periksa(await supabase.rpc('create_order', { p_item: item.id }))
      return berhasil({ transaksi: petaTransaksiDariRpc(row), baru: true })
    } catch (error) {
      return gagal('GAGAL_PESAN', error.message)
    }
  },

  async majukan({ transaction }) {
    try {
      const row = periksa(await supabase.rpc('advance_transaction', { p_trx: transaction.id }))
      return berhasil({ ke: row.status })
    } catch (error) {
      return gagal('GAGAL_MAJUKAN', error.message)
    }
  },

  async bayarQR({ transaction }) {
    try {
      const row = periksa(await supabase.rpc('bayar_qr', { p_trx: transaction.id }))
      return berhasil({ statusBayar: row.status_bayar })
    } catch (error) {
      return gagal('GAGAL_BAYAR', error.message)
    }
  },

  async konfirmasiBayarQR({ transaction }) {
    try {
      const row = periksa(
        await supabase.rpc('konfirmasi_bayar_qr', { p_trx: transaction.id })
      )
      return berhasil({ statusBayar: row.status_bayar })
    } catch (error) {
      return gagal('GAGAL_KONFIRMASI_BAYAR', error.message)
    }
  },

  async batal({ transaction, alasan }) {
    try {
      const row = periksa(
        await supabase.rpc('cancel_transaction', {
          p_trx: transaction.id,
          p_alasan: alasan || null,
        })
      )
      return berhasil({ ke: row.status })
    } catch (error) {
      return gagal('GAGAL_BATAL', error.message)
    }
  },

  // Server punya expire_holds lewat cron; di sisi aplikasi cukup tandai
  // yang sudah lewat supaya tampilan langsung berubah.
  async kedaluwarsa(transactions, sekarang = Date.now()) {
    return penahananKedaluwarsa(transactions, sekarang)
  },

  transaksiAktif,
  hitungFotoLengkap,

  async riwayatPesan(threadId, offset, signal) {
    const size = 50
    const rows = periksa(await supabase.from('messages').select('*')
      .eq('thread_id', threadId)
      .order('dibuat_pada', { ascending: false }).order('id', { ascending: false })
      .range(offset, offset + size).abortSignal(signal))
    return { messages: rows.slice(0, size).reverse().map(petaPesan), more: rows.length > size }
  },

  async ambilThread(id) {
    try {
      const row = periksa(await supabase.from('threads').select('*').eq('id', id).single())
      return berhasil(petaThread(row))
    } catch (error) {
      return gagal('GAGAL_CHAT', error.message)
    }
  },

  async tanya({ itemId }) {
    try {
      const row = periksa(await supabase.rpc('start_inquiry', { p_item: itemId }))
      return berhasil(petaThread(row))
    } catch (error) {
      return gagal('GAGAL_CHAT', error.message)
    }
  },

  async kirimPesan({ threadId, teks, userId }) {
    try {
      const row = periksa(
        await supabase
          .from('messages')
          .insert({ thread_id: threadId, sender_id: userId, teks })
          .select()
          .single()
      )
      return berhasil(petaPesan(row))
    } catch (error) {
      return gagal('GAGAL_KIRIM', error.message)
    }
  },

  async tandaiDibaca({ threadId }) {
    try {
      periksa(await supabase.rpc('mark_thread_read', { p_thread: threadId }))
      return berhasil(true)
    } catch (error) {
      return gagal('GAGAL_BACA', error.message)
    }
  },

  // Langganan pesan baru lewat Supabase Realtime. RLS tetap berlaku:
  // pengguna hanya menerima pesan pada thread tempat ia berpartisipasi.
  // Kembalikan fungsi berhenti untuk dipakai pada cleanup useEffect.
  langgananPesan(tangkap, dibaca) {
    const saluran = supabase
      .channel('pesan-masuk')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => tangkap(petaPesan(payload.new))
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'messages' },
        ({ new: row }) => {
          if (row.dibaca) dibaca(row.id)
        }
      )
      .subscribe()
    return () => {
      supabase.removeChannel(saluran)
    }
  },

  async favorit({ itemId, aktif, userId }) {
    try {
      if (aktif) {
        periksa(await supabase.from('favorites').insert({ user_id: userId, item_id: itemId }))
      } else {
        periksa(
          await supabase.from('favorites').delete().eq('user_id', userId).eq('item_id', itemId)
        )
      }
      return berhasil(true)
    } catch (error) {
      return gagal('GAGAL_FAVORIT', error.message)
    }
  },

  async permintaan({ data, userId }) {
    try {
      const row = periksa(
        await supabase
          .from('requests')
          .insert({
            buyer_id: userId,
            nama_barang: data.namaBarang,
            harga_maks: data.hargaMaks,
            catatan: data.catatan || '',
            status: 'terbuka',
          })
          .select()
          .single()
      )
      return berhasil(petaPermintaan(row))
    } catch (error) {
      return gagal('GAGAL_PERMINTAAN', error.message)
    }
  },

  async ubahBarang({ itemId, patch }) {
    const peta = {
      nama: 'nama',
      kategori: 'kategori',
      harga: 'harga',
      hargaBaru: 'harga_baru',
      lamaPakaianBulan: 'lama_pakai_bulan',
      kondisi: 'kondisi',
      deskripsi: 'deskripsi',
      lokasiSerahTerima: 'lokasi_serah_terima',
      donasiOtomatis: 'donasi_otomatis',
    }
    const kolom = {}
    for (const [kunci, nilai] of Object.entries(patch)) {
      if (peta[kunci]) kolom[peta[kunci]] = nilai
    }
    if (Object.keys(kolom).length === 0) return berhasil(true)
    try {
      periksa(await supabase.from('items').update(kolom).eq('id', itemId).select('id').single())
      return berhasil(true)
    } catch (error) {
      return gagal('GAGAL_UBAH', error.message)
    }
  },

  async hapusBarang({ itemId }) {
    try {
      periksa(await supabase.from('items').delete().eq('id', itemId).select('id').single())
      return berhasil(true)
    } catch (error) {
      return gagal('GAGAL_HAPUS', error.message)
    }
  },

  async statusBarang({ itemId, status }) {
    try {
      const row = periksa(
        await supabase.rpc('tandai_status_barang', { p_item: itemId, p_status: status })
      )
      return berhasil(row.status)
    } catch (error) {
      return gagal('GAGAL_STATUS', error.message)
    }
  },

  async ulasan({ review }) {
    try {
      const row = periksa(
        await supabase
          .from('reviews')
          .insert({
            transaction_id: review.transactionId,
            from_user_id: review.fromUserId,
            to_user_id: review.toUserId,
            skor: review.skor,
            komentar: review.komentar || '',
          })
          .select()
          .single()
      )
      return berhasil(petaUlasan(row))
    } catch (error) {
      return gagal('GAGAL_ULASAN', error.message)
    }
  },
}
