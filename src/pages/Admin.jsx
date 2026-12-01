import { useEffect, useMemo, useState } from 'react'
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
import Page from '../components/Page.jsx'
import { formatPrice } from '../utils/format.js'
import { unduhCsv } from '../utils/csv.js'
import { useApp } from '../context/AppContext.jsx'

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
    <div className="card p-4">
      <span className={`text-forest ${tone === 'warning' ? 'text-warning' : ''}`}>
        {icon}
      </span>
      <p className="mt-2 text-price text-forest">{nilai}</p>
      <p className="text-caption text-text-muted">{label}</p>
    </div>
  )
}

function TombolTab({ id, label, aktif, jumlah, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`tap-44 rounded-chip px-4 text-caption font-semibold ${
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
    lihatKtm,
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

  const [data, setData] = useState(null)
  const [memuat, setMuat] = useState(true)
  const [tab, setTab] = useState('komisi')
  const [cari, setCari] = useState('')
  const [statusKomisi, setStatusKomisi] = useState('semua')
  const [sibuk, setSibuk] = useState(null)

  const [pengajuan, setPengajuan] = useState([])
  const [gambar, setGambar] = useState({})
  const [alasan, setAlasan] = useState({})

  const [laporan, setLaporan] = useState([])
  const [catatanLaporan, setCatatanLaporan] = useState({})

  const [barangReview, setBarangReview] = useState([])
  const [catatanBarang, setCatatanBarang] = useState({})

  const [pengguna, setPengguna] = useState([])
  const [log, setLog] = useState([])

  const boleh = currentUser?.peran === 'admin'

  const muatKomisi = async () => {
    setData(await adminKomisi())
  }

  const muatPengajuan = async () => {
    const daftar = await daftarVerifikasi()
    setPengajuan(daftar)
    const url = {}
    await Promise.all(
      daftar
        .filter((row) => row.status === 'menunggu' && row.ktmPath)
        .map(async (row) => {
          url[row.id] = await lihatKtm(row.ktmPath)
        })
    )
    setGambar(url)
  }

  const muatLaporan = async () => setLaporan(await daftarLaporan())
  const muatBarang = async () => setBarangReview(await daftarBarangReview())
  const muatPengguna = async () => setPengguna(await daftarPenggunaAdmin())
  const muatLog = async () => setLog(await daftarAdminLog())

  useEffect(() => {
    let aktif = true
    if (!boleh) {
      setMuat(false)
      return
    }
    ;(async () => {
      await muatKomisi()
      if (aktif) setMuat(false)
    })()
    return () => {
      aktif = false
    }
  }, [boleh])

  useEffect(() => {
    if (!boleh) return
    if (tab === 'verifikasi') muatPengajuan()
    if (tab === 'laporan') muatLaporan()
    if (tab === 'barang') muatBarang()
    if (tab === 'pengguna') muatPengguna()
    if (tab === 'audit') muatLog()
  }, [boleh, tab])

  const cocok = (row) =>
    !cari || JSON.stringify(row).toLowerCase().includes(cari.toLowerCase())

  const baris = (data?.baris || []).filter(
    (row) => (statusKomisi === 'semua' || row.status === statusKomisi) && cocok(row)
  )
  const laporanBaru = laporan.filter((row) => row.status === 'baru').length
  const klaimMenunggu = pengajuan.filter((row) => row.status === 'menunggu').length
  const notifikasiBelum = notifikasi.filter((n) => !n.dibaca).length

  const jalankan = async (id, aksi) => {
    setSibuk(id)
    await aksi()
    setSibuk(null)
  }

  const putuskanVerifikasi = (row, setuju) =>
    jalankan(row.id, async () => {
      if (!setuju && !(alasan[row.id] || '').trim()) {
        showToast('Isi alasan penolakan dulu supaya pengguna bisa memperbaikinya.')
        setSibuk(null)
        return
      }
      const hasil = await tinjauVerifikasi({
        userId: row.id,
        setuju,
        catatan: setuju ? null : alasan[row.id],
      })
      if (hasil) {
        setAlasan((prev) => ({ ...prev, [row.id]: '' }))
        await muatPengajuan()
      }
    })

  const putuskanLaporan = (row, status) =>
    jalankan(row.id, async () => {
      if (status === 'ditolak' && !(catatanLaporan[row.id] || '').trim()) {
        showToast('Isi alasan penolakan supaya pelapor tahu penyebabnya.')
        setSibuk(null)
        return
      }
      const hasil = await tinjauLaporan({
        id: row.id,
        status,
        catatan: catatanLaporan[row.id] || null,
      })
      if (hasil) {
        setCatatanLaporan((prev) => ({ ...prev, [row.id]: '' }))
        await muatLaporan()
      }
    })

  const bukaKasus = (row) =>
    jalankan(row.id, async () => {
      const hasil = await bukaKasusLaporan(row.id, catatanLaporan[row.id] || null)
      if (hasil) await muatLaporan()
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
        await muatBarang()
      }
    })

  const ubahAkun = (row) => {
    if (!row.aktif && !window.confirm(`Aktifkan kembali akun ${row.nama}?`)) return
    if (row.aktif && !window.confirm(`Nonaktifkan akun ${row.nama}?`)) return
    return jalankan(row.id, async () => {
      const hasil = await ubahAktifPengguna(row.id, !row.aktif)
      if (hasil) await muatPengguna()
    })
  }

  if (!boleh) {
    return (
      <Page width="medium">
        <div className="card p-5 text-center">
          <ShieldCheck size={28} strokeWidth={2} className="mx-auto text-forest" />
          <h1 className="mt-2 text-title text-forest">Halaman admin</h1>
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
    <Page width="medium">
      <button
        type="button"
        onClick={() => window.history.back()}
        className="tap-44 mb-3 inline-flex items-center gap-2 text-body font-semibold text-forest"
      >
        <ArrowLeft size={18} strokeWidth={2} />
        Kembali
      </button>

      <h1 className="text-title text-forest">Halaman admin</h1>
      <p className="mt-1 text-body text-text-muted">
        Kelola komisi, verifikasi, laporan, dan kualitas komunitas Estafet.
      </p>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          icon={<PackageCheck size={20} strokeWidth={2} />}
          label="Barang aktif"
          nilai={items.filter((i) => i.status === 'tersedia').length}
        />
        <Metric
          icon={<ReceiptText size={20} strokeWidth={2} />}
          label="Transaksi berjalan"
          nilai={
            transactions.filter(
              (t) => !['Selesai', 'Dibatalkan'].includes(t.status)
            ).length
          }
        />
        <Metric
          icon={<Flag size={20} strokeWidth={2} />}
          label="Laporan baru"
          nilai={laporanBaru}
          tone="warning"
        />
        <Metric
          icon={<ShieldCheck size={20} strokeWidth={2} />}
          label="Klaim menunggu"
          nilai={klaimMenunggu}
          tone="warning"
        />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {TAB.map((item) => (
          <TombolTab
            key={item.id}
            id={item.id}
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
            onClick={() => setTab(item.id)}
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
            placeholder="Cari di tab ini…"
            value={cari}
            onChange={(e) => setCari(e.target.value)}
            aria-label="Cari data admin"
          />
        </div>
        {['komisi', 'laporan', 'pengguna', 'audit'].includes(tab) && (
          <button
            type="button"
            onClick={() => {
              const sumber = {
                komisi: baris,
                laporan: laporan.filter(cocok),
                pengguna: pengguna.filter(cocok),
                audit: log.filter(cocok),
              }[tab]
              unduhCsv(sumber, `estafet-${tab}.csv`)
            }}
            className="tap-44 inline-flex items-center gap-2 rounded-chip bg-lime-tint px-4 text-caption font-semibold text-forest"
          >
            <Download size={16} strokeWidth={2} />
            Ekspor CSV
          </button>
        )}
      </div>

      {tab === 'komisi' && (
        <section className="mt-4">
          <div className="rounded-photo bg-warning-bg px-3 py-2 text-caption font-semibold text-warning">
            Simulasi — komisi ini tidak benar-benar diterima dan tidak masuk rekening.
          </div>

          {memuat ? (
            <p className="mt-4 text-body text-text-muted">Memuat catatan komisi…</p>
          ) : (
            <>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <Metric icon={<Wallet size={20} strokeWidth={2} />} label="Total tercatat" nilai={formatPrice(data?.total || 0)} />
                <Metric icon={<Check size={20} strokeWidth={2} />} label="Sudah ditandai cair" nilai={formatPrice(data?.totalCair || 0)} />
                <Metric icon={<ReceiptText size={20} strokeWidth={2} />} label="Transaksi berkomisi" nilai={data?.jumlah || 0} />
              </div>

              <div className="mt-4 flex gap-2">
                {['semua', 'tercatat', 'dicairkan'].map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusKomisi(status)}
                    className={`tap-44 rounded-chip px-3 text-caption font-semibold ${
                      statusKomisi === status ? 'bg-forest text-white' : 'bg-lime-tint text-forest'
                    }`}
                  >
                    {status === 'semua' ? 'Semua' : status === 'tercatat' ? 'Belum cair' : 'Sudah cair'}
                  </button>
                ))}
              </div>

              <div className="mt-3 overflow-hidden rounded-card border border-border bg-white">
                <table className="w-full text-left text-caption">
                  <thead className="bg-lime-tint text-forest">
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
                          <td className="px-3 py-2 text-forest">
                            {row.barang}
                            <span className="block text-text-muted">
                              {formatPrice(row.harga)} · {row.status}
                            </span>
                          </td>
                          <td className="px-3 py-2 text-text-muted">{row.penjual}</td>
                          <td className="px-3 py-2 text-right font-semibold text-forest">
                            {formatPrice(row.komisi)}
                          </td>
                          <td className="px-3 py-2">
                            <button
                              type="button"
                              disabled={sibuk === row.id}
                              onClick={() =>
                                jalankan(row.id, async () => {
                                  const hasil = await tandaiKomisiCair(
                                    row.id,
                                    row.status === 'tercatat'
                                  )
                                  if (hasil) await muatKomisi()
                                })
                              }
                              className="rounded-chip bg-lime-tint px-2 py-1 font-semibold text-forest disabled:opacity-50"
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
            </>
          )}
        </section>
      )}

      {tab === 'verifikasi' && (
        <section className="mt-4 space-y-3">
          <div className="rounded-photo bg-lime-tint px-3 py-2 text-caption text-forest">
            Foto KTM hanya bisa dilihat admin dan pemiliknya. Periksa nama, NIM,
            kampus, dan jurusan sebelum menyetujui.
          </div>

          {pengajuan.filter(cocok).length === 0 ? (
            <p className="card p-4 text-body text-text-muted">
              Belum ada klaim mahasiswa yang masuk.
            </p>
          ) : (
            pengajuan.filter(cocok).map((row) => (
              <article key={row.id} className="card p-4">
                <div className="flex gap-4">
                  <div className="w-28 shrink-0">
                    {gambar[row.id] ? (
                      <img
                        src={gambar[row.id]}
                        alt={`KTM ${row.nama}`}
                        className="h-36 w-full rounded-photo border border-border object-cover"
                      />
                    ) : (
                      <div className="flex h-36 items-center justify-center rounded-photo bg-lime-tint text-caption text-forest">
                        KTM privat
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-card text-forest">{row.nama}</h2>
                    <p className="mt-0.5 text-caption text-text-muted">{row.kampus}</p>
                    <p className="text-caption text-text-muted">
                      {row.fakultas ? `${row.fakultas} · ` : ''}
                      {row.jurusan} · Angkatan {row.angkatan}
                    </p>
                    <p className="text-caption text-text-muted">
                      NIM berakhir {row.nimTerakhir || '-'}
                    </p>

                    {row.status === 'menunggu' ? (
                      <div>
                        <p className="mt-1.5 text-caption font-semibold text-warning">
                          <Clock3 size={14} strokeWidth={2} className="mr-1 inline" />
                          Menunggu tinjauan
                        </p>
                        <input
                          className="field mt-3"
                          placeholder="Alasan bila ditolak"
                          value={alasan[row.id] || ''}
                          onChange={(e) =>
                            setAlasan((prev) => ({ ...prev, [row.id]: e.target.value }))
                          }
                        />
                        <div className="mt-2 flex gap-2">
                          <button type="button" onClick={() => putuskanVerifikasi(row, true)} disabled={sibuk === row.id} className="btn-primary flex-1">
                            <Check size={16} strokeWidth={2} /> Setujui
                          </button>
                          <button type="button" onClick={() => putuskanVerifikasi(row, false)} disabled={sibuk === row.id} className="btn-dark flex-1 bg-danger text-white hover:bg-danger/90">
                            <X size={16} strokeWidth={2} /> Tolak
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="mt-1.5 text-caption font-semibold text-text-muted">
                          {row.status === 'diverifikasi' ? 'Terverifikasi' : 'Ditolak'}
                        </p>
                        {row.catatan && (
                          <p className="mt-1 text-caption text-text-muted">
                            Catatan: {row.catatan}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {tab === 'laporan' && (
        <section className="mt-4 space-y-3">
          <div className="rounded-photo bg-warning-bg px-3 py-2 text-caption font-semibold text-warning">
            Kasus dibuka otomatis dengan tenggat 2x24 jam. Laporan ditangani
            menarik barang dari katalog sementara; penolakan wajib beralasan.
          </div>

          {laporan.filter(cocok).length === 0 ? (
            <p className="card p-4 text-body text-text-muted">Belum ada laporan.</p>
          ) : (
            laporan.filter(cocok).map((row) => (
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
                            <button type="button" onClick={() => bukaKasus(row)} disabled={sibuk === row.id} className="btn-secondary">
                              Buka kasus
                            </button>
                          )}
                          <button type="button" onClick={() => putuskanLaporan(row, 'ditangani')} disabled={sibuk === row.id} className="btn-primary flex-1">
                            <Check size={16} strokeWidth={2} /> Tangani
                          </button>
                          <button type="button" onClick={() => putuskanLaporan(row, 'ditolak')} disabled={sibuk === row.id} className="btn-dark flex-1 bg-danger text-white hover:bg-danger/90">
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

          {notifikasi.filter(cocok).length === 0 ? (
            <p className="card p-4 text-body text-text-muted">Belum ada notifikasi.</p>
          ) : (
            notifikasi.filter(cocok).map((n) => (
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

      {tab === 'barang' && (
        <section className="mt-4 space-y-3">
          <div className="rounded-photo bg-lime-tint px-3 py-2 text-caption text-forest">
            Barang dalam antrean belum tampil di katalog. Setujui atau beri catatan
            perbaikan kepada penjual.
          </div>

          {barangReview.filter(cocok).length === 0 ? (
            <p className="card p-4 text-body text-text-muted">
              Tidak ada barang yang menunggu tinjauan.
            </p>
          ) : (
            barangReview.filter(cocok).map((row) => (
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
                      <button type="button" onClick={() => putuskanBarangRow(row, true)} disabled={sibuk === row.id} className="btn-primary flex-1">
                        <Check size={16} strokeWidth={2} /> Setujui
                      </button>
                      <button type="button" onClick={() => putuskanBarangRow(row, false)} disabled={sibuk === row.id} className="btn-secondary flex-1">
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

      {tab === 'pengguna' && (
        <section className="mt-4 overflow-hidden rounded-card border border-border bg-white">
          <table className="w-full text-left text-caption">
            <thead className="bg-lime-tint text-forest">
              <tr>
                <th className="px-3 py-2 font-semibold">Nama</th>
                <th className="px-3 py-2 font-semibold">Status</th>
                <th className="px-3 py-2 font-semibold">Barang</th>
                <th className="px-3 py-2 font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {pengguna.filter(cocok).length === 0 ? (
                <tr><td colSpan={4} className="px-3 py-4 text-text-muted">Tidak ada pengguna yang cocok.</td></tr>
              ) : (
                pengguna.filter(cocok).map((row) => (
                  <tr key={row.id} className="border-t border-border">
                    <td className="px-3 py-2 text-forest">
                      {row.nama}
                      <span className="block text-text-muted">{row.jurusan || '-'}</span>
                    </td>
                    <td className="px-3 py-2 text-text-muted">
                      {row.aktif ? 'Aktif' : 'Nonaktif'} · {row.verifikasi}
                    </td>
                    <td className="px-3 py-2 text-text-muted">{row.barang}</td>
                    <td className="px-3 py-2">
                      <button
                        type="button"
                        onClick={() => ubahAkun(row)}
                        disabled={sibuk === row.id}
                        className={`rounded-chip px-2 py-1 font-semibold ${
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

      {tab === 'audit' && (
        <section className="mt-4 overflow-hidden rounded-card border border-border bg-white">
          <table className="w-full text-left text-caption">
            <thead className="bg-lime-tint text-forest">
              <tr>
                <th className="px-3 py-2 font-semibold">Aksi</th>
                <th className="px-3 py-2 font-semibold">Oleh</th>
                <th className="px-3 py-2 font-semibold">Detail</th>
                <th className="px-3 py-2 font-semibold">Waktu</th>
              </tr>
            </thead>
            <tbody>
              {log.filter(cocok).length === 0 ? (
                <tr><td colSpan={4} className="px-3 py-4 text-text-muted">Belum ada aktivitas admin.</td></tr>
              ) : (
                log.filter(cocok).map((row) => (
                  <tr key={row.id} className="border-t border-border">
                    <td className="px-3 py-2 text-forest">{row.aksi}</td>
                    <td className="px-3 py-2 text-text-muted">{row.aktor}</td>
                    <td className="px-3 py-2 text-text-muted">{JSON.stringify(row.detail)}</td>
                    <td className="px-3 py-2 text-text-muted"><Waktu nilai={row.waktu} /></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      )}

      {tab === 'komisi' && (
        <p className="mt-4 flex items-center gap-2 text-caption text-text-muted">
          <ScrollText size={14} strokeWidth={2} />
          Penandaan cair hanya simulasi dan tercatat di audit log.
        </p>
      )}
    </Page>
  )
}
