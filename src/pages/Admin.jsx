import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Bell,
  Check,
  Clock3,
  Download,
  Flag,
  PackageCheck,
  ReceiptText,
  ScrollText,
  Search,
  ShieldCheck,
  UserCog,
  Wallet,
  X,
} from 'lucide-react'
import KtmPreview from '../components/KtmPreview.jsx'
import Page from '../components/Page.jsx'
import { formatPrice } from '../utils/format.js'
import { unduhCsv } from '../utils/csv.js'
import { useApp } from '../context/AppContext.jsx'

const PER_HALAMAN = 12
const TAB = [
  { id: 'komisi', label: 'Komisi' },
  { id: 'verifikasi', label: 'Verifikasi KTM' },
  { id: 'laporan', label: 'Laporan' },
  { id: 'notifikasi', label: 'Notifikasi' },
  { id: 'barang', label: 'Barang' },
  { id: 'pengguna', label: 'Pengguna' },
  { id: 'audit', label: 'Audit' },
]

function Metric({ icon, label, nilai, tone = 'forest' }) {
  return (
    <div className="card grid grid-cols-[auto_1fr] items-center gap-x-2 p-3 lg:p-4">
      <span className={`text-forest ${tone === 'warning' ? 'text-warning' : ''}`}>
        {icon}
      </span>
      <p className="text-price text-forest">{nilai}</p>
      <p className="col-span-2 mt-1 text-caption text-text-muted">{label}</p>
    </div>
  )
}

