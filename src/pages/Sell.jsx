import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Camera, Check, ImagePlus, X } from 'lucide-react'
import Page from '../components/Page.jsx'
import PriceSuggestion from '../components/PriceSuggestion.jsx'
import { CATEGORIES, CONDITIONS, HANDOVER_PLACES, MAJORS } from '../data/dummy.js'
import { suggestPrice } from '../utils/suggestPrice.js'
import { formatPrice } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

const SELL_CATEGORIES = CATEGORIES.filter((c) => c !== 'Semua')

// Tiga foto wajib. Hasil kuesioner: 22/29 responden paling butuh foto
// kondisi nyata sebelum memesan, jadi ini tidak boleh opsional.
const SLOT_FOTO = [
  { key: 'depan', label: 'Tampak depan', hint: 'Seluruh barang terlihat' },
  { key: 'detail', label: 'Detail', hint: 'Bagian penting dari dekat' },
  { key: 'cacat', label: 'Kekurangan', hint: 'Bagian yang lecet/rusak' },
]

const CHECKLIST = [
  { key: 'fungsiNormal', label: 'Fungsi utama masih normal?' },
  { key: 'lengkap', label: 'Kelengkapan masih lengkap?' },
]

export default function Sell() {
  const navigate = useNavigate()
  const { addItem, currentUser, showToast } = useApp()
  const fileInputRef = useRef(null)
  const slotAktifRef = useRef(null)
  // File aslinya disimpan supaya adapter Supabase bisa mengunggahnya;
  // objek URL hanya untuk pratinjau di layar.
  const fotoFileRef = useRef({})

  const [form, setForm] = useState({
    nama: '',
    kategori: '',
    hargaBaru: '',
    lamaPakaianBulan: '',
    kondisi: '',
    harga: '',
    deskripsi: '',
    kekurangan: '',
    lokasiSerahTerima: '',
    jarakM: '',
    donasiOtomatis: false,
    jurusan: '',
    semester: '',
    mataKuliah: '',
  })
  const [foto, setFoto] = useState({ depan: null, detail: null, cacat: null })
  const [checklist, setChecklist] = useState({
    fungsiNormal: null,
    lengkap: null,
    pernahDiperbaiki: false,
  })
  const [errors, setErrors] = useState({})

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: false }))
  }

  const setCheck = (key, value) => {
    setChecklist((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, checklist: false }))
  }

  // Kategori ikut dihitung supaya buku kena koreksi harga 0,72.
  const suggestion = suggestPrice(
    form.hargaBaru,
    form.lamaPakaianBulan,
    form.kondisi,
    form.kategori
  )

  const bukaPemilihFoto = (key) => {
    slotAktifRef.current = key
    fileInputRef.current?.click()
  }

  const onPickPhoto = (event) => {
    const file = event.target.files?.[0]
    const key = slotAktifRef.current
    if (!file || !key) return
    fotoFileRef.current = { ...fotoFileRef.current, [key]: file }
    setFoto((prev) => ({ ...prev, [key]: URL.createObjectURL(file) }))
    setErrors((prev) => ({ ...prev, foto: false }))
    // Reset supaya file yang sama bisa dipilih ulang.
    event.target.value = ''
  }

  const hapusFoto = (key) => {
    setFoto((prev) => ({ ...prev, [key]: null }))
  }

  const onSubmit = async (event) => {
    event.preventDefault()

    const required = [
      'nama',
      'kategori',
      'hargaBaru',
      'lamaPakaianBulan',
      'kondisi',
      'harga',
      'deskripsi',
      'kekurangan',
      'lokasiSerahTerima',
    ]
    const nextErrors = {}
    required.forEach((field) => {
      if (!String(form[field] ?? '').trim()) nextErrors[field] = true
    })

    if (!/^\d+$/.test(form.jarakM) || Number(form.jarakM) > 2147483647) {
      nextErrors.jarakM = true
    }
    const fotoLengkap = SLOT_FOTO.every((slot) => foto[slot.key])
    if (!fotoLengkap) nextErrors.foto = true

    if (checklist.fungsiNormal === null || checklist.lengkap === null) {
      nextErrors.checklist = true
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.foto) {
        showToast('Unggah 3 foto kondisi dulu ya')
      } else if (nextErrors.checklist) {
        showToast('Jawab pertanyaan kondisi barang dulu ya')
      }
      return
    }

    const dibuat = await addItem({
      sellerId: currentUser.id,
      nama: form.nama.trim(),
      kategori: form.kategori,
      harga: Number(form.harga) || 0,
      hargaBaru: Number(form.hargaBaru) || 0,
      lamaPakaianBulan: Number(form.lamaPakaianBulan) || 0,
      kondisi: form.kondisi,
      deskripsi: form.deskripsi.trim(),
      jarakM: Number(form.jarakM),
      lokasiSerahTerima: form.lokasiSerahTerima,
      donasiOtomatis: form.donasiOtomatis,
      foto: foto.depan || undefined,
      buktiKondisi: {
        foto: { depan: foto.depan, detail: foto.detail, cacat: foto.cacat },
        kekurangan: form.kekurangan.trim(),
        checklist: {
          fungsiNormal: checklist.fungsiNormal,
          lengkap: checklist.lengkap,
          pernahDiperbaiki: checklist.pernahDiperbaiki,
        },
      },
      jurusan: form.kategori === 'Buku' ? form.jurusan : undefined,
      semester: form.kategori === 'Buku' ? Number(form.semester) || undefined : undefined,
      mataKuliah: form.kategori === 'Buku' ? form.mataKuliah : undefined,
    }, fotoFileRef.current)

    // Aturan tayang diperiksa sekali lagi di lapisan data; kalau ditolak,
    // jangan pindah halaman supaya pengguna melihat pesannya.
    if (!dibuat) return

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
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-forest transition-colors duration-150 hover:bg-lime-tint"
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

      {!currentUser.profilLengkap && (
        <button
          type="button"
          onClick={() => navigate('/profil/lengkapi')}
          className="mt-3 w-full rounded-card bg-warning-bg px-3 py-2.5 text-left text-caption font-semibold text-warning"
        >
          Data kampus belum lengkap. Isi dulu sebelum menjual barang →
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onPickPhoto}
        className="hidden"
      />

      {/* Desktop: foto di kiri menempel, isian di kanan */}
      <div className="lg:grid lg:grid-cols-[minmax(0,min(38%,380px))_minmax(0,1fr)] lg:items-start lg:gap-6 xl:gap-10 lg:pt-2">
        <section className="mt-4 lg:sticky lg:top-8 lg:mt-0">
          <div className="flex items-baseline justify-between gap-2">
            <p className="label">Foto kondisi barang</p>
            <span className="text-caption text-text-muted">3 foto wajib</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* Slot utama lebih besar supaya jadi foto sampul */}
            <div className="col-span-2">
              <FotoSlot
                slot={SLOT_FOTO[0]}
                src={foto.depan}
                besar
                onPick={() => bukaPemilihFoto('depan')}
                onClear={() => hapusFoto('depan')}
              />
            </div>
            {SLOT_FOTO.slice(1).map((slot) => (
              <FotoSlot
                key={slot.key}
                slot={slot}
                src={foto[slot.key]}
                onPick={() => bukaPemilihFoto(slot.key)}
                onClear={() => hapusFoto(slot.key)}
              />
            ))}
          </div>

          {errors.foto ? (
            <p className="mt-2 text-caption font-semibold text-danger">
              Ketiga foto ini wajib diisi supaya pembeli percaya.
            </p>
          ) : (
            <p className="mt-2 flex items-start gap-1.5 text-caption text-text-muted">
              <Camera size={14} strokeWidth={2} className="mt-0.5 shrink-0" />
              Foto apa adanya, termasuk bagian yang lecet. Barang yang jujur
              lebih cepat laku.
            </p>
          )}
        </section>

        <div>
          <form id="form-jual" onSubmit={onSubmit} className="mt-5 space-y-5 lg:mt-0">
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

            <Field label="Deskripsi singkat" error={errors.deskripsi}>
              <textarea
                value={form.deskripsi}
                onChange={(event) => setField('deskripsi', event.target.value)}
                rows={3}
                placeholder="Ceritakan barangmu: kondisi, kelengkapan, alasan dijual."
                className="field resize-none py-3"
              />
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
                harga={form.harga}
                onUse={(value) => setField('harga', String(value))}
              />
              {Number(form.harga) > 0 && (
                <div className="mt-2 flex items-center justify-between gap-3 rounded-thumb bg-cream px-3 py-2">
                  <span className="text-caption text-text-muted">
                    Kamu terima
                  </span>
                  <span className="text-price text-forest">
                    {formatPrice(form.harga)}
                  </span>
                </div>
              )}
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

            {/* P0-2: pengakuan kondisi, bukan cuma foto */}
            <section className="card p-4">
              <h2 className="text-card text-forest">Pengakuan kondisi</h2>
              <p className="mt-1 text-caption text-text-muted">
                Pembeli berhak tahu kekurangannya sebelum memesan.
              </p>

              <div className="mt-3 space-y-3">
                {CHECKLIST.map(({ key, label }) => (
                  <div key={key} className="flex items-center justify-between gap-3">
                    <span className="text-body text-forest">{label}</span>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => setCheck(key, true)}
                        className={`chip ${checklist[key] === true ? 'chip-active' : 'chip-idle'}`}
                      >
                        Ya
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheck(key, false)}
                        className={`chip ${checklist[key] === false ? 'chip-active' : 'chip-idle'}`}
                      >
                        Tidak
                      </button>
                    </div>
                  </div>
                ))}

                <button
                  type="button"
                  onClick={() => setCheck('pernahDiperbaiki', !checklist.pernahDiperbaiki)}
                  aria-pressed={checklist.pernahDiperbaiki}
                  className={`flex w-full items-center gap-2.5 rounded-thumb border p-3 text-left transition-colors duration-150 ${
                    checklist.pernahDiperbaiki
                      ? 'border-forest bg-lime-tint'
                      : 'border-border bg-surface'
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border-2 ${
                      checklist.pernahDiperbaiki
                        ? 'border-forest bg-forest text-lime'
                        : 'border-border bg-surface text-transparent'
                    }`}
                  >
                    <Check size={13} strokeWidth={3} />
                  </span>
                  <span className="text-body text-forest">Barang pernah diperbaiki</span>
                </button>
              </div>

              <div className="mt-3">
                <label className="label">Kekurangan barang (wajib diisi)</label>
                <input
                  value={form.kekurangan}
                  onChange={(event) => setField('kekurangan', event.target.value)}
                  placeholder='Tulis apa adanya, misalnya "lecet di sudut" atau "tidak ada"'
                  className="field"
                />
                {errors.kekurangan && (
                  <p className="mt-1 text-caption font-semibold text-danger">
                    Isi bagian ini dulu ya
                  </p>
                )}
              </div>

              {errors.checklist && (
                <p className="mt-2 text-caption font-semibold text-danger">
                  Jawab kedua pertanyaan di atas dulu ya
                </p>
              )}
            </section>

            <label className="block">
              <span className="label">Perkiraan jarak titik temu dari kampus (meter)</span>
              <input
                className="field"
                inputMode="numeric"
                value={form.jarakM}
                onChange={(event) => setField('jarakM', event.target.value)}
                placeholder="Contoh 500"
                aria-invalid={Boolean(errors.jarakM)}
              />
              <span className={`mt-1 block text-caption ${errors.jarakM ? 'text-danger' : 'text-text-muted'}`}>
                Isi angka bulat dalam meter. Isi 0 jika bertemu di kampus.
              </span>
            </label>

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
                  Saya berminat mendonasikan barang ini
                </p>
                <p className="mt-0.5 text-caption text-text-muted">
                  Jika tidak terjual, atur penyerahan sendiri dan catat donasi di Barang Saya.
                </p>
              </div>
              <Switch
                checked={form.donasiOtomatis}
                onChange={(value) => setField('donasiOtomatis', value)}
              />
            </div>
          </form>

          {/* Ponsel: bar melayang. Desktop: tombol selebar kolom isian. */}
          <div className="action-bar fixed bottom-4 left-1/2 z-30 w-full max-w-[720px] -translate-x-1/2 px-4 lg:static lg:left-auto lg:mt-5 lg:w-full lg:max-w-none lg:translate-x-0 lg:px-0">
            <div className="rounded-bar bg-surface p-3 shadow-float lg:border lg:border-border lg:p-4 lg:shadow-none">
              <button type="submit" form="form-jual" className="btn-primary">
                Pasang Iklan
              </button>
            </div>
          </div>
        </div>
      </div>
    </Page>
  )
}

