import { useState } from 'react'
import { ChevronLeft, ChevronRight, Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import ProductImage from './ProductImage.jsx'
import Sheet from './Sheet.jsx'
import StatusChip from './StatusChip.jsx'

export default function ProductGallery({ item }) {
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const [zoom, setZoom] = useState(false)
  const [failed, setFailed] = useState([])
  const photos = item.buktiKondisi?.foto || {}
  const slides = [
    { label: 'Depan', src: photos.depan || item.foto },
    { label: 'Detail', src: photos.detail },
    { label: 'Kekurangan', src: photos.cacat },
  ].filter(({ src }, i, all) => src && !failed.includes(src) && all.findIndex((p) => p.src === src) === i)
  const current = slides[index] || slides[0]

  function select(next) {
    setIndex((next + slides.length) % slides.length)
    setZoom(false)
  }

  function unavailable(src) {
    setFailed((list) => [...list, src])
    setIndex(0)
    setZoom(false)
    if (slides.length <= 1) setOpen(false)
  }

  return (
    <section aria-label="Galeri barang">
      <div className="relative overflow-hidden rounded-banner bg-lime-tint">
        {current ? (
          <button type="button" aria-label={`Perbesar foto ${current.label}`} onClick={() => setOpen(true)}
            className="group block aspect-square w-full cursor-zoom-in bg-surface">
            <img src={current.src} alt={`${item.nama} · ${current.label}`} onError={() => unavailable(current.src)}
              className="h-full w-full object-contain" />
            <span className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-chip bg-surface text-forest shadow-float group-hover:bg-lime-tint">
              <Maximize2 size={19} />
            </span>
          </button>
        ) : (
          <ProductImage item={{ ...item, foto: null }} className="aspect-square w-full" />
        )}
        <div className="pointer-events-none absolute left-3 top-3 flex gap-2">
          <StatusChip status={item.status} />
          <span className="rounded-chip bg-surface px-2.5 py-1 text-caption font-semibold">{item.kondisi}</span>
        </div>
      </div>
      {slides.length > 1 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {slides.map(({ src, label }, i) => (
            <button type="button" key={src} onClick={() => select(i)} aria-pressed={i === index}
              className="min-w-0 text-caption font-semibold text-text-muted aria-pressed:text-forest">
              <img src={src} alt="" onError={() => unavailable(src)}
                className={`mb-1 aspect-[4/3] w-full rounded-photo object-cover ${i === index ? 'outline outline-2 outline-forest' : ''}`} />
              {label}
            </button>
          ))}
        </div>
      )}
      {failed.length > 0 && <p role="status" className="mt-2 text-caption text-text-muted">Ada foto yang gagal dimuat.</p>}
      <Sheet wide open={open} title={`${current?.label} · ${index + 1} dari ${slides.length}`}
        onClose={() => { setOpen(false); setZoom(false) }}
        footer={
          <div className="flex items-center justify-center gap-4">
            {slides.length > 1 && <button aria-label="Foto sebelumnya" className="icon-circle" onClick={() => select(index - 1)}><ChevronLeft /></button>}
            <button className="btn-dark" onClick={() => setZoom(!zoom)}>
              {zoom ? <ZoomOut size={18} /> : <ZoomIn size={18} />}
              {zoom ? 'Ukuran penuh' : 'Zoom 2×'}
            </button>
            {slides.length > 1 && <button aria-label="Foto berikutnya" className="icon-circle" onClick={() => select(index + 1)}><ChevronRight /></button>}
          </div>
        }>
        {current && (
          <div key={current.src} className="h-[min(60dvh,680px)] overflow-auto rounded-photo bg-cream">
            <img src={current.src} alt={`${item.nama} · ${current.label}`}
              className={`max-w-none object-contain ${zoom ? 'h-[200%] w-[200%]' : 'h-full w-full'}`} />
          </div>
        )}
      </Sheet>
    </section>
  )
}
