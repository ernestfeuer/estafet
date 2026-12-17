import { useEffect, useRef, useState } from 'react'
// Aset sudah dikecilkan lewat scripts/optimasi-aset.mjs: poster 480x600 WebP
// (dari 1080x1350 PNG) supaya muatan awal di ponsel tidak berat.
import samping4 from '../assets/banner-samping-4.webp'
import samping3 from '../assets/banner-samping-3.webp'
import tengah from '../assets/banner-tengah.webp'
import samping1 from '../assets/banner-samping-1.webp'
import samping2 from '../assets/banner-samping-2.webp'

// Urutan mengikuti rujukan: dua poster di kiri, banner lebar di tengah,
// lalu dua poster di kanan. Semua bisa digeser horizontal; di desktop
// kelima kartu masih muat sehingga posisi awal terlihat seperti rujukan.
// Rasio tiap kotak mengikuti rasio asli aset (poster 0.8, tengah 2.306)
// supaya object-contain tidak memotong gambar dan tidak menyisakan ruang kosong.
const BANNER = [
  {
    src: samping4,
    alt: 'Platform pilihan preloved anak kost',
  },
  {
    src: samping3,
    alt: 'Cari barang kos atau mau jual barang dengan cepat',
  },
  {
    src: tengah,
    alt: 'Giliranmu segera tiba — jual barang kuliahmu di Estafet',
    utama: true,
  },
  {
    src: samping1,
    alt: 'Ada cerita di balik barang-barang ini',
  },
  {
    src: samping2,
    alt: 'Tenang, kan ada Estafet',
  },
]

export default function BannerCarousel() {
  const trackRef = useRef(null)
  const seretRef = useRef({ aktif: false, x: 0, awal: 0 })
  const [menyeret, setMenyeret] = useState(false)

  // Posisi awal: banner tengah berada di tengah area tampil. Kalau semua
  // kartu muat, margin auto pada daftar sudah melakukan ini secara alami.
  useEffect(() => {
    const track = trackRef.current
    const utama = track?.querySelector('[data-utama="true"]')
    if (!track || !utama) return

    const pusatkan = () => {
      const trackRect = track.getBoundingClientRect()
      const utamaRect = utama.getBoundingClientRect()
      const target =
        track.scrollLeft +
        (utamaRect.left - trackRect.left) -
        (trackRect.width - utamaRect.width) / 2
      track.scrollLeft = Math.max(0, target)
    }

    pusatkan()
    window.addEventListener('resize', pusatkan)
    return () => window.removeEventListener('resize', pusatkan)
  }, [])

  const mulaiSeret = (event) => {
    // Sentuhan sudah ditangani browser lewat overflow-x + snap.
    if (event.pointerType !== 'mouse') return
    const track = trackRef.current
    if (!track) return
    seretRef.current = { aktif: true, x: event.clientX, awal: track.scrollLeft }
    setMenyeret(true)
    track.setPointerCapture?.(event.pointerId)
  }

  const sedangSeret = (event) => {
    if (!seretRef.current.aktif) return
    event.preventDefault()
    const track = trackRef.current
    if (!track) return
    track.scrollLeft = seretRef.current.awal - (event.clientX - seretRef.current.x)
  }

  const akhirSeret = (event) => {
    if (!seretRef.current.aktif) return
    seretRef.current.aktif = false
    setMenyeret(false)
    trackRef.current?.releasePointerCapture?.(event.pointerId)
  }

  return (
    <section aria-label="Banner informasi Estafet" className="mt-4 w-full lg:mt-6">
      <div
        ref={trackRef}
        onPointerDown={mulaiSeret}
        onPointerMove={sedangSeret}
        onPointerUp={akhirSeret}
        onPointerCancel={akhirSeret}
        className={`no-scrollbar flex overflow-x-auto py-1 ${
          menyeret ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
        }`}
      >
        <div className="flex w-max shrink-0 gap-2.5 sm:gap-3 lg:grid lg:w-full lg:grid-cols-[1fr_1fr_2.88fr_1fr_1fr]">
          {BANNER.map((banner) => (
            <div
              key={banner.alt}
              data-utama={banner.utama ? 'true' : undefined}
              className={`h-[92px] shrink-0 snap-center overflow-hidden rounded-photo sm:h-[120px] lg:h-auto lg:min-w-0 ${
                banner.utama
                  ? 'w-[212px] sm:w-[277px] lg:w-full lg:aspect-[1100/477]'
                  : 'w-[74px] sm:w-[96px] lg:w-full lg:aspect-[4/5]'
              }`}
            >
              <img
                src={banner.src}
                alt={banner.alt}
                width={banner.utama ? 1100 : 480}
                height={banner.utama ? 477 : 600}
                loading="eager"
                decoding="async"
                fetchPriority={banner.utama ? 'high' : 'auto'}
                draggable={false}
                className="h-full w-full select-none object-contain"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
