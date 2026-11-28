// Aturan bisnis Estafet sebagai fungsi murni.
//
// Ditulis sekali, dipakai dua tempat:
//   1. aplikasi (lewat src/lib/repo/index.js) — supaya layar dan data
//      memakai aturan yang sama;
//   2. uji Node (tools/smoke/uji-aturan.cjs) — tanpa peramban, tanpa React.
//
// Nama dan urutan pemeriksaan sengaja mengikuti supabase/003_functions.sql:
// publish_item, create_order, advance_transaction, cancel_transaction,
// expire_holds. Kalau salah satu berubah, yang lain harus ikut berubah.
//
// Semua fungsi menerima data apa adanya dan mengembalikan
//   { ok: true, data }  atau  { ok: false, kode, pesan }
// Tidak ada yang menyentuh React, localStorage, atau jaringan.

import { KODE, pesanUntuk } from './kode.js'

export const STATUS = {
  KESEPAKATAN: 'Kesepakatan',
  BERTEMU: 'Bertemu',
  DISERAHKAN: 'Diserahkan',
  SELESAI: 'Selesai',
  DIBATALKAN: 'Dibatalkan',
}

// Tiga sudut foto yang wajib ada sebelum barang boleh tayang.
export const SLOT_FOTO = ['depan', 'detail', 'cacat']

const ok = (data) => ({ ok: true, data })
const tolak = (kode) => ({ ok: false, kode, pesan: pesanUntuk(kode) })

export function hitungFotoLengkap(foto) {
  if (!foto) return 0
  return SLOT_FOTO.filter((slot) => Boolean(foto[slot])).length
}

// Transaksi yang masih berjalan untuk satu barang. 'Dibatalkan' dan
// 'Selesai' tidak dihitung, karena barangnya boleh ditawarkan lagi.
export function transaksiAktif(transactions, itemId) {
  return (
    transactions.find(
      (t) =>
        t.itemId === itemId &&
        t.status !== STATUS.DIBATALKAN &&
        t.status !== STATUS.SELESAI
    ) || null
  )
}

// setara publish_item(): draft -> tersedia, hanya bila bukti kondisi lengkap.
export function periksaPublish({ item, userId }) {
  if (!item) return tolak(KODE.BARANG_TIDAK_ADA)
  if (item.sellerId !== userId) return tolak(KODE.BUKAN_PEMILIK)
  if (item.status && item.status !== 'draft') return tolak(KODE.SUDAH_TAYANG)

  const bukti = item.buktiKondisi || {}
  const checklist = bukti.checklist || {}
  if (!bukti.kekurangan) return tolak(KODE.BUKTI_KURANG)
  if (checklist.fungsiNormal === undefined || checklist.fungsiNormal === null) {
    return tolak(KODE.BUKTI_KURANG)
  }
  if (checklist.lengkap === undefined || checklist.lengkap === null) {
    return tolak(KODE.BUKTI_KURANG)
  }
  if (hitungFotoLengkap(bukti.foto) < SLOT_FOTO.length) {
    return tolak(KODE.FOTO_KURANG)
  }

  return ok({ ...item, status: 'tersedia' })
}

// setara create_order(): menahan barang 24 jam, satu transaksi aktif per barang.
// Mengembalikan { transaksi, baru } — `baru: false` berarti pembeli yang sama
// menekan "Pesan" lagi, dan itu tidak boleh membuat transaksi kedua.
export function periksaPesan({ item, transactions = [], userId }) {
  if (!item) return tolak(KODE.BARANG_TIDAK_ADA)
  if (item.sellerId === userId) return tolak(KODE.BARANG_SENDIRI)

  const aktif = transaksiAktif(transactions, item.id)
  if (aktif) {
    if (aktif.buyerId === userId) return ok({ transaksi: aktif, baru: false })
    return tolak(KODE.SUDAH_DIPESAN)
  }

  if (item.status !== 'tersedia') return tolak(KODE.BARANG_TIDAK_TERSEDIA)
  return ok({ transaksi: null, baru: true })
}

// setara advance_transaction(): peran menentukan langkah berikutnya.
//   Kesepakatan -> Bertemu     : pembeli atau penjual
//   Bertemu     -> Diserahkan  : hanya penjual
//   Diserahkan  -> Selesai     : hanya pembeli
export function periksaMajukan({ transaction, userId, sekarang = Date.now() }) {
  if (!transaction) return tolak(KODE.TRANSAKSI_TIDAK_ADA)

  const { buyerId, sellerId, status } = transaction
  if (userId !== buyerId && userId !== sellerId) return tolak(KODE.BUKAN_PIHAK)

  if (status === STATUS.KESEPAKATAN) {
    // Transaksi lama tidak punya kolom ini; dianggap lunas agar alur lama
    // tetap berjalan. Transaksi baru selalu memulai dengan 'belum'.
    if (transaction.statusBayar && transaction.statusBayar !== 'lunas') {
      return tolak(KODE.BAYAR_BELUM)
    }
    if (transaction.holdExpiresAt && transaction.holdExpiresAt < sekarang) {
      return tolak(KODE.PENAHANAN_HABIS)
    }
    return ok({ ke: STATUS.BERTEMU })
  }
  if (status === STATUS.BERTEMU) {
    if (userId !== sellerId) return tolak(KODE.HANYA_PENJUAL)
    return ok({ ke: STATUS.DISERAHKAN })
  }
  if (status === STATUS.DISERAHKAN) {
    if (userId !== buyerId) return tolak(KODE.HANYA_PEMBELI)
    return ok({ ke: STATUS.SELESAI })
  }
  return tolak(KODE.STATUS_TIDAK_SAH)
}

// setara cancel_transaction(): setelah barang diserahkan, batal tidak boleh sepihak.
export function periksaBatal({ transaction, userId }) {
  if (!transaction) return tolak(KODE.TRANSAKSI_TIDAK_ADA)

  const { buyerId, sellerId, status } = transaction
  if (userId !== buyerId && userId !== sellerId) return tolak(KODE.BUKAN_PIHAK)
  if (status === STATUS.SELESAI || status === STATUS.DIBATALKAN) {
    return tolak(KODE.SUDAH_SELESAI)
  }
  if (status === STATUS.DISERAHKAN) return tolak(KODE.SUDAH_DISERAHKAN)

  return ok({ ke: STATUS.DIBATALKAN })
}

// setara expire_holds(): penahanan yang lewat 24 jam tanpa kabar.
export function penahananKedaluwarsa(transactions = [], sekarang = Date.now()) {
  return transactions.filter(
    (t) =>
      t.status === STATUS.KESEPAKATAN &&
      Boolean(t.holdExpiresAt) &&
      t.holdExpiresAt <= sekarang
  )
}
