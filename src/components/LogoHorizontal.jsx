import logoHorizontal from '../assets/estafet-logo-horizontal.webp'

// Logo horizontal hasil desain ulang: ikon tumpukan buku di kiri,
// tulisan Estafet di kanan, latar transparan. Varian warna hijau dipilih
// dari tiga opsi di `brand/New logo/` karena paling terbaca di latar
// terang aplikasi dan paling dekat dengan palet hijau Estafet.
// Tinggi mengikuti prop, lebar menyesuaikan proporsi asli gambar.
export default function LogoHorizontal({ height = 36, className = '' }) {
  return (
    <img
      src={logoHorizontal}
      alt="Estafet"
      style={{ height: `${height}px`, width: 'auto' }}
      className={className}
    />
  )
}
