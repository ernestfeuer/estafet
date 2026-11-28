// Kode kegagalan aturan bisnis Estafet.
// Satu kode = satu sebab. Dipakai bersama oleh lapisan data di aplikasi
// (src/lib/repo) dan dicerminkan oleh pesan `raise exception` di
// supabase/003_functions.sql, supaya pesan yang dilihat pengguna sama
// baik data berasal dari memori maupun dari server.

export const KODE = {
  BARANG_TIDAK_ADA: 'BARANG_TIDAK_ADA',
  BARANG_TIDAK_TERSEDIA: 'BARANG_TIDAK_TERSEDIA',
  BARANG_SENDIRI: 'BARANG_SENDIRI',
  SUDAH_DIPESAN: 'SUDAH_DIPESAN',
  SUDAH_TAYANG: 'SUDAH_TAYANG',
  BUKTI_KURANG: 'BUKTI_KURANG',
  FOTO_KURANG: 'FOTO_KURANG',
  BUKAN_PEMILIK: 'BUKAN_PEMILIK',
  BUKAN_PIHAK: 'BUKAN_PIHAK',
  HANYA_PENJUAL: 'HANYA_PENJUAL',
  HANYA_PEMBELI: 'HANYA_PEMBELI',
  PENAHANAN_HABIS: 'PENAHANAN_HABIS',
  STATUS_TIDAK_SAH: 'STATUS_TIDAK_SAH',
  SUDAH_SELESAI: 'SUDAH_SELESAI',
  SUDAH_DISERAHKAN: 'SUDAH_DISERAHKAN',
  TRANSAKSI_TIDAK_ADA: 'TRANSAKSI_TIDAK_ADA',
  BAYAR_BELUM: 'BAYAR_BELUM',
}

// Pesan sengaja ditulis sebagai kalimat yang bisa langsung ditampilkan.
const PESAN = {
  [KODE.BARANG_TIDAK_ADA]: 'Barang tidak ditemukan',
  [KODE.BARANG_TIDAK_TERSEDIA]: 'Barang ini sedang tidak tersedia',
  [KODE.BARANG_SENDIRI]: 'Ini barangmu sendiri',
  [KODE.SUDAH_DIPESAN]: 'Barang ini sedang dipesan pembeli lain',
  [KODE.SUDAH_TAYANG]: 'Barang sudah pernah ditayangkan',
  [KODE.BUKTI_KURANG]: 'Pengakuan kondisi belum lengkap',
  [KODE.FOTO_KURANG]: 'Butuh 3 foto: depan, detail, dan kekurangan',
  [KODE.BUKAN_PEMILIK]: 'Hanya pemilik barang yang boleh menayangkan',
  [KODE.BUKAN_PIHAK]: 'Bukan peserta transaksi ini',
  [KODE.HANYA_PENJUAL]: 'Hanya penjual yang menandai barang diserahkan',
  [KODE.HANYA_PEMBELI]: 'Hanya pembeli yang mengonfirmasi barang diterima',
  [KODE.PENAHANAN_HABIS]: 'Penahanan 24 jam sudah berakhir',
  [KODE.STATUS_TIDAK_SAH]: 'Status transaksi tidak bisa dimajukan lagi',
  [KODE.SUDAH_SELESAI]: 'Transaksi ini sudah selesai',
  [KODE.SUDAH_DISERAHKAN]:
    'Barang sudah diserahkan; selesaikan lewat konfirmasi pembeli',
  [KODE.TRANSAKSI_TIDAK_ADA]: 'Transaksi tidak ditemukan',
  [KODE.BAYAR_BELUM]: 'Pembayaran QR belum dikonfirmasi penjual',
}

export function pesanUntuk(kode) {
  return PESAN[kode] || 'Permintaan tidak bisa diproses'
}
