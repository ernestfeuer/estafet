// Pintu masuk lapisan data Estafet.
//
// Saat ini datanya ada di memori peramban (src/data/dummy.js) dan aturannya
// dijalankan oleh fungsi murni di aturan.js. Semua komponen memanggil lewat
// `repo`, dan semua metode di sini **async** — sengaja, supaya penggantian ke
// Supabase nanti tidak mengubah satu layar pun.
//
// Adapter yang tersedia:
//   memori    -> aturan.js (dipakai sekarang)
//   supabase  -> belum aktif; lihat PANDUAN-SUPABASE.md langkah 5
//
// Kontrak tiap metode (harus sama untuk semua adapter):
//   await repo.publish({ item, userId })                  -> { ok, data } | { ok:false, kode, pesan }
//   await repo.pesan({ item, transactions, userId })      -> { ok, data: { transaksi, baru } }
//   await repo.majukan({ transaction, userId, sekarang }) -> { ok, data: { ke } }
//   await repo.batal({ transaction, userId })             -> { ok, data: { ke } }
//   await repo.kedaluwarsa(transactions, sekarang)        -> transaksi[]
//
// Nama metode mengikuti nama fungsi SQL di supabase/003_functions.sql:
//   publish     -> publish_item
//   pesan       -> create_order
//   majukan     -> advance_transaction
//   batal       -> cancel_transaction
//   kedaluwarsa -> expire_holds
//
// Catatan untuk adapter Supabase nanti: parameter `transactions` diabaikan
// (server yang memutuskan), dan `item` boleh diganti `itemId` karena server
// membaca barisnya sendiri di dalam transaksi.

import {
  periksaPublish,
  periksaPesan,
  periksaMajukan,
  periksaBatal,
  penahananKedaluwarsa,
  transaksiAktif,
  hitungFotoLengkap,
} from './aturan.js'

export { KODE } from './kode.js'
export { STATUS, SLOT_FOTO } from './aturan.js'

// Adapter memori: aturan murni dibungkus async agar bentuknya sama dengan
// adapter jaringan.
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
  async kedaluwarsa(transactions, sekarang) {
    return penahananKedaluwarsa(transactions, sekarang)
  },
  // Dua pembantu ini murni dan tetap sinkron: dipakai untuk menyusun tampilan,
  // bukan untuk mengubah data.
  transaksiAktif,
  hitungFotoLengkap,
}

// VITE_DATA_SOURCE=supabase dipakai nanti, setelah kunci proyek tersedia.
// Selama belum diisi, aplikasi berjalan penuh di memori.
const sumber = import.meta.env?.VITE_DATA_SOURCE === 'supabase' ? 'supabase' : 'memori'

if (sumber === 'supabase') {
  // Sengaja gagal keras, bukan diam-diam kembali ke memori: data yang
  // tiba-tiba hilang saat sidang lebih buruk daripada pesan galat jelas.
  throw new Error(
    'VITE_DATA_SOURCE=supabase belum tersambung. Lihat PANDUAN-SUPABASE.md.'
  )
}

export const repo = memori
