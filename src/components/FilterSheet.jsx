import { CONDITIONS } from '../data/dummy.js'
import Sheet from './Sheet.jsx'

const DISTANCE_OPTIONS = [
  { value: 0, label: 'Semua jarak' },
  { value: 500, label: 'Maksimal 500 m' },
  { value: 1000, label: 'Maksimal 1 km' },
  { value: 2000, label: 'Maksimal 2 km' },
]

const SORT_OPTIONS = [
  { value: 'terbaru', label: 'Paling baru' },
  { value: 'terendah', label: 'Harga terendah' },
  { value: 'tertinggi', label: 'Harga tertinggi' },
]

export default function FilterSheet({ open, onClose, filter, onChange, onReset, onApply }) {
  const isActiveChip = (active) => (active ? 'chip-active' : 'chip-idle')

  return (
    <Sheet open={open} title="Filter barang" onClose={onClose}>
      <div className="space-y-5">
        <section>
          <p className="label">Jarak dari kampus</p>
          <div className="flex flex-wrap gap-2">
            {DISTANCE_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter.jarakM === option.value}
                onClick={() => onChange({ ...filter, jarakM: option.value })}
                className={`chip ${isActiveChip(filter.jarakM === option.value)}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <p className="label">Urutkan berdasarkan</p>
          <div className="flex flex-wrap gap-2">
            {SORT_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={filter.urutan === option.value}
                onClick={() => onChange({ ...filter, urutan: option.value })}
                className={`chip ${isActiveChip(filter.urutan === option.value)}`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </section>

        <section>
          <p className="label">Kondisi</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={filter.kondisi === ''}
              onClick={() => onChange({ ...filter, kondisi: '' })}
              className={`chip ${isActiveChip(filter.kondisi === '')}`}
            >
              Semua kondisi
            </button>
            {CONDITIONS.map((kondisi) => (
              <button
                key={kondisi}
                type="button"
                aria-pressed={filter.kondisi === kondisi}
                onClick={() => onChange({ ...filter, kondisi })}
                className={`chip ${isActiveChip(filter.kondisi === kondisi)}`}
              >
                {kondisi}
              </button>
            ))}
          </div>
        </section>

        <div className="flex gap-3 pt-1">
          <button type="button" onClick={onReset} className="btn-secondary flex-1">
            Reset
          </button>
          <button type="button" onClick={onApply} className="btn-primary flex-1">
            Lihat hasil
          </button>
        </div>
      </div>
    </Sheet>
  )
}
