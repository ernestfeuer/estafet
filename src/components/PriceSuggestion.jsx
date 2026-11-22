import { Sparkles, TriangleAlert, Zap } from 'lucide-react'
import { formatPrice } from '../utils/format.js'
import { isTooCheap, TOO_CHEAP_THRESHOLD } from '../utils/suggestPrice.js'

export default function PriceSuggestion({ suggestion, harga, onUse }) {
  if (!suggestion) return null

  const terlaluMurah = isTooCheap(harga)
  const pakaiCepatLaku = suggestion.fastSale < suggestion.middle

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

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onUse(suggestion.middle)}
          className="btn-dark w-full"
        >
          Pakai harga ini
        </button>
        {pakaiCepatLaku && (
          <button
            type="button"
            onClick={() => onUse(suggestion.fastSale)}
            className="btn-secondary w-full"
          >
            <Zap size={18} strokeWidth={2} />
            Cepat laku {formatPrice(suggestion.fastSale).replace('Rp ', '')}
          </button>
        )}
      </div>

      {terlaluMurah && (
        <p className="mt-3 flex items-start gap-2 rounded-thumb bg-warning-bg p-3 text-caption font-semibold text-warning">
          <TriangleAlert size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
          <span>
            Harga di bawah {formatPrice(TOO_CHEAP_THRESHOLD).replace('Rp ', '')} sering
            membuat pembeli curiga barangnya bermasalah. Naikkan sedikit, atau
            tulis di deskripsi kenapa kamu jual murah.
          </span>
        </p>
      )}
    </div>
  )
}
