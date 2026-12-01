// Pembayaran QRIS di Estafet adalah simulasi. Gambar QRIS contoh ditampilkan
// di aplikasi, tetapi tidak ada payment gateway: dana tidak berpindah lewat
// Estafet dan status bayar dicatat manual oleh pembeli lalu penjual.

export const KOMISI_SIMULASI = 0.05

export const LABEL_STATUS_BAYAR = {
  belum: 'Belum dibayar',
  menunggu: 'Menunggu konfirmasi penjual',
  lunas: 'Pembayaran dikonfirmasi',
}

export function statusBayar(transaksi) {
  return transaksi?.statusBayar || 'belum'
}

export function labelBayar(transaksi) {
  return LABEL_STATUS_BAYAR[statusBayar(transaksi)] || LABEL_STATUS_BAYAR.belum
}

export function terimaPenjual(harga) {
  return Math.round(Number(harga || 0) * (1 - KOMISI_SIMULASI))
}
