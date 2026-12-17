import { Link } from 'react-router-dom'
import { Heart, MapPin } from 'lucide-react'
import ProductImage from './ProductImage.jsx'
import StatusChip from './StatusChip.jsx'
import { formatPrice, formatDistance } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

// Barang yang sudah dipesan atau tidak lagi tersedia dibuat pudar.
const FADED = ['dipesan', 'terjual', 'didonasikan']

export default function ItemCard({ item }) {
  const { favorites, toggleFavorite } = useApp()
  const isFavorite = favorites.includes(item.id)
  const isFaded = FADED.includes(item.status)

  return (
    <article
      className="group relative flex min-w-0 flex-col"
    >
      <div className="relative aspect-square overflow-hidden rounded-card border border-border bg-surface">
        <ProductImage
          item={item}
          className={`h-full w-full !bg-surface !object-contain p-1 transition-transform duration-200 motion-safe:group-hover:scale-[1.03] ${isFaded ? 'opacity-50' : ''}`}
        />

        {item.status !== 'tersedia' && (
          <span className="absolute bottom-2 left-2">
            <StatusChip status={item.status} />
          </span>
        )}

        {/* Area sentuh 44 px, lingkaran putihnya tetap 32 px */}
        <button
          type="button"
          onClick={() => toggleFavorite(item.id)}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
          className="absolute z-10 right-0.5 top-0.5 flex h-11 w-11 items-center justify-center transition-transform duration-150 active:scale-90"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-chip bg-surface shadow-float">
            <Heart
              size={16}
              strokeWidth={2}
              className={isFavorite ? 'fill-danger text-danger' : 'text-forest'}
            />
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col px-0.5 pt-2.5">
        <div className="mb-1 flex flex-wrap items-center gap-x-1.5 text-caption text-text-muted">
          <span>{item.kategori}</span>
          <span aria-hidden="true">·</span>
          <span>{item.kondisi}</span>
        </div>
        <h3 className="text-card leading-snug text-forest hover:underline">
          <Link to={`/barang/${item.id}`} className="line-clamp-2 break-words after:absolute after:inset-0 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-forest">
            {item.nama}
          </Link>
        </h3>

        <p className="mt-auto break-words pt-1 text-price text-forest">{formatPrice(item.harga)}</p>

        <p className="mt-1 flex items-center gap-1 text-caption text-text-muted">
          <MapPin className="shrink-0" size={13} strokeWidth={2} />
          {formatDistance(item.jarakM)} dari kampus
        </p>
      </div>
    </article>
  )
}
