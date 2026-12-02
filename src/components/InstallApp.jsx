import { useEffect, useState } from 'react'
import { Download, MoreVertical, Share, X } from 'lucide-react'
import Sheet from './Sheet.jsx'
import {
  EVENT_TERPASANG,
  EVENT_TERSEDIA,
  ambilPromptInstal,
  browserSafari,
  pernahDisembunyikan,
  perangkatIOS,
  sembunyikanPermanen,
  sudahTerpasang,
} from '../lib/pwa.js'

// Tombol pemasangan PWA.
//
// Android/Chrome/Edge: memakai dialog bawaan browser lewat event
// `beforeinstallprompt` yang ditangkap di main.jsx.
// iOS Safari: tidak punya API tersebut, jadi ditampilkan panduan langkah
// "Bagikan -> Tambah ke Layar Utama". Di iOS hanya Safari yang bisa memasang.
// Kalau sudah terpasang, komponen ini tidak menampilkan apa pun.
export default function InstallApp({ variant = 'card' }) {
  const [prompt, setPrompt] = useState(() => ambilPromptInstal())
  const [terpasang, setTerpasang] = useState(() => sudahTerpasang())
  const [panduanTerbuka, setPanduanTerbuka] = useState(false)
  const [disembunyikan, setDisembunyikan] = useState(() => pernahDisembunyikan())
  const [memasang, setMemasang] = useState(false)

  useEffect(() => {
    const saatTersedia = () => setPrompt(ambilPromptInstal())
    const saatTerpasang = () => {
      setTerpasang(true)
      setPrompt(null)
      setPanduanTerbuka(false)
    }
    window.addEventListener(EVENT_TERSEDIA, saatTersedia)
    window.addEventListener(EVENT_TERPASANG, saatTerpasang)

    // Kalau pengguna memasang lewat menu browser, display-mode berubah.
    const media = window.matchMedia?.('(display-mode: standalone)')
    const saatModeBerubah = () => setTerpasang(sudahTerpasang())
    media?.addEventListener?.('change', saatModeBerubah)

    return () => {
      window.removeEventListener(EVENT_TERSEDIA, saatTersedia)
      window.removeEventListener(EVENT_TERPASANG, saatTerpasang)
      media?.removeEventListener?.('change', saatModeBerubah)
    }
  }, [])

  if (terpasang) return null

  const tutupKartu = () => {
    sembunyikanPermanen()
    setDisembunyikan(true)
  }

  const mulaiPasang = async () => {
    if (prompt) {
      setMemasang(true)
      try {
        prompt.prompt()
        const { outcome } = await prompt.userChoice
        if (outcome === 'accepted') setTerpasang(true)
      } finally {
        // Prompt hanya boleh dipakai sekali.
        window.__estafetPromptInstal = null
        setPrompt(null)
        setMemasang(false)
      }
      return
    }
    setPanduanTerbuka(true)
  }

  const ios = perangkatIOS()
  const safari = browserSafari()

  const panduan = (
    <Sheet open={panduanTerbuka} title="Pasang Estafet" onClose={() => setPanduanTerbuka(false)}>
      {ios && safari && (
        <ol className="space-y-3 text-body text-slate-600">
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime-tint text-caption font-bold text-forest">
              1
            </span>
            <span>
              Ketuk ikon <Share size={16} className="inline align-text-bottom" />{' '}
              <strong className="text-forest">Bagikan</strong> di bar bawah Safari.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime-tint text-caption font-bold text-forest">
              2
            </span>
            <span>
              Gulir daftar, lalu pilih{' '}
              <strong className="text-forest">Tambah ke Layar Utama</strong>.
            </span>
          </li>
          <li className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lime-tint text-caption font-bold text-forest">
              3
            </span>
            <span>
              Ketuk <strong className="text-forest">Tambah</strong>. Ikon Estafet muncul di
              layar utama.
            </span>
          </li>
        </ol>
      )}

      {ios && !safari && (
        <div className="space-y-3 text-body text-slate-600">
          <p>
            Di iPhone dan iPad, aplikasi hanya bisa dipasang lewat{' '}
            <strong className="text-forest">Safari</strong>. Browser lain memakai mesin yang
            sama tetapi tidak menyediakan menu pemasangan.
          </p>
          <p>Buka halaman ini di Safari, lalu ikuti langkah berikut.</p>
        </div>
      )}

      {!ios && (
        <div className="space-y-3 text-body text-slate-600">
          <p>
            Kalau tombol pasang tidak muncul otomatis, buka menu browser{' '}
            <MoreVertical size={16} className="inline align-text-bottom" /> lalu pilih{' '}
            <strong className="text-forest">Instal aplikasi</strong> atau{' '}
            <strong className="text-forest">Tambahkan ke layar utama</strong>.
          </p>
          <p className="text-caption text-slate-500">
            Di komputer, ikon instal biasanya juga muncul di ujung kanan kolom alamat.
          </p>
        </div>
      )}

      <button type="button" onClick={() => setPanduanTerbuka(false)} className="btn-primary mt-5 w-full">
        Mengerti
      </button>
    </Sheet>
  )

  if (variant === 'nav') {
    return (
      <>
        <button
          type="button"
          onClick={mulaiPasang}
          disabled={memasang}
          className="mt-2 flex h-11 items-center gap-3 rounded-control px-3.5 text-body font-medium text-text-muted transition-colors duration-150 hover:bg-white/60 hover:text-forest disabled:opacity-60"
        >
          <Download size={20} strokeWidth={2} />
          <span className="flex-1 text-left">Instal aplikasi</span>
        </button>
        {panduan}
      </>
    )
  }

  if (disembunyikan) return null

  return (
    <>
      <section className="mt-4 flex items-center gap-2.5 rounded-banner bg-forest py-3 pl-3.5 pr-2 text-white lg:hidden">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-lime text-forest">
          <Download size={20} strokeWidth={2.2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-card font-semibold leading-tight">Pasang Estafet</p>
          <p className="mt-0.5 text-caption leading-snug text-white/70">
            Buka lebih cepat dari layar utama.
          </p>
        </div>
        <button
          type="button"
          onClick={mulaiPasang}
          disabled={memasang}
          className="shrink-0 rounded-chip bg-lime px-3.5 py-2.5 text-caption font-bold text-forest disabled:opacity-60"
        >
          {memasang ? 'Membuka…' : prompt ? 'Pasang' : 'Cara pasang'}
        </button>
        <button
          type="button"
          onClick={tutupKartu}
          aria-label="Sembunyikan ajakan memasang"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-chip text-white/50 hover:text-white"
        >
          <X size={16} />
        </button>
      </section>
      {panduan}
    </>
  )
}
