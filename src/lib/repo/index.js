// Pintu masuk lapisan data Estafet.
//
// Dua adapter memakai kontrak yang sama, jadi layar tidak perlu tahu data
// berasal dari memori atau dari server:
//   memori   -> data contoh di src/data/dummy.js (tanpa server)
//   supabase -> tabel + RPC di proyek Supabase
//
// Pilihan diambil dari VITE_DATA_SOURCE di .env.local. Semua metode async
// supaya perpindahan adapter tidak mengubah cara komponen memanggilnya.

import {
  periksaPublish,
  periksaPesan,
  periksaMajukan,
  periksaBatal,
  penahananKedaluwarsa,
  transaksiAktif,
  hitungFotoLengkap,
} from './aturan.js'
import { repoSupabase } from './supabase.js'
import { siapSupabase } from '../supabaseClient.js'

export { KODE } from './kode.js'
export { STATUS, SLOT_FOTO } from './aturan.js'

const idBaru = (awalan) =>
  `${awalan}-${Date.now().toString(36)}-${Math.floor(Math.random() * 1000)}`

const berhasil = (data) => ({ ok: true, data })

// Adapter memori: aturan tetap dijalankan sungguhan, tetapi tulisan hanya
// berupa hasil — AppContext yang menyimpan ke state React.
const memori = {
  nama: 'memori',

  async publish(arg) {
    return periksaPublish(arg)
  },
  async pesan(arg) {
    return periksaPesan(arg)
  },
  async majukan(arg) {
    return periksaMajukan(arg)
  },
  async batal(arg) {
    return periksaBatal(arg)
  },
  async bayarQR({ transaction, userId }) {
    if (!transaction || transaction.buyerId !== userId) {
      return { ok: false, pesan: 'Hanya pembeli yang bisa menandai sudah bayar' }
    }
    return berhasil({ statusBayar: 'menunggu' })
  },
  async konfirmasiBayarQR({ transaction, userId }) {
    if (!transaction || transaction.sellerId !== userId) {
      return { ok: false, pesan: 'Hanya penjual yang bisa mengonfirmasi pembayaran' }
    }
    if (transaction.statusBayar !== 'menunggu') {
      return { ok: false, pesan: 'Pembeli belum menandai sudah bayar' }
    }
    return berhasil({ statusBayar: 'lunas' })
  },
  async kedaluwarsa(transactions, sekarang) {
    return penahananKedaluwarsa(transactions, sekarang)
  },
  transaksiAktif,
  hitungFotoLengkap,

  // null berarti "pakai data contoh yang sudah ada di AppContext".
  async muatSemua() {
    return null
  },
  async sesi() {
    return null
  },
  async simpanProfil({ userId, nama, jurusan, angkatan, kampus, avatar, fotoUrl }) {
    if (!userId) {
      return { ok: false, pesan: 'Kamu harus masuk untuk mengubah profil' }
    }
    return berhasil({
      profil: {
        id: userId,
        nama,
        jurusan,
        angkatan,
        kampus,
        avatar,
        fotoUrl: fotoUrl ?? null,
        peran: 'mahasiswa',
      },
    })
  },
  // Mode memori: foto hanya disimpan sebagai URL lokal di browser.
  async unggahFotoProfil({ userId, file }) {
    const BATAS = 2 * 1024 * 1024 // 2 MB
    const TIPE = ['image/jpeg', 'image/png', 'image/webp']
    if (!file) return { ok: false, pesan: 'Belum ada berkas yang dipilih' }
    if (file.size > BATAS) {
      return { ok: false, pesan: 'Ukuran foto maksimal 2 MB' }
    }
    if (!TIPE.includes(file.type)) {
      return { ok: false, pesan: 'Foto harus berformat JPG, PNG, atau WebP' }
    }
    return berhasil({ url: URL.createObjectURL(file) })
  },
  async adminKomisi() {
    return { ok: false, pesan: 'Halaman admin hanya tersedia dalam mode Supabase' }
  },
  // Mode memori memakai profil contoh yang sudah terverifikasi; wizard tidak dipakai.
  async infoVerifikasi() {
    return berhasil({
      status: 'diverifikasi',
      profilLengkap: true,
      fakultas: null,
      nimTerakhir: null,
      ktmPath: null,
      catatan: null,
    })
  },
  async unggahKtm() {
    return berhasil({ path: 'memori/ktm.jpg' })
  },
  async ajukanVerifikasi({ jurusan, angkatan, kampus, fakultas }) {
    return berhasil({
      profil: {
        id: 'u1',
        nama: 'Agus Pratama',
        jurusan,
        angkatan,
        kampus,
        fakultas,
        statusVerifikasi: 'menunggu',
        profilLengkap: true,
        terverifikasi: false,
      },
    })
  },
  async simpanDataKampus({ fakultas, jurusan, angkatan, kampus }) {
    return berhasil({
      profil: {
        id: 'u1',
        nama: 'Agus Pratama',
        jurusan,
        angkatan,
        kampus,
        fakultas,
        statusVerifikasi: 'belum',
        profilLengkap: true,
        terverifikasi: false,
      },
    })
  },
  async tandaiLengkap() {
    return berhasil(true)
  },
  async daftarVerifikasi() {
    return berhasil([])
  },
  async lihatKtm() {
    return berhasil(null)
  },
  async tinjauVerifikasi() {
    return berhasil({ status: 'diverifikasi' })
  },
  async laporkan({ itemId, alasan }) {
    return berhasil({ id: 'laporan-' + Date.now(), itemId, alasan, status: 'baru' })
  },
  async daftarLaporan() {
    return berhasil([])
  },
  async tinjauLaporan() {
    return berhasil({ status: 'ditangani' })
  },
  async daftarNotifikasi() {
    return berhasil([])
  },
  async tandaiNotifikasiDibaca() {
    return berhasil(true)
  },
  langgananNotifikasi() {
    return () => {}
  },
  async tandaiKomisiCair() {
    return { ok: false, pesan: 'Halaman admin hanya tersedia dalam mode Supabase' }
  },
  async batalkanCairKomisi() {
    return { ok: false, pesan: 'Halaman admin hanya tersedia dalam mode Supabase' }
  },
  async daftarBarangReview() {
    return berhasil([])
  },
  async putuskanBarang() {
    return berhasil({ status: 'tersedia' })
  },
  async bukaKasusLaporan() {
    return berhasil({ status: 'ditinjau' })
  },
  async ubahAktifPengguna() {
    return berhasil({ aktif: true })
  },
  async daftarPenggunaAdmin() {
    return berhasil([])
  },
  async daftarAdminLog() {
    return berhasil([])
  },
  async masuk() {
    return berhasil(null)
  },
  async daftar() {
    return berhasil({ user: null, butuhKonfirmasi: false })
  },
  async masukGoogle() {
    return berhasil({ url: null })
  },
  async keluar() {},
  async kirimUlangKonfirmasi() {
    return berhasil(true)
  },

  async tanya({ itemId, userId, sellerId }) {
    return berhasil({
      id: idBaru('th'),
      itemId,
      buyerId: userId,
      sellerId,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    })
  },
  async kirimPesan({ threadId, teks, userId }) {
    return berhasil({
      id: idBaru('msg'),
      threadId,
      senderId: userId,
      teks,
      waktu: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      createdAt: Date.now(),
      dibaca: false,
    })
  },
  async tandaiDibaca() {
    return berhasil(true)
  },
  // Mode memori tidak punya server: tidak ada pesan masuk untuk dilangganan.
  langgananPesan() {
    return () => {}
  },
  async favorit() {
    return berhasil(true)
  },
  async permintaan({ data }) {
    return berhasil({ ...data, id: idBaru('req'), waktu: 'Baru saja' })
  },
  async ubahBarang() {
    return berhasil(true)
  },
  async hapusBarang() {
    return berhasil(true)
  },
  async statusBarang({ status }) {
    return berhasil(status)
  },
  async ulasan({ review }) {
    return berhasil({ ...review, id: idBaru('rev'), waktu: 'Baru saja' })
  },
}

const sumber = import.meta.env?.VITE_DATA_SOURCE === 'supabase' ? 'supabase' : 'memori'

if (sumber === 'supabase' && !siapSupabase) {
  throw new Error(
    'VITE_DATA_SOURCE=supabase tetapi URL/kunci belum diisi. Lihat PANDUAN-SUPABASE.md.'
  )
}

export const repo = sumber === 'supabase' ? repoSupabase : memori
export const namaSumber = sumber
