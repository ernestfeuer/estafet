import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ImagePlus, X } from 'lucide-react'
import Page from '../components/Page.jsx'
import PriceSuggestion from '../components/PriceSuggestion.jsx'
import { CATEGORIES, CONDITIONS, HANDOVER_PLACES, MAJORS } from '../data/dummy.js'
import { suggestPrice } from '../utils/suggestPrice.js'
import { useApp } from '../context/AppContext.jsx'

const SELL_CATEGORIES = CATEGORIES.filter((c) => c !== 'Semua')

export default function Sell() {
  const navigate = useNavigate()
  const { addItem, currentUser, showToast } = useApp()
  const fileInputRef = useRef(null)

  const [form, setForm] = useState({
    nama: '',
    kategori: '',
    hargaBaru: '',
    lamaPakaianBulan: '',
    kondisi: '',
    harga: '',
    lokasiSerahTerima: '',
    donasiOtomatis: false,
    jurusan: '',
    semester: '',
    mataKuliah: '',
  })
  const [photo, setPhoto] = useState(null)
  const [errors, setErrors] = useState({})

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: false }))
  }

  const suggestion = suggestPrice(form.hargaBaru, form.lamaPakaianBulan, form.kondisi)

  const onPickPhoto = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setPhoto(URL.createObjectURL(file))
  }

  const onSubmit = (event) => {
    event.preventDefault()

    const required = ['nama', 'kategori', 'hargaBaru', 'lamaPakaianBulan', 'kondisi', 'harga', 'lokasiSerahTerima']
    const nextErrors = {}
    required.forEach((field) => {
      if (!String(form[field] ?? '').trim()) nextErrors[field] = true
    })

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    addItem({
      sellerId: currentUser.id,
      nama: form.nama.trim(),
      kategori: form.kategori,
      harga: Number(form.harga) || 0,
      hargaBaru: Number(form.hargaBaru) || 0,
      lamaPakaianBulan: Number(form.lamaPakaianBulan) || 0,
      kondisi: form.kondisi,
      deskripsi: 'Belum ada deskripsi. Ceritakan kondisi barangmu di sini.',
      jarakM: 400,
      lokasiSerahTerima: form.lokasiSerahTerima,
      donasiOtomatis: form.donasiOtomatis,
      foto: photo || undefined,
      jurusan: form.kategori === 'Buku' ? form.jurusan : undefined,
      semester: form.kategori === 'Buku' ? Number(form.semester) || undefined : undefined,
      mataKuliah: form.kategori === 'Buku' ? form.mataKuliah : undefined,
    })

    showToast('Barangmu sudah dipasang!')
    navigate('/')
  }

  return (
    <Page withBar width="form">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-surface text-forest shadow-float transition-colors duration-150 hover:bg-lime-tint"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-title text-forest">Jual Barang</h1>
        </div>
      </div>
      <p className="mt-1 text-body text-text-muted">
        Estafetkan barangmu ke teman kampus lain.
      </p>

      {/* Desktop: foto di kiri menempel, isian di kanan */}
      <div className="lg:grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start lg:gap-10 lg:pt-2">
        <section className="mt-4 lg:sticky lg:top-8 lg:mt-0">
          <p className="label">Foto barang</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onPickPhoto}
            className="hidden"
          />
          {photo ? (
            <div className="relative">
              <img
                src={photo}
                alt="Pratinjau foto barang"
                className="aspect-square w-full rounded-banner object-cover"
              />
              <button
                type="button"
                onClick={() => setPhoto(null)}
                aria-label="Hapus foto"
                className="absolute right-2 top-2 flex h-10 w-10 items-center justify-center rounded-chip bg-surface shadow-float"
              >
                <X size={20} strokeWidth={2} className="text-forest" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-square w-full flex-col items-center justify-center gap-2 rounded-banner border-2 border-dashed border-forest/40 bg-surface text-text-muted"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-chip bg-lime-tint text-forest">
                <ImagePlus size={24} strokeWidth={2} />
              </span>
              <span className="text-body font-semibold text-forest">Unggah foto barang</span>
              <span className="text-caption">Bisa pilih dari galeri atau kamera</span>
            </button>
          )}
        </section>

        <div>
          <form onSubmit={onSubmit} className="mt-4 space-y-4 lg:mt-0">
            <Field label="Nama barang" error={errors.nama}>
              <input
                value={form.nama}
                onChange={(event) => setField('nama', event.target.value)}
                placeholder="Misalnya: Kipas Angin Meja"
                className="field"
              />
            </Field>

            <Field label="Kategori" error={errors.kategori}>
              <div className="flex flex-wrap gap-2">
                {SELL_CATEGORIES.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setField('kategori', name)}
                    className={`chip ${form.kategori === name ? 'chip-active' : 'chip-idle'}`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Harga baru (perkiraan)" error={errors.hargaBaru}>
                <input
                  value={form.hargaBaru}
                  onChange={(event) => setField('hargaBaru', event.target.value)}
                  inputMode="numeric"
                  placeholder="250000"
                  className="field"
                />
              </Field>

              <Field label="Lama pemakaian (bulan)" error={errors.lamaPakaianBulan}>
                <input
                  value={form.lamaPakaianBulan}
                  onChange={(event) => setField('lamaPakaianBulan', event.target.value)}
                  inputMode="numeric"
                  placeholder="12"
                  className="field"
                />
              </Field>
            </div>

            <Field label="Kondisi" error={errors.kondisi}>
              <div className="flex gap-2">
                {CONDITIONS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setField('kondisi', name)}
                    className={`chip flex-1 justify-center px-2 ${form.kondisi === name ? 'chip-active' : 'chip-idle'}`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </Field>

            <Field label="Harga jual" error={errors.harga}>
              <input
                value={form.harga}
                onChange={(event) => setField('harga', event.target.value)}
                inputMode="numeric"
                placeholder="137500"
                className="field"
              />
              <PriceSuggestion
                suggestion={suggestion}
                onUse={(value) => setField('harga', String(value))}
              />
            </Field>

            {form.kategori === 'Buku' && (
              <section className="animate-fade-down space-y-4 rounded-photo bg-lime-tint p-4">
                <Field label="Jurusan">
                  <select
                    value={form.jurusan}
                    onChange={(event) => setField('jurusan', event.target.value)}
                    className="field"
                  >
                    <option value="">Pilih jurusan</option>
                    {MAJORS.map((major) => (
                      <option key={major} value={major}>
                        {major}
                      </option>
                    ))}
                  </select>
                </Field>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Semester">
                    <input
                      value={form.semester}
                      onChange={(event) => setField('semester', event.target.value)}
                      inputMode="numeric"
                      placeholder="2"
                      className="field"
                    />
                  </Field>

                  <Field label="Mata kuliah">
                    <input
                      value={form.mataKuliah}
                      onChange={(event) => setField('mataKuliah', event.target.value)}
                      placeholder="Misalnya: Struktur Data"
                      className="field"
                    />
                  </Field>
                </div>
              </section>
            )}

            <Field label="Lokasi serah-terima" error={errors.lokasiSerahTerima}>
              <div className="flex flex-wrap gap-2">
                {HANDOVER_PLACES.map((place) => (
                  <button
                    key={place}
                    type="button"
                    onClick={() => setField('lokasiSerahTerima', place)}
                    className={`chip ${form.lokasiSerahTerima === place ? 'chip-active' : 'chip-idle'}`}
                  >
                    {place}
                  </button>
                ))}
              </div>
            </Field>

            <div className="flex items-center justify-between gap-3 rounded-photo bg-lime-tint p-4">
              <div className="min-w-0">
                <p className="text-body font-semibold text-forest">
                  Donasikan otomatis jika tidak laku dalam 30 hari
                </p>
                <p className="mt-0.5 text-caption text-text-muted">
                  Barang disalurkan ke program amal kampus.
                </p>
              </div>
              <Switch
                checked={form.donasiOtomatis}
                onChange={(value) => setField('donasiOtomatis', value)}
              />
            </div>
          </form>

          {/* Ponsel: bar melayang. Desktop: tombol selebar kolom isian. */}
          <div className="fixed bottom-4 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 px-4 lg:static lg:left-auto lg:mt-5 lg:w-full lg:max-w-none lg:translate-x-0 lg:px-0">
            <div className="rounded-bar bg-surface p-3 shadow-float lg:border lg:border-border lg:p-4 lg:shadow-none">
              <button type="button" onClick={onSubmit} className="btn-primary">
                Pasang Iklan
              </button>
            </div>
          </div>
        </div>
      </div>
    </Page>
  )
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && (
        <p className="mt-1 text-caption font-semibold text-danger">Isi bagian ini dulu ya</p>
      )}
    </div>
  )
}

function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Donasikan otomatis"
      onClick={() => onChange(!checked)}
      className={`tap-44 relative h-8 w-14 shrink-0 rounded-chip transition-colors duration-150 ${
        checked ? 'bg-lime' : 'bg-border'
      }`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-chip bg-forest transition-all duration-150 ${
          checked ? 'left-7' : 'left-1'
        }`}
      />
    </button>
  )
}
