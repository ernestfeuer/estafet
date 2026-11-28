import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { formatPrice } from '../utils/format.js'

// QR ini hanya membawa detail pesanan. Ini bukan QRIS dan tidak bisa
// menerima uang; label simulasi sengaja ditampilkan di layar.
export default function PaymentQr({ teks, harga }) {
  const [gambar, setGambar] = useState('')

  useEffect(() => {
    let aktif = true
    QRCode.toDataURL(teks, {
      width: 220,
      margin: 1,
      color: { dark: '#14301A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (aktif) setGambar(url)
      })
      .catch(() => {
        if (aktif) setGambar('')
      })
    return () => {
      aktif = false
    }
  }, [teks])

  return (
    <div className="rounded-photo border border-border bg-white p-3 text-center">
      {gambar ? (
        <img
          src={gambar}
          alt="Kode QR simulasi untuk pembayaran pesanan"
          className="mx-auto h-40 w-40"
        />
      ) : (
        <div className="mx-auto flex h-40 w-40 items-center justify-center bg-cream text-caption text-text-muted">
          Menyiapkan QR…
        </div>
      )}
      <p className="mt-2 text-price text-forest">{formatPrice(harga)}</p>
      <p className="mt-1 text-caption font-semibold text-warning">
        Simulasi — dana tidak benar-benar berpindah
      </p>
      <p className="mt-1 text-caption text-text-muted">
        Tunjukkan QR ke penjual saat bertemu.
      </p>
    </div>
  )
}
