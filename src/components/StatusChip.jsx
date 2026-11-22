import { Check } from 'lucide-react'

// Warna chip status sesuai DESIGN v2 bagian 6.
const STATUS_STYLES = {
  tersedia: { label: 'Tersedia', bg: '#EAF4D3', color: '#14301A' },
  dipesan: { label: 'Dipesan', bg: '#14301A', color: '#FFFFFF' },
  terjual: { label: 'Terjual', bg: '#14301A', color: '#FFFFFF' },
  didonasikan: { label: 'Didonasikan', bg: '#14301A', color: '#A4CF3A' },
  Kesepakatan: { label: 'Kesepakatan', bg: '#EAF4D3', color: '#14301A' },
  Bertemu: { label: 'Bertemu', bg: '#FFF3C4', color: '#6B4E00' },
  Diserahkan: { label: 'Menunggu konfirmasi', bg: '#FFF3C4', color: '#6B4E00' },
  Selesai: { label: 'Selesai', bg: '#E3F3C6', color: '#25611E', icon: true },
  Dibatalkan: { label: 'Dibatalkan', bg: '#FDE8E6', color: '#B42318' },
  Didonasikan: { label: 'Didonasikan', bg: '#14301A', color: '#A4CF3A' },
}

const FALLBACK = { label: '', bg: '#EAF4D3', color: '#14301A' }

export default function StatusChip({ status, className = '' }) {
  const style = STATUS_STYLES[status] || { ...FALLBACK, label: status }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-chip px-2.5 py-1 text-caption font-semibold ${className}`}
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {style.icon && <Check size={12} strokeWidth={3} />}
      {style.label}
    </span>
  )
}
