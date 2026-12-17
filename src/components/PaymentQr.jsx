import qrQris from '../assets/qr-payment.webp'
import { formatPrice } from '../utils/format.js'

// QRIS yang ditampilkan adalah berkas contoh milik aplikasi. Estafet belum
// terhubung ke payment gateway: status bayar tetap dicatat manual oleh pembeli
// dan penjual, jadi QR ini tidak boleh dipakai untuk transfer uang sungguhan.
export default function PaymentQr({ harga }) {
  return (
    <div className="text-body text-forest">
      <p>Simulasi {formatPrice(harga)}. Tidak ada transfer dana.</p>
      <details className="mt-1">
        <summary className="cursor-pointer py-2 text-caption font-semibold">Lihat contoh QRIS</summary>
        <p className="text-caption text-warning">Contoh saja. Jangan pindai untuk membayar.</p>
        <img src={qrQris} alt="Contoh QRIS simulasi" className="mx-auto mt-2 h-44 w-44 object-contain" />
      </details>
    </div>
  )
}
