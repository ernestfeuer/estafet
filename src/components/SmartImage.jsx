import { useState } from 'react'
import { ImageIcon } from 'lucide-react'
import AvatarArt from './AvatarArt.jsx'

function initialsOf(text) {
  const words = (text || '').trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''
  return words
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

/**
 * Avatar pengguna.
 * - `avatar` berisi nama ilustrasi lanskap (gunung/pantai/hutan/bukit/senja),
 *   dipakai untuk semua pengguna prototipe ini supaya tidak memakai foto manusia.
 * - Kalau suatu saat ada foto unggahan (`src`) dan gagal dimuat, tampilkan
 *   inisial nama agar tidak muncul ikon gambar rusak.
 */
export default function SmartImage({
  src,
  avatar,
  alt = '',
  className = '',
  iconSize = 24,
  textClass = 'text-body',
}) {
  const [failed, setFailed] = useState(false)
  const initials = initialsOf(alt)

  // Foto unggahan utama; ilustrasi avatar hanya cadangan.
  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={`bg-lime-tint object-cover ${className}`}
      />
    )
  }

  if (avatar) {
    return <AvatarArt scene={avatar} label={alt} className={className} />
  }

  // Tanpa foto atau foto gagal dimuat: inisial nama, lalu ikon gambar.
  if (initials) {
    return (
      <div
        className={`flex items-center justify-center bg-lime-tint font-bold text-forest ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className={textClass}>{initials}</span>
      </div>
    )
  }

  return (
    <div
      className={`flex items-center justify-center bg-lime-tint ${className}`}
      role="img"
      aria-label={alt}
    >
      <ImageIcon size={iconSize} className="text-forest" strokeWidth={2} />
    </div>
  )
}
