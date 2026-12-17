import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export default function Sheet({ open, title, onClose, children, footer, wide = false }) {
  const heading = useId()
  const panel = useRef(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    const root = document.getElementById('root')
    const overflow = document.body.style.overflow
    root.inert = true
    document.body.style.overflow = 'hidden'
    panel.current.focus({ preventScroll: true })
    return () => {
      root.inert = false
      document.body.style.overflow = overflow
      previous?.focus({ preventScroll: true })
    }
  }, [open])

  // Tombol sementara (misalnya Coba lagi) bisa hilang saat masih fokus.
  useEffect(() => {
    if (!open) return
    const pulihkan = (event) => {
      if (event.target !== document.body) return
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') panel.current?.focus({ preventScroll: true })
    }
    document.addEventListener('keydown', pulihkan)
    return () => document.removeEventListener('keydown', pulihkan)
  }, [open, onClose])

  if (!open) return null

  function onKeyDown(event) {
    if (event.key === 'Escape') onClose()
    if (event.key !== 'Tab') return
    const controls = [...panel.current.querySelectorAll('button, a[href], input, textarea, select')]
      .filter((el) => !el.disabled && el.getClientRects().length)
    const first = controls[0]
    const last = controls.at(-1)
    if (event.shiftKey && [first, panel.current].includes(document.activeElement)) {
      event.preventDefault()
      last?.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first?.focus()
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-40 flex items-end justify-center md:items-center md:p-6">
      <div className="absolute inset-0 bg-forest/40" onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={heading}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className={`animate-slide-up relative flex max-h-[90dvh] w-full flex-col rounded-t-banner bg-surface shadow-float outline-none md:rounded-banner ${
          wide ? 'max-w-[820px]' : 'max-w-[480px] lg:max-w-[520px]'
        }`}
      >
        <div className="flex shrink-0 items-center justify-between gap-2 px-4 pb-2 pt-3 sm:px-6 sm:pt-4">
          <h2 id={heading} className="min-w-0 text-section text-forest">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Tutup"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-cream text-text-muted hover:bg-lime-tint hover:text-forest">
            <X size={20} />
          </button>
        </div>
        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 sm:px-6 ${footer ? 'pb-3' : 'pb-6'}`}>
          {children}
        </div>
        {footer && <div className="shrink-0 border-t border-border p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:px-5">{footer}</div>}
      </div>
    </div>,
    document.body
  )
}
