// Pembayaran QR di Estafet adalah simulasi. Tidak ada dana yang berpindah
// dan QR ini bukan QRIS resmi.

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

export function teksQr(transaksi, item, harga) {
  const nama = String(item?.nama || 'Barang').replace(/[|]/g, ' ')
  return ['ESTAFET-DEMO', transaksi?.id || '-', nama, String(harga || 0), 'QR-SIMULASI'].join('|')
}
