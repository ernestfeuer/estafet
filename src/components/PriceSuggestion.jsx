import { Sparkles } from 'lucide-react'
import { formatPrice } from '../utils/format.js'

export default function PriceSuggestion({ suggestion, onUse }) {
  if (!suggestion) return null

  return (
    <div className="animate-fade-down mt-2 rounded-photo bg-lime-tint p-4">
      <div className="flex items-start gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-chip bg-lime text-forest">
          <Sparkles size={16} strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <p className="text-body font-bold text-forest">
            Harga disarankan: {formatPrice(suggestion.min)} -{' '}
            {formatPrice(suggestion.max).replace('Rp ', '')}
          </p>
          <p className="mt-1 text-caption text-text-muted">
            Dihitung dari harga baru, lama pemakaian, dan kondisi barangmu.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onUse(suggestion.middle)}
        className="btn-dark mt-3 w-full"
      >
        Pakai harga ini
      </button>
    </div>
  )
}
