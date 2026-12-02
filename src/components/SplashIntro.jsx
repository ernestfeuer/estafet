import { useEffect, useRef, useState } from 'react'
import logoAnimasi from '../assets/estafet-logo-animation.mp4'
import posterAnimasi from '../assets/estafet-logo-poster.webp'

const KUNCI_SESI = 'estafet_intro_selesai'

// Pembukaan singkat saat pengguna pertama kali membuka beranda dalam sesi
// browser. Bisa dilewati dan tidak diputar ulang di halaman berikutnya.
export default function SplashIntro({ aktif }) {
  const [tampil, setTampil] = useState(false)
  const videoRef = useRef(null)
  const timerRef = useRef(null)

  useEffect(() => {
    if (!aktif) return
    // Automated test tidak perlu menunggu animasi 8 detik.
    if (typeof navigator !== 'undefined' && navigator.webdriver) return
    try {
      if (sessionStorage.getItem(KUNCI_SESI)) return
    } catch {
      // sessionStorage bisa diblokir; animasi tetap boleh tampil.
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      try {
        sessionStorage.setItem(KUNCI_SESI, '1')
      } catch {
        // abaikan
      }
      return
    }
    setTampil(true)
  }, [aktif])

  useEffect(() => {
    if (!tampil) return
    const selesai = () => {
      try {
        sessionStorage.setItem(KUNCI_SESI, '1')
      } catch {
        // abaikan
      }
      setTampil(false)
    }
    timerRef.current = setTimeout(selesai, 9000)
    const video = videoRef.current
    video?.play?.().catch(() => {
      // Autoplay diblokir: timer tetap menutup pembukaan.
    })

    // Sembunyikan scrollbar halaman selama pembukaan supaya tepi layar
    // tidak terlihat sebagai garis gelap di luar warna video.
    const overflowBody = document.body.style.overflow
    const overflowHtml = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'

    return () => {
      clearTimeout(timerRef.current)
      document.body.style.overflow = overflowBody
      document.documentElement.style.overflow = overflowHtml
    }
  }, [tampil])

  if (!tampil) return null

  const lewati = () => {
    try {
      sessionStorage.setItem(KUNCI_SESI, '1')
    } catch {
      // abaikan
    }
    clearTimeout(timerRef.current)
    setTampil(false)
  }

  return (
    <div
      role="dialog"
      aria-label="Pembukaan Estafet"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[#EAF1CF] px-5"
    >
      <video
        ref={videoRef}
        src={logoAnimasi}
        poster={posterAnimasi}
        autoPlay
        muted
        playsInline
        preload="auto"
        onEnded={lewati}
        className="w-full max-w-2xl"
        aria-label="Animasi logo Estafet"
      />
      <button
        type="button"
        onClick={lewati}
        className="tap-44 absolute bottom-6 right-6 rounded-chip bg-forest px-5 text-caption font-semibold text-white"
      >
        Lewati
      </button>
    </div>
  )
}
