import { useEffect, useState } from 'react'
import { Check, X } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import Sheet from './Sheet.jsx'

export default function KtmPreview({ row, tutup, sibuk, putuskan }) {
  const { lihatKtm } = useApp()
  const [foto, setFoto] = useState()
  const [siap, setSiap] = useState(false)
  const [ulang, setUlang] = useState(0)
  const [alasan, setAlasan] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    let url
    const timer = setTimeout(async () => {
      const blob = await lihatKtm(row.ktmPath, controller.signal)
      if (controller.signal.aborted) return
      url = blob && URL.createObjectURL(blob)
      setFoto(url)
    }, 0)
    const sembunyikan = () => {
      if (document.hidden) tutup()
    }
    document.addEventListener('visibilitychange', sembunyikan)
    return () => {
      clearTimeout(timer)
      controller.abort()
      if (url) URL.revokeObjectURL(url)
      document.removeEventListener('visibilitychange', sembunyikan)
    }
  }, [row.ktmPath, ulang, tutup])

  return (
    <Sheet title="Tinjau KTM" wide open onClose={tutup}>
      <h3 className="text-card text-forest">{row.nama}</h3>
      <p className="mt-1 text-body text-text-muted">{row.kampus} · {row.jurusan} · {row.angkatan}</p>
      <p className="mb-3 text-body text-text-muted">NIM berakhir {row.nimTerakhir || '—'}</p>
      {foto ? (
        <img src={foto} alt="Foto KTM untuk ditinjau" draggable={false}
          className="max-h-[42dvh] w-full rounded-photo bg-cream object-contain"
          onLoad={() => setSiap(true)} onError={() => setFoto(null)} />
      ) : foto === null ? (
        <div className="rounded-photo bg-warning-bg p-3" role="alert">
          Foto KTM tidak bisa dibuka.
          {row.ktmPath && (
            <button type="button" className="btn-secondary ml-2"
              onClick={() => { setFoto(undefined); setUlang((n) => n + 1) }}>Coba lagi</button>
          )}
        </div>
      ) : <p role="status">Memuat foto KTM…</p>}
      <p className="my-3 text-caption text-text-muted">
        Cocokkan data di atas dengan kartu. Jangan simpan atau bagikan foto ini.
      </p>
      <label className="text-caption font-semibold text-forest">
        Alasan penolakan
        <input className="field mt-1" value={alasan} disabled={sibuk}
          placeholder="Jelaskan bagian yang perlu diperbaiki"
          onChange={(event) => setAlasan(event.target.value)} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className="btn-primary flex-1" disabled={sibuk || !siap || !!alasan.trim()}
          onClick={() => putuskan(row, true, null)}>
          <Check size={16} /> Setujui
        </button>
        <button type="button" className="btn-dark h-[52px] flex-1 bg-danger text-body text-white hover:bg-danger/90 disabled:bg-border disabled:text-text-muted"
          disabled={sibuk || !alasan.trim()} onClick={() => putuskan(row, false, alasan.trim())}>
          <X size={16} /> Tolak
        </button>
      </div>
    </Sheet>
  )
}
