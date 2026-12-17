import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ImageIcon, Save, Trash2, Upload } from 'lucide-react'
import Page from '../components/Page.jsx'
import SmartImage from '../components/SmartImage.jsx'
import { useApp } from '../context/AppContext.jsx'

const AVATAR = [
  { value: 'gunung', label: 'Gunung' },
  { value: 'pantai', label: 'Pantai' },
  { value: 'hutan', label: 'Hutan' },
  { value: 'bukit', label: 'Bukit' },
  { value: 'senja', label: 'Senja' },
]

// Batas foto profil: 2 MB, JPG/PNG/WebP.
const BATAS_FOTO = 2 * 1024 * 1024
const TIPE_FOTO = ['image/jpeg', 'image/png', 'image/webp']

export default function EditProfil() {
  const { currentUser, simpanProfil, unggahFotoProfil, showToast } = useApp()
  const navigate = useNavigate()
  const inputFoto = useRef(null)
  const [form, setForm] = useState({
    nama: currentUser.nama || '',
    jurusan: currentUser.jurusan === '-' ? '' : currentUser.jurusan || '',
    angkatan: String(currentUser.angkatan || ''),
    kampus: currentUser.kampus || '',
    avatar: currentUser.avatar || 'gunung',
  })
  const [foto, setFoto] = useState({
    url: currentUser.fotoUrl || null, // URL yang sudah tersimpan di profil
    berkas: null, // berkas baru yang belum diunggah
    pratinjau: currentUser.fotoUrl || null,
  })
  const [sibuk, setSibuk] = useState(false)

  const ubah = (kunci, nilai) => setForm((prev) => ({ ...prev, [kunci]: nilai }))

  const pilihFoto = (event) => {
    const file = event.target.files?.[0]
    event.target.value = '' // boleh pilih berkas yang sama lagi nanti
    if (!file) return
    if (file.size > BATAS_FOTO) {
      showToast('Ukuran foto maksimal 2 MB')
      return
    }
    if (!TIPE_FOTO.includes(file.type)) {
      showToast('Foto harus berformat JPG, PNG, atau WebP')
      return
    }
    setFoto({
      url: null,
      berkas: file,
      pratinjau: URL.createObjectURL(file),
    })
  }

  const hapusFoto = () => {
    if (foto.pratinjau && foto.pratinjau.startsWith('blob:')) {
      URL.revokeObjectURL(foto.pratinjau)
    }
    setFoto({ url: null, berkas: null, pratinjau: null })
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    const angkatan = Number(form.angkatan)
    if (form.nama.trim().length < 2) {
      showToast('Nama minimal 2 karakter')
      return
    }
    if (!Number.isInteger(angkatan) || angkatan < 1990 || angkatan > 2100) {
      showToast('Angkatan harus antara 1990 dan 2100')
      return
    }

    setSibuk(true)
    try {
      // Unggah dulu bila ada berkas baru, lalu simpan URL-nya ke profil.
      let fotoUrl = foto.url
      if (foto.berkas) {
        fotoUrl = await unggahFotoProfil(foto.berkas)
        if (!fotoUrl) return // pesan galat sudah ditampilkan
      }

      const hasil = await simpanProfil({
        nama: form.nama.trim(),
        jurusan: form.jurusan.trim(),
        angkatan,
        kampus: form.kampus.trim(),
        avatar: form.avatar,
        fotoUrl,
      })
      if (hasil) {
        showToast('Profil berhasil disimpan')
        navigate('/profil')
      }
    } finally {
      setSibuk(false)
    }
  }

  return (
    <Page width="account">
      <button
        type="button"
        onClick={() => navigate('/profil')}
        className="tap-44 mb-3 inline-flex items-center gap-2 text-body font-semibold text-forest"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        Kembali ke profil
      </button>

      <div className="card p-4">
        <h1 className="text-title text-forest">Ubah profil</h1>
        <p className="mt-1 text-body text-text-muted">
          Informasi ini dipakai pembeli dan penjual lain saat melihat akunmu.
        </p>

        <form onSubmit={onSubmit} className="mt-4 space-y-4">
          <div>
            <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="nama">
              Nama tampilan
            </label>
            <input
              id="nama"
              className="field"
              value={form.nama}
              maxLength={120}
              onChange={(e) => ubah('nama', e.target.value)}
              placeholder="Nama sesuai identitas kampus"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="jurusan">
                Jurusan
              </label>
              <input
                id="jurusan"
                className="field"
                value={form.jurusan}
                onChange={(e) => ubah('jurusan', e.target.value)}
                placeholder="Misalnya Teknik Informatika"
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
            <label className="mb-1 block text-caption font-semibold text-forest" htmlFor="kampus">
              Kampus
            </label>
            <input
              id="kampus"
              className="field"
              value={form.kampus}
              onChange={(e) => ubah('kampus', e.target.value)}
              placeholder="Nama kampus atau unit"
            />
          </div>

          <div>
            <p className="mb-2 text-caption font-semibold text-forest">Foto profil</p>
            <div className="flex items-center gap-3">
              {foto.pratinjau ? (
                <img
                  src={foto.pratinjau}
                  alt="Pratinjau foto profil"
                  className="h-16 w-16 rounded-chip object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-chip bg-lime-tint">
                  <ImageIcon size={22} strokeWidth={2} className="text-forest" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => inputFoto.current?.click()}
                    className="btn-dark"
                  >
                    <Upload size={15} strokeWidth={2} />
                    Pilih foto
                  </button>
                  {foto.pratinjau && (
                    <button
                      type="button"
                      onClick={hapusFoto}
                      className="btn-dark bg-danger text-white hover:bg-danger/90"
                    >
                      <Trash2 size={15} strokeWidth={2} />
                      Hapus
                    </button>
                  )}
                </div>
                <p className="mt-1.5 text-caption text-text-muted">
                  JPG, PNG, atau WebP · maksimal 2 MB. Tanpa foto, ilustrasi di
                  bawah yang dipakai.
                </p>
              </div>
            </div>
            <input
              ref={inputFoto}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={pilihFoto}
            />
          </div>

          <div>
            <p className="mb-2 text-caption font-semibold text-forest">Ilustrasi profil</p>
            <div className="flex flex-wrap gap-2">
              {AVATAR.map((opsi) => (
                <button
                  key={opsi.value}
                  type="button"
                  onClick={() => ubah('avatar', opsi.value)}
                  aria-pressed={form.avatar === opsi.value}
                  className={`rounded-chip border p-1 transition-colors ${
                    form.avatar === opsi.value
                      ? 'border-forest bg-lime-tint'
                      : 'border-border bg-white'
                  }`}
                >
                  <SmartImage
                    avatar={opsi.value}
                    alt={opsi.label}
                    className="h-14 w-14 rounded-chip"
                    iconSize={18}
                  />
                  <span className="mt-0.5 block text-center text-caption text-text-muted">
                    {opsi.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <button type="submit" disabled={sibuk} className="btn-primary w-full">
            <Save size={18} strokeWidth={2} />
            {sibuk ? 'Menyimpan…' : 'Simpan perubahan'}
          </button>
        </form>
      </div>
    </Page>
  )
}
