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
      className="card relative min-w-0 p-1.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-forest/25 lg:p-2"
    >
      <div className="relative aspect-square overflow-hidden rounded-photo bg-lime-tint">
        <ProductImage
          item={item}
          className={`h-full w-full ${isFaded ? 'opacity-50' : ''}`}
        />

        {item.status !== 'tersedia' && (
          <span className="absolute left-2 top-2">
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

        <span className="absolute bottom-2 left-2 rounded-chip bg-surface px-2 py-0.5 text-caption font-semibold text-forest">
          {item.kategori}
        </span>
      </div>

      <div className="px-2 pb-2 pt-2.5">
        <h3 className="min-h-[40px] text-card leading-snug text-forest">
          <Link to={`/barang/${item.id}`} className="line-clamp-2 break-words after:absolute after:inset-0 after:rounded-card focus-visible:after:ring-2 focus-visible:after:ring-forest">
            {item.nama}
          </Link>
        </h3>

        <p className="mt-1 text-price text-forest">{formatPrice(item.harga)}</p>

        <p className="mt-1.5 inline-flex items-center gap-1 text-caption text-text-muted">
          <MapPin size={13} strokeWidth={2} />
          {formatDistance(item.jarakM)} dari kampus
        </p>

        <span className="mt-2 flex w-fit rounded-chip bg-lime-tint px-2.5 py-1 text-caption font-semibold text-forest">
          {item.kondisi}
        </span>
      </div>
    </article>
  )
}
