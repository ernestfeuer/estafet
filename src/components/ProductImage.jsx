import { useState } from 'react'
import ProductIllustration from './ProductIllustration.jsx'

/**
 * Gambar produk: pakai foto asli kalau ada, dan kembali ke ilustrasi SVG
 * kalau fotonya gagal dimuat. Foto unggahan pengguna (form Jual) menang.
 */
export default function ProductImage({ item, className = '' }) {
  const [failed, setFailed] = useState(false)

  if (!item) return null

  if (item.foto && !failed) {
    return (
      <img
        src={item.foto}
        alt={item.nama}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`bg-lime-tint object-cover ${className}`}
      />
    )
  }

  return (
    <ProductIllustration
      id={item.id}
      kategori={item.kategori}
      className={className}
      alt={item.nama}
    />
  )
}
