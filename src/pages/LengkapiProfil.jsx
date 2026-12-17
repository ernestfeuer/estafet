import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, GraduationCap, ShieldCheck } from 'lucide-react'
import Page from '../components/Page.jsx'
import { useApp } from '../context/AppContext.jsx'

export default function LengkapiProfil() {
  const { currentUser, infoVerifikasi, simpanDataKampus, showToast } = useApp()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    fakultas: currentUser.fakultas || '',
    jurusan: currentUser.jurusan === '-' ? '' : currentUser.jurusan || '',
    angkatan: String(currentUser.angkatan || ''),
    kampus: currentUser.kampus || '',
  })
  const [sibuk, setSibuk] = useState(false)

  useEffect(() => {
    let aktif = true
    ;(async () => {
      const info = await infoVerifikasi()
      if (!aktif || !info) return
      if (info.fakultas) setForm((prev) => ({ ...prev, fakultas: info.fakultas }))
    })()
    return () => {
      aktif = false
    }
  }, [infoVerifikasi])

  const ubah = (kunci, nilai) => setForm((prev) => ({ ...prev, [kunci]: nilai }))

  const onSubmit = async (event) => {
    event.preventDefault()
    const angkatan = Number(form.angkatan)
    if (!Number.isInteger(angkatan) || angkatan < 1990 || angkatan > 2100) {
      showToast('Angkatan harus antara 1990 dan 2100')
      return
    }
    if (form.kampus.trim().length < 3 || form.jurusan.trim().length < 2) {
      showToast('Kampus dan jurusan wajib diisi')
      return
    }

    setSibuk(true)
    try {
      const profil = await simpanDataKampus({
        fakultas: form.fakultas.trim(),
        jurusan: form.jurusan.trim(),
        angkatan,
        kampus: form.kampus.trim(),
      })
      if (profil) navigate('/profil/verifikasi', { replace: true })
    } finally {
      setSibuk(false)
    }
  }

  return (
    <Page width="account">
      <button
        type="button"
        onClick={() => navigate('/')}
        className="tap-44 mb-3 inline-flex items-center gap-2 text-body font-semibold text-forest"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        Kembali ke beranda
      </button>

      <div className="card p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
            <GraduationCap size={22} strokeWidth={2} />
          </span>
          <div>
            <h1 className="text-title text-forest">Data kampus</h1>
            <p className="mt-0.5 text-caption text-text-muted">
              Langkah 1 dari 2 · {currentUser.nama}
            </p>
          </div>
        </div>

        <p className="mt-4 text-body text-text-muted">
          Isi informasi perkuliahan agar pembeli dan penjual lain tahu kamu berasal
          dari kampus mana.
        </p>

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="kampus">
              Universitas / kampus
            </label>
            <input
              id="kampus"
              className="field"
              value={form.kampus}
              onChange={(e) => ubah('kampus', e.target.value)}
              placeholder="Universitas Negeri Makassar"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="fakultas">
                Fakultas (opsional)
              </label>
              <input
                id="fakultas"
                className="field"
                value={form.fakultas}
                onChange={(e) => ubah('fakultas', e.target.value)}
                placeholder="Fakultas Ekonomi dan Bisnis"
              />
            </div>
            <div>
              <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="angkatan">
                Angkatan
              </label>
              <input
                id="angkatan"
                className="field"
                type="number"
                min="1990"
                max="2100"
                value={form.angkatan}
                onChange={(e) => ubah('angkatan', e.target.value)}
                placeholder="2025"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="jurusan">
              Jurusan / program studi
            </label>
            <input
              id="jurusan"
              className="field"
              value={form.jurusan}
              onChange={(e) => ubah('jurusan', e.target.value)}
              placeholder="Bisnis Digital"
            />
          </div>

          <div className="rounded-photo bg-lime-tint px-3 py-2.5 text-caption text-forest">
            Berikutnya ada verifikasi KTM. Langkah itu boleh dilewati dulu dan bisa
            diisi lagi dari menu Profil.
          </div>

          <button type="submit" disabled={sibuk} className="btn-primary w-full">
            <ShieldCheck size={18} strokeWidth={2} />
            {sibuk ? 'Menyimpan…' : 'Lanjut ke verifikasi'}
            {!sibuk && <ArrowRight size={18} strokeWidth={2} />}
          </button>
        </form>
      </div>
    </Page>
  )
}