function FotoSlot({ slot, src, besar = false, onPick, onClear }) {
  return (
    <div>
      {src ? (
        <div className="relative">
          <img
            src={src}
            alt={`Foto ${slot.label}`}
            className={`w-full rounded-photo bg-surface object-contain ${
              besar ? 'h-44 sm:h-56 lg:aspect-square lg:h-auto' : 'h-32 lg:aspect-[4/3] lg:h-auto lg:min-h-32'
            }`}
          />
          <button
            type="button"
            onClick={onClear}
            aria-label={`Hapus foto ${slot.label}`}
            className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-chip bg-surface shadow-float"
          >
            <X size={18} strokeWidth={2} className="text-forest" />
          </button>
          <span className="absolute bottom-2 left-2 rounded-chip bg-forest/85 px-2 py-1 text-caption font-semibold text-lime">
            {slot.label}
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={onPick}
          className={`flex w-full flex-col items-center justify-center gap-1.5 rounded-photo border border-dashed border-forest/40 bg-surface transition-colors hover:bg-frame hover:border-forest px-2 text-center text-text-muted ${
            besar ? 'h-44 sm:h-56 lg:aspect-square lg:h-auto' : 'h-32 lg:aspect-[4/3] lg:h-auto lg:min-h-32'
          }`}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-chip bg-lime-tint text-forest">
            <ImagePlus size={20} strokeWidth={2} />
          </span>
          <span className="text-body font-semibold text-forest">{slot.label}</span>
          <span className="text-caption leading-tight">{slot.hint}</span>
        </button>
      )}
    </div>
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
      aria-label="Minat donasi"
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