function TombolTab({ label, aktif, jumlah, onClick, disabled }) {
  return (
    <button
      type="button"
      aria-pressed={aktif}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex min-h-11 items-center rounded-control px-4 text-caption font-semibold ${
        aktif ? 'bg-forest text-white' : 'bg-lime-tint text-forest'
      }`}
    >
      {label}
      {jumlah > 0 && (
        <span className="ml-2 rounded-chip bg-warning px-1.5 py-0.5 text-white">
          {jumlah}
        </span>
      )}
    </button>
  )
}

function Waktu({ nilai }) {
  if (!nilai) return <>-</>
  return <>{new Date(nilai).toLocaleString('id-ID')}</>
}

export default function Admin() {
  const {
    currentUser,
    items,
    transactions,
    adminKomisi,
    daftarVerifikasi,
    tinjauVerifikasi,
    daftarLaporan,
    tinjauLaporan,
    bukaKasusLaporan,
    tandaiKomisiCair,
    daftarBarangReview,
    putuskanBarang,
    daftarPenggunaAdmin,
    ubahAktifPengguna,
    daftarAdminLog,
    notifikasi,
    tandaiNotifikasiDibaca,
    showToast,
  } = useApp()
  const navigate = useNavigate()

  const [tab, setTab] = useState('komisi')
  const [cari, setCari] = useState('')
  const [statusKomisi, setStatusKomisi] = useState('semua')
  const [sibuk, setSibuk] = useState(null)
  const [catatanLaporan, setCatatanLaporan] = useState({})
  const [catatanBarang, setCatatanBarang] = useState({})
  const [preview, setPreview] = useState(null)
  const tutup = useCallback(() => setPreview(null), [])
  const [hasilTab, setHasilTab] = useState(null)
  const [ulang, setUlang] = useState(0)
  const [halaman, setHalaman] = useState(1)
  const [jumlah, setJumlah] = useState({})
  const awal = useRef(null)
  const boleh = currentUser?.peran === 'admin' && currentUser.aktif !== false
  const muat = {
    komisi: adminKomisi,
    verifikasi: daftarVerifikasi,
    laporan: daftarLaporan,
    barang: daftarBarangReview,
    pengguna: daftarPenggunaAdmin,
    audit: daftarAdminLog,
  }[tab]

  useEffect(() => {
    if (!boleh || !muat) return
    let aktif = true
    const timer = setTimeout(async () => {
      const data = await muat()
      if (!aktif) return
      setHasilTab({ tab, data })
      if (['verifikasi', 'laporan'].includes(tab)) {
        const status = tab === 'verifikasi' ? 'menunggu' : 'baru'
        setJumlah((prev) => ({ ...prev, [tab]: data?.filter((row) => row.status === status).length }))
      }
    }, 0)
    return () => {
      aktif = false
      clearTimeout(timer)
    }
  }, [boleh, muat, tab, ulang])

  const pilihTab = (id) => {
    if (tab === id) return
    setTab(id)
    setHasilTab(null)
    setCari('')
    setHalaman(1)
  }
  const segarkan = () => {
    setHasilTab(null)
    setUlang((n) => n + 1)
  }
  const data = hasilTab?.tab === tab ? hasilTab.data : null
  const memuat = muat && hasilTab?.tab !== tab
  const gagal = muat && !memuat && data == null
  const hasilCari = useMemo(() => {
    const sumber = tab === 'notifikasi' ? notifikasi : tab === 'komisi' ? data?.baris : data
    const kata = cari.trim().toLowerCase()
    return (sumber || []).filter((row) => {
      if (tab === 'komisi' && statusKomisi !== 'semua' && row.status !== statusKomisi) return false
      return !kata || Object.entries(row).some(([key, nilai]) =>
        !['ktmPath', 'nimTerakhir'].includes(key) && JSON.stringify(nilai)?.toLowerCase().includes(kata)
      )
    })
  }, [tab, notifikasi, data, cari, statusKomisi])
  const total = Math.max(1, Math.ceil(hasilCari.length / PER_HALAMAN))
  const posisi = Math.min(halaman, total)
  const baris = hasilCari.slice((posisi - 1) * PER_HALAMAN, posisi * PER_HALAMAN)
  const pindah = (n) => {
    setHalaman(n)
    awal.current?.focus()
    awal.current?.scrollIntoView({ block: 'center' })
  }
  const laporanBaru = jumlah.laporan
  const klaimMenunggu = jumlah.verifikasi
  const notifikasiBelum = notifikasi.filter((n) => !n.dibaca).length

  const jalankan = async (id, aksi) => {
    if (sibuk) return
    setSibuk(id)
    try {
      await aksi()
    } finally {
      setSibuk(null)
    }
  }

  const putuskanVerifikasi = (row, setuju, catatan) =>
    jalankan(row.id, async () => {
      const hasil = await tinjauVerifikasi({ userId: row.id, setuju, catatan })
      if (hasil) {
        tutup()
        segarkan()
        showToast(setuju ? 'Pengajuan disetujui.' : 'Pengajuan ditolak.')
      }
    })

  const putuskanLaporan = (row, status) =>
    jalankan(row.id, async () => {
      if (status === 'ditolak' && !(catatanLaporan[row.id] || '').trim()) {
        showToast('Isi alasan penolakan supaya pelapor tahu penyebabnya.')
        return
      }
      const hasil = await tinjauLaporan({
        id: row.id,
        status,
        catatan: catatanLaporan[row.id] || null,
      })
      if (hasil) {
        setCatatanLaporan((prev) => ({ ...prev, [row.id]: '' }))
        segarkan()
      }
    })

  const bukaKasus = (row) =>
    jalankan(row.id, async () => {
      const hasil = await bukaKasusLaporan(row.id, catatanLaporan[row.id] || null)
      if (hasil) segarkan()
    })

  const putuskanBarangRow = (row, setuju) =>
    jalankan(row.id, async () => {
      const hasil = await putuskanBarang({
        id: row.id,
        setuju,
        catatan: catatanBarang[row.id] || null,
      })
      if (hasil) {
        setCatatanBarang((prev) => ({ ...prev, [row.id]: '' }))
        segarkan()
      }
    })

  const ubahAkun = (row) => {
    if (!row.aktif && !window.confirm(`Aktifkan kembali akun ${row.nama}?`)) return
    if (row.aktif && !window.confirm(`Nonaktifkan akun ${row.nama}?`)) return
    return jalankan(row.id, async () => {
      const hasil = await ubahAktifPengguna(row.id, !row.aktif)
      if (hasil) segarkan()
    })
  }

  if (!boleh) {
    return (
      <Page width="medium">
        <div className="card p-5 text-center">
          <ShieldCheck size={28} strokeWidth={2} className="mx-auto text-forest" />
          <h1 className="mt-2 text-title text-forest">Panel admin</h1>
          <p className="mt-1 text-body text-text-muted">
            Halaman ini hanya bisa dibuka oleh pengelola Estafet.
          </p>
          <Link to="/" className="btn-primary mt-4 inline-flex">
            Kembali ke beranda
          </Link>
        </div>
      </Page>
    )
  }

  return (
    <Page className="break-words">
      <button
        type="button"
        onClick={() => navigate('/profil')}
        className="tap-44 mb-3 inline-flex items-center gap-2 text-body font-semibold text-forest"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        Kembali
      </button>

      <h1 className="text-title text-forest">Panel admin</h1>
      <p className="mt-1 hidden text-body text-text-muted lg:block">
        Kelola komisi, verifikasi, laporan, dan kualitas komunitas Estafet.
      </p>

      <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Metric
          icon={<PackageCheck size={20} strokeWidth={2} />}
          label="Barang aktif"
          nilai={items.filter((i) => i.status === 'tersedia').length}
        />
        <Metric
          icon={<ReceiptText size={20} strokeWidth={2} />}
          label="Transaksi saya yang aktif"
          nilai={
            transactions.filter(
              (t) => !['Selesai', 'Dibatalkan'].includes(t.status)
            ).length
          }
        />
        <Metric
          icon={<Flag size={20} strokeWidth={2} />}
          label="Laporan baru"
          nilai={laporanBaru ?? '—'}
          tone="warning"
        />
        <Metric
          icon={<ShieldCheck size={20} strokeWidth={2} />}
          label="KTM menunggu"
          nilai={klaimMenunggu ?? '—'}
          tone="warning"
        />
      </div>

      <p className="mt-2 text-caption text-text-muted">Jumlah laporan dan KTM diperbarui saat bagiannya dibuka.</p>
      <select aria-label="Bagian panel admin" className="field mt-4 font-semibold lg:hidden"
        disabled={Boolean(sibuk)} value={tab} onChange={(event) => pilihTab(event.target.value)}>
        {TAB.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
      </select>
      <div className="mt-4 hidden flex-wrap gap-2 lg:flex">
        {TAB.map((item) => (
          <TombolTab
            key={item.id}
            disabled={Boolean(sibuk)}
            label={item.label}
            aktif={tab === item.id}
            jumlah={
              item.id === 'laporan'
                ? laporanBaru
                : item.id === 'verifikasi'
                  ? klaimMenunggu
                  : item.id === 'notifikasi'
                    ? notifikasiBelum
                    : 0
            }
            onClick={() => pilihTab(item.id)}
          />
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-56 flex-1">
          <Search
            size={16}
            strokeWidth={2}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
          />
          <input
            className="field w-full pl-9"
            placeholder="Cari di bagian ini…"
            value={cari}
            onChange={(e) => { setCari(e.target.value); setHalaman(1) }}
            aria-label="Cari data admin"
          />
        </div>
        {['komisi', 'laporan', 'pengguna', 'audit'].includes(tab) && (
          <button
            type="button"
            disabled={!hasilCari.length}
            onClick={() => unduhCsv(hasilCari, 'estafet-' + tab + '.csv')}
            className="min-h-11 inline-flex items-center gap-2 rounded-chip bg-lime-tint px-4 text-caption font-semibold text-forest"
          >
            <Download size={16} strokeWidth={2} />
            Ekspor CSV
          </button>
        )}
      </div>

      <div ref={awal} tabIndex={-1} className="mt-3 flex items-center justify-between text-caption text-text-muted">
        <span role="status">
          {memuat ? 'Memuat data…' : gagal ? 'Data gagal dimuat.' : hasilCari.length + ' hasil'}
        </span>
        {muat && !memuat && (
          <button type="button" className="min-h-11 font-semibold text-forest underline"
            disabled={Boolean(sibuk)} onClick={segarkan}>
            {gagal ? 'Coba lagi' : 'Perbarui'}
          </button>
        )}
      </div>
      {!memuat && !gagal && tab === 'komisi' && (
        <section className="mt-4">
          <div className="rounded-photo bg-warning-bg px-3 py-2 text-caption font-semibold text-warning">
            Simulasi — komisi ini tidak benar-benar diterima dan tidak masuk rekening.
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Metric icon={<Wallet size={20} strokeWidth={2} />} label="Total tercatat" nilai={formatPrice(data?.total || 0)} />
            <Metric icon={<Check size={20} strokeWidth={2} />} label="Sudah ditandai cair" nilai={formatPrice(data?.totalCair || 0)} />
            <Metric icon={<ReceiptText size={20} strokeWidth={2} />} label="Transaksi berkomisi" nilai={data?.jumlah || 0} />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {['semua', 'tercatat', 'dicairkan'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => { setStatusKomisi(status); setHalaman(1) }}
                className={`inline-flex min-h-11 items-center rounded-control px-3 text-caption font-semibold ${
                  statusKomisi === status ? 'bg-forest text-white' : 'bg-lime-tint text-forest'
                }`}
              >
                {status === 'semua' ? 'Semua' : status === 'tercatat' ? 'Belum cair' : 'Sudah cair'}
              </button>
            ))}
          </div>

          <div className="mt-3 overflow-x-auto rounded-card border border-border bg-white">
            <table className="w-full min-w-[520px] text-left text-caption">
              <thead className="bg-frame text-forest">
                <tr>
                  <th className="px-3 py-2 font-semibold">Barang</th>
                  <th className="px-3 py-2 font-semibold">Penjual</th>
                  <th className="px-3 py-2 text-right font-semibold">Komisi</th>
                  <th className="px-3 py-2 font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {baris.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-4 text-text-muted">
                      Tidak ada komisi yang cocok.
                    </td>
                  </tr>
                ) : (
                  baris.map((row) => (
                    <tr key={row.id} className="border-t border-border">
                      <td className="px-3 py-3 text-forest">
                        {row.barang}
                        <span className="block text-text-muted">
                          {formatPrice(row.harga)} · {row.status}
                        </span>
                      </td>
                      <td className="px-3 py-3 text-text-muted">{row.penjual}</td>
                      <td className="px-3 py-2 text-right font-semibold text-forest">
                        {formatPrice(row.komisi)}
                      </td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          disabled={Boolean(sibuk)}
                          onClick={() =>
                            jalankan(row.id, async () => {
                              const hasil = await tandaiKomisiCair(
                                row.id,
                                row.status === 'tercatat'
                              )
                              if (hasil) segarkan()
                            })
                          }
                          className="min-h-11 rounded-control bg-lime-tint px-3 py-1 font-semibold text-forest disabled:opacity-50"
                        >
                          {row.status === 'tercatat' ? 'Tandai cair' : 'Batalkan'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!memuat && !gagal && tab === 'verifikasi' && (
        <section className="mt-4 space-y-3">
          <div className="rounded-photo bg-lime-tint px-3 py-2 text-caption text-forest">
            Buka satu pengajuan untuk memeriksa KTM. Foto akan tertutup saat kamu berpindah tab peramban.
          </div>

          {baris.length === 0 ? (
            <p className="card p-4 text-body text-text-muted">
              Tidak ada pengajuan yang cocok.
            </p>
          ) : (
            baris.map((row) => (
              <article key={row.id} className="card p-4">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-card text-forest">{row.nama}</h2>
                    <p className="mt-0.5 text-caption text-text-muted">{row.kampus}</p>
                    <p className="text-caption text-text-muted">
                      {[row.fakultas, row.jurusan, row.angkatan && 'Angkatan ' + row.angkatan].filter(Boolean).join(' · ')}
                    </p>
                    {row.status === 'menunggu' ? (
                      <p className="mt-1.5 text-caption font-semibold text-warning">
                        <Clock3 size={14} className="mr-1 inline" /> Menunggu tinjauan
                      </p>
                    ) : (
                      <>
                        <p className="mt-1.5 text-caption font-semibold text-text-muted">
                          {row.status === 'diverifikasi' ? 'Terverifikasi' : 'Ditolak'}
                        </p>
                        {row.catatan && <p className="mt-1 text-caption text-text-muted">Catatan: {row.catatan}</p>}
                      </>
                    )}
                  </div>
                  {row.status === 'menunggu' && (
                    <button type="button" className="btn-primary shrink-0 lg:w-auto" disabled={Boolean(sibuk)}
                      onClick={() => setPreview(row)}>
                      <ShieldCheck size={16} /> Tinjau KTM
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {!memuat && !gagal && tab === 'laporan' && (
        <section className="mt-4 space-y-3">
          <div className="rounded-photo bg-warning-bg px-3 py-2 text-caption font-semibold text-warning">
            Tenggat peninjauan 48 jam. Menangani laporan akan menarik barang dari katalog sementara. Sertakan alasan jika menolak.
          </div>

          {baris.length === 0 ? (
            <p className="card p-4 text-body text-text-muted">Belum ada laporan.</p>
          ) : (
            baris.map((row) => (
              <article key={row.id} className="card p-4">
                <div className="flex items-start gap-3">
                  <Flag size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-danger" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-card text-forest">{row.barang}</h2>
                      <span className="rounded-chip bg-lime-tint px-2 py-0.5 text-caption font-semibold text-forest">
                        {row.status}
                      </span>
                    </div>
                    <p className="mt-0.5 text-caption text-text-muted">
                      Dilaporkan oleh {row.pelapor} · <Waktu nilai={row.waktu} />
                    </p>
                    {row.tenggat && (
                      <p className="text-caption text-text-muted">
                        Tenggat: <Waktu nilai={row.tenggat} />
                      </p>
                    )}
                    <p className="mt-2 text-body text-forest">{row.alasan}</p>
                    {row.kasus && (
                      <p className="mt-1 text-caption text-text-muted">Kasus: {row.kasus}</p>
                    )}
                    {row.catatan && (
                      <p className="mt-1 text-caption text-text-muted">
                        Catatan keputusan: {row.catatan}
                      </p>
                    )}

                    {['baru', 'ditinjau'].includes(row.status) && (
                      <div className="mt-3">
                        <input
                          className="field"
                          placeholder="Catatan untuk pelapor (wajib bila menolak)"
                          value={catatanLaporan[row.id] || ''}
                          onChange={(e) =>
                            setCatatanLaporan((prev) => ({
                              ...prev,
                              [row.id]: e.target.value,
                            }))
                          }
                        />
                        <div className="mt-2 flex flex-wrap gap-2">
                          {row.status === 'baru' && (
                            <button type="button" onClick={() => bukaKasus(row)} disabled={Boolean(sibuk)} className="btn-secondary">
                              Buka kasus
                            </button>
                          )}
                          <button type="button" onClick={() => putuskanLaporan(row, 'ditangani')} disabled={Boolean(sibuk)} className="btn-primary flex-1">
                            <Check size={16} strokeWidth={2} /> Tangani
                          </button>
                          <button type="button" onClick={() => putuskanLaporan(row, 'ditolak')} disabled={Boolean(sibuk)} className="btn-dark flex-1 bg-danger text-white hover:bg-danger/90">
                            <X size={16} strokeWidth={2} /> Tolak
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {tab === 'notifikasi' && (
        <section className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-2 rounded-photo bg-lime-tint px-3 py-2">
            <p className="text-caption text-forest">
              {notifikasiBelum} notifikasi belum dibaca
            </p>
            {notifikasiBelum > 0 && (
              <button type="button" onClick={() => tandaiNotifikasiDibaca()} className="text-caption font-semibold text-forest underline">
                Tandai semua dibaca
              </button>
            )}
          </div>

          {baris.length === 0 ? (
            <p className="card p-4 text-body text-text-muted">Belum ada notifikasi.</p>
          ) : (
            baris.map((n) => (
              <article key={n.id} className={`card p-4 ${n.dibaca ? '' : 'border-lime'}`}>
                <div className="flex items-start gap-3">
                  <Bell size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-forest" />
                  <div className="min-w-0 flex-1">
                    <h2 className="text-card text-forest">{n.judul}</h2>
                    <p className="mt-0.5 text-body text-text-muted">{n.isi}</p>
                    <p className="mt-1 text-caption text-text-muted">
                      <Waktu nilai={n.waktu} />
                    </p>
                    <div className="mt-2 flex gap-2">
                      {!n.dibaca && (
                        <button type="button" onClick={() => tandaiNotifikasiDibaca(n.id)} className="rounded-chip bg-lime-tint px-3 py-1 text-caption font-semibold text-forest">
                          Tandai dibaca
                        </button>
                      )}
                      <button type="button" onClick={() => navigate(n.tautan || '/')} className="rounded-chip bg-forest px-3 py-1 text-caption font-semibold text-white">
                        Buka
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {!memuat && !gagal && tab === 'barang' && (
        <section className="mt-4 space-y-3">
          <div className="rounded-photo bg-lime-tint px-3 py-2 text-caption text-forest">
            Barang dalam antrean belum tampil di katalog. Setujui atau beri catatan
            perbaikan kepada penjual.
          </div>

          {baris.length === 0 ? (
            <p className="card p-4 text-body text-text-muted">
              Tidak ada barang yang menunggu tinjauan.
            </p>
          ) : (
            baris.map((row) => (
              <article key={row.id} className="card p-4">
                <div className="flex gap-3">
                  {row.foto ? (
                    <img src={row.foto} alt={row.nama} className="h-20 w-20 shrink-0 rounded-photo object-cover" />
                  ) : (
                    <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-photo bg-lime-tint text-caption text-forest">Tanpa foto</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h2 className="text-card text-forest">{row.nama}</h2>
                    <p className="text-caption text-text-muted">
                      {formatPrice(row.harga)} · {row.kondisi} · {row.penjual}
                    </p>
                    {row.catatan && (
                      <p className="mt-1 text-caption text-warning">Catatan: {row.catatan}</p>
                    )}
                    <input
                      className="field mt-2"
                      placeholder="Alasan bila perlu perbaikan"
                      value={catatanBarang[row.id] || ''}
                      onChange={(e) =>
                        setCatatanBarang((prev) => ({ ...prev, [row.id]: e.target.value }))
                      }
                    />
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={() => putuskanBarangRow(row, true)} disabled={Boolean(sibuk)} className="btn-primary flex-1">
                        <Check size={16} strokeWidth={2} /> Setujui
                      </button>
                      <button type="button" onClick={() => putuskanBarangRow(row, false)} disabled={Boolean(sibuk)} className="btn-secondary flex-1">
                        Minta perbaikan
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {!memuat && !gagal && tab === 'pengguna' && (
        <section className="mt-4 overflow-x-auto rounded-card border border-border bg-white">
          <table className="w-full min-w-[520px] text-left text-caption">
            <thead className="bg-lime-tint text-forest">
              <tr>
                <th className="px-3 py-2 font-semibold">Nama</th>
                <th className="px-3 py-2 font-semibold">Status</th>
                <th className="px-3 py-2 font-semibold">Barang</th>
                <th className="px-3 py-2 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {baris.length === 0 ? (
                <tr><td colSpan={4} className="px-3 py-4 text-text-muted">Tidak ada pengguna yang cocok.</td></tr>
              ) : (
                baris.map((row) => (
                  <tr key={row.id} className="border-t border-border">
                    <td className="px-3 py-3 text-forest">
                      {row.nama}
                      <span className="block text-text-muted">{row.jurusan || '-'}</span>
                    </td>
                    <td className="px-3 py-3 text-text-muted">
                      {row.aktif ? 'Aktif' : 'Nonaktif'} · {row.verifikasi}
                    </td>
                    <td className="px-3 py-3 text-text-muted">{row.barang}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => ubahAkun(row)}
                        disabled={Boolean(sibuk) || row.id === currentUser.id}
                        className={`min-h-11 rounded-control px-3 py-1 font-semibold disabled:opacity-50 ${
                          row.aktif ? 'bg-danger-bg text-danger' : 'bg-success-bg text-success'
                        }`}
                      >
                        {row.aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {!memuat && !gagal && tab === 'audit' && (
        <section className="mt-4 overflow-x-auto rounded-card border border-border bg-white">
          <table className="w-full min-w-[520px] text-left text-caption">
            <thead className="bg-lime-tint text-forest">
              <tr>
                <th className="px-3 py-2 font-semibold">Aksi</th>
                <th className="px-3 py-2 font-semibold">Oleh</th>
                <th className="px-3 py-2 font-semibold">Detail</th>
                <th className="px-3 py-2 font-semibold">Waktu</th>
              </tr>
            </thead>
            <tbody>
              {baris.length === 0 ? (
                <tr><td colSpan={4} className="px-3 py-4 text-text-muted">Belum ada aktivitas admin.</td></tr>
              ) : (
                baris.map((row) => (
                  <tr key={row.id} className="border-t border-border">
                    <td className="px-3 py-3 text-forest">{row.aksi}</td>
                    <td className="px-3 py-3 text-text-muted">{row.aktor}</td>
                    <td className="px-3 py-3 text-text-muted">{JSON.stringify(row.detail)}</td>
                    <td className="px-3 py-3 text-text-muted"><Waktu nilai={row.waktu} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {!memuat && !gagal && tab === 'komisi' && (
        <p className="mt-4 flex items-center gap-2 text-caption text-text-muted">
          <ScrollText size={14} strokeWidth={2} />
          Penandaan cair hanya simulasi dan tercatat di audit log.
        </p>
      )}
      {total > 1 && (
        <nav aria-label="Halaman data" className="mt-4 flex items-center justify-between gap-2 text-caption">
          <button type="button" className="btn-secondary px-3 disabled:opacity-50" disabled={posisi === 1 || Boolean(sibuk)}
            onClick={() => pindah(posisi - 1)}>Sebelumnya</button>
          <span>{posisi} / {total}</span>
          <button type="button" className="btn-secondary px-3 disabled:opacity-50" disabled={posisi === total || Boolean(sibuk)}
            onClick={() => pindah(posisi + 1)}>Berikutnya</button>
        </nav>
      )}
      {preview && (
        <KtmPreview row={preview} tutup={tutup} sibuk={Boolean(sibuk)} putuskan={putuskanVerifikasi} />
      )}
    </Page>
  )
}
