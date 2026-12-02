import qrQris from '../assets/qr-payment.webp'
import { formatPrice } from '../utils/format.js'

// QRIS yang ditampilkan adalah berkas contoh milik aplikasi. Estafet belum
// terhubung ke payment gateway: status bayar tetap dicatat manual oleh pembeli
// dan penjual, jadi QR ini tidak boleh dipakai untuk transfer uang sungguhan.
export default function PaymentQr({ harga }) {
  return (
    <div className="rounded-photo border border-border bg-white p-3 text-center">
      <img
        src={qrQris}
        alt="QRIS untuk pembayaran pesanan"
        className="mx-auto h-44 w-44 object-contain"
      />
      <p className="mt-2 text-price text-forest">{formatPrice(harga)}</p>
      <p className="mt-1 text-caption font-semibold text-warning">
        QRIS simulasi — dana tidak benar-benar berpindah
      </p>
      <p className="mt-1 text-caption text-text-muted">
        Pindai saat bertemu dengan penjual, lalu tekan “Saya sudah bayar”.
      </p>
    </div>
  )
}
