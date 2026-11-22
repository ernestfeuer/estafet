import { X } from 'lucide-react'

export default function Sheet({ open, title, onClose, children }) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center lg:items-center lg:p-6">
      <div
        className="absolute inset-0 bg-forest/40"
        onClick={onClose}
        aria-hidden="true"
      />
      {/*
        max-h 85vh + isi yang bisa digulir: pada layar pendek (HP lanskap)
        judul dan tombol tutup tetap terlihat, tidak terpotong ke atas layar.
        Di desktop panel jadi modal di tengah, bukan lagi menempel ke bawah.
      */}
      <div className="animate-slide-up relative flex max-h-[85vh] w-full max-w-[480px] flex-col rounded-t-banner bg-surface shadow-float lg:max-h-[80vh] lg:max-w-[520px] lg:rounded-banner">
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-3 pt-4">
          <h2 className="text-section text-forest">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip text-text-muted transition-colors duration-150 hover:bg-lime-tint hover:text-forest"
          >
            <X size={20} strokeWidth={2} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">{children}</div>
      </div>
    </div>
  )
}
