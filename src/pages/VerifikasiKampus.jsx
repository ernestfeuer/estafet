import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, BadgeCheck, Clock3, ImagePlus, ShieldCheck, Upload } from 'lucide-react'
import Page from '../components/Page.jsx'
import { useApp } from '../context/AppContext.jsx'

const BATAS_FOTO = 2 * 1024 * 1024
const TIPE_FOTO = ['image/jpeg', 'image/png', 'image/webp']

export default function VerifikasiKampus() {
  const {
    currentUser,
    infoVerifikasi,
    unggahKtm,
    ajukanVerifikasi,
    tandaiLengkap,
    showToast,
  } = useApp()
  const navigate = useNavigate()
  const inputKtm = useRef(null)

  const [info, setInfo] = useState(null)
  const [nim, setNim] = useState('')
  const [ktm, setKtm] = useState({ berkas: null, pratinjau: null })
  const [sibuk, setSibuk] = useState(false)

  useEffect(() => {
    let aktif = true
    ;(async () => {
      const data = await infoVerifikasi()
      if (!aktif || !data) return
      setInfo(data)
      if (data.status === 'diverifikasi') navigate('/', { replace: true })
    })()
    return () => {
      aktif = false
    }
  }, [infoVerifikasi, navigate])

  const pilihKtm = (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > BATAS_FOTO) {
      showToast('Ukuran KTM maksimal 2 MB')
      return
    }
    if (!TIPE_FOTO.includes(file.type)) {
      showToast('Foto KTM harus JPG, PNG, atau WebP')
      return
    }
    if (ktm.pratinjau?.startsWith('blob:')) URL.revokeObjectURL(ktm.pratinjau)
    setKtm({ berkas: file, pratinjau: URL.createObjectURL(file) })
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const bersih = nim.replace(/\s/g, '').toUpperCase()
    if (!/^[0-9A-Z]{6,20}$/.test(bersih)) {
      showToast('NIM harus 6-20 karakter angka atau huruf')
      return
    }
    if (!ktm.berkas && !info?.ktmPath) {
      showToast('Lampirkan foto KTM atau kartu mahasiswa')
      return
    }

    setSibuk(true)
    try {
      let path = info?.ktmPath || null
      if (ktm.berkas) {
        path = await unggahKtm(ktm.berkas)
        if (!path) return
      }
      const profil = await ajukanVerifikasi({
        nim: bersih,
        ktmPath: path,
        fakultas: currentUser.fakultas || '',
        jurusan: currentUser.jurusan,
        angkatan: currentUser.angkatan,
        kampus: currentUser.kampus,
      })
      if (profil) {
        showToast('Pengajuan terkirim. Tunggu tinjauan admin.')
        navigate('/profil', { replace: true })
      }
    } finally {
      setSibuk(false)
    }
  }

  const lewati = async () => {
    setSibuk(true)
    try {
      if (await tandaiLengkap()) {
        showToast('Verifikasi dilewati. Bisa diisi lagi dari menu Profil.')
        navigate('/', { replace: true })
      }
    } finally {
      setSibuk(false)
    }
  }

  const status = info?.status || 'belum'

  return (
    <Page width="medium">
      <button
        type="button"
        onClick={() => navigate('/profil/lengkapi')}
        className="tap-44 mb-3 inline-flex items-center gap-2 text-body font-semibold text-forest"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        Kembali ke data kampus
      </button>

      <div className="card p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
            <ShieldCheck size={22} strokeWidth={2} />
          </span>
          <div>
            <h1 className="text-title text-forest">Verifikasi mahasiswa</h1>
            <p className="mt-0.5 text-caption text-text-muted">
              Langkah 2 dari 2 · bisa dilewati
            </p>
          </div>
        </div>

        <p className="mt-4 text-body text-text-muted">
          Lampirkan KTM atau kartu mahasiswa agar pengelola bisa memastikan kamu
          adalah mahasiswa. Langkah ini opsional dan bisa dilakukan nanti.
        </p>

        <div className="mt-3 rounded-photo bg-lime-tint px-3 py-2.5 text-caption text-forest">
          NIM tidak ditampilkan ke pengguna lain. Foto KTM disimpan privat dan
          hanya bisa dilihat oleh kamu serta admin Estafet.
        </div>

        {status === 'menunggu' && (
          <div className="mt-3 flex items-start gap-2 rounded-photo bg-warning-bg px-3 py-2.5 text-caption text-warning">
            <Clock3 size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
            Pengajuanmu sedang ditinjau admin.
          </div>
        )}
        {status === 'ditolak' && (
          <div className="mt-3 rounded-photo bg-danger/10 px-3 py-2.5 text-caption text-danger">
            Pengajuan sebelumnya ditolak
            {info?.catatan ? `: ${info.catatan}` : '.'} Silakan perbaiki lalu kirim ulang.
          </div>
        )}
        {status === 'diverifikasi' && (
          <div className="mt-3 flex items-center gap-2 rounded-photo bg-success/10 px-3 py-2.5 text-caption text-success">
            <BadgeCheck size={17} strokeWidth={2} />
            Akunmu sudah terverifikasi sebagai mahasiswa.
          </div>
        )}

        {status !== 'diverifikasi' && (
          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="nim">
                NIM
              </label>
              <input
                id="nim"
                className="field"
                value={nim}
                onChange={(e) => setNim(e.target.value)}
                placeholder="Misalnya 105021210001"
                autoComplete="off"
              />
              {info?.nimTerakhir && (
                <p className="mt-1 text-caption text-text-muted">
                  Pengajuan sebelumnya memakai NIM berakhir {info.nimTerakhir}.
                </p>
              )}
            </div>

            <div>
              <p className="mb-2 text-caption font-semibold text-forest">Foto KTM</p>
              <div className="flex items-center gap-3">
                <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-photo bg-lime-tint text-forest">
                  {ktm.pratinjau ? (
                    <img
                      src={ktm.pratinjau}
                      alt="Pratinjau KTM"
                      className="h-full w-full rounded-photo object-cover"
                    />
                  ) : (
                    <ImagePlus size={22} strokeWidth={2} />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => inputKtm.current?.click()}
                    className="btn-dark"
                  >
                    <Upload size={15} strokeWidth={2} />
                    {info?.ktmPath ? 'Ganti KTM' : 'Pilih KTM'}
                  </button>
                  <p className="mt-1.5 text-caption text-text-muted">
                    JPG, PNG, atau WebP · maksimal 2 MB. Nama dan NIM di KTM harus
                    sesuai akunmu.
                  </p>
                </div>
              </div>
              <input
                ref={inputKtm}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={pilihKtm}
              />
            </div>

            <button type="submit" disabled={sibuk} className="btn-primary w-full">
              <ShieldCheck size={18} strokeWidth={2} />
              {sibuk ? 'Mengirim…' : 'Kirim untuk verifikasi'}
            </button>
            <button
              type="button"
              onClick={lewati}
              disabled={sibuk}
              className="tap-44 w-full text-center text-body font-semibold text-forest underline underline-offset-2"
            >
              Lewati dulu
            </button>
          </form>
        )}
      </div>
    </Page>
  )
}
