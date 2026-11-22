// Pintu masuk lapisan data Estafet.
//
// Saat ini datanya ada di memori peramban (src/data/dummy.js) dan aturannya
// dijalankan oleh fungsi murni di aturan.js. Semua komponen sudah memanggil
// lewat `repo`, jadi menambah server nanti tidak mengubah satu pun layar:
//
//   src/lib/repo/memori.js    -> dipakai sekarang (lewat aturan.js)
//   src/lib/repo/supabase.js  -> nanti: repo.pesan() memanggil rpc('create_order')
//
// Kontrak tiap metode (harus sama untuk kedua adapter):
//   repo.publish({ item, userId })                 -> { ok, data | kode, pesan }
//   repo.pesan({ item, transactions, userId })     -> { ok, data: { transaksi, baru } }
//   repo.majukan({ transaction, userId, sekarang })-> { ok, data: { ke } }
//   repo.batal({ transaction, userId })            -> { ok, data: { ke } }
//   repo.kedaluwarsa(transactions, sekarang)       -> transaksi[]
//   repo.transaksiAktif(transactions, itemId)      -> transaksi | null
//
// Nama metode mengikuti nama fungsi SQL di supabase/003_functions.sql.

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

export const repo = {
  publish: periksaPublish,
  pesan: periksaPesan,
  majukan: periksaMajukan,
  batal: periksaBatal,
  kedaluwarsa: penahananKedaluwarsa,
  transaksiAktif,
  hitungFotoLengkap,
}
