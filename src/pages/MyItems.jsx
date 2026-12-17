import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Check,
  Eye,
  Package,
  Pencil,
  Plus,
  Trash2,
  TriangleAlert,
} from 'lucide-react'
import Page from '../components/Page.jsx'
import ProductImage from '../components/ProductImage.jsx'
import StatusChip from '../components/StatusChip.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Sheet from '../components/Sheet.jsx'
import { CONDITIONS } from '../data/dummy.js'
import { formatPrice } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

export default function MyItems() {
  const {
    items,
    currentUser,
    setItemStatus,
    updateItem,
    deleteItem,
    adaTransaksiAktif,
    showToast,
  } = useApp()

  const navigate = useNavigate()
  const [donasi, setDonasi] = useState(null)
  const [menyimpan, setMenyimpan] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [hapusTarget, setHapusTarget] = useState(null)
  const [draft, setDraft] = useState({ nama: '', harga: '', deskripsi: '', kondisi: '' })

  const milikku = items.filter((item) => item.sellerId === currentUser.id)

  const bukaEdit = (item) => {
    setEditTarget(item)
    setDraft({
      nama: item.nama,
      harga: String(item.harga),
      deskripsi: item.deskripsi || '',
      kondisi: item.kondisi,
    })
  }

  const simpanEdit = async (event) => {
    event.preventDefault()
    if (!editTarget || menyimpan) return

    const nama = draft.nama.trim()
    const harga = Number(draft.harga) || 0
    if (!nama || !harga) {
      showToast('Nama dan harga tidak boleh kosong')
      return
    }

    setMenyimpan(true)
    const berhasil = await updateItem(editTarget.id, {
      nama,
      harga,
      deskripsi: draft.deskripsi.trim(),
      kondisi: draft.kondisi,
    })
    setMenyimpan(false)
    if (!berhasil) return
    setEditTarget(null)
    showToast('Perubahan tersimpan')
  }

  const tandai = async (item, status) => {
    if (menyimpan) return
    if (adaTransaksiAktif(item.id)) {
      showToast('Barang ini sedang dalam transaksi')
      return
    }
    setMenyimpan(true)
    try {
      if (await setItemStatus(item.id, status)) {
        setDonasi(null)
        showToast(status === 'terjual' ? 'Barang ditandai terjual' : 'Donasi tercatat')
      }
    } finally {
      setMenyimpan(false)
    }
  }

  const konfirmasiHapus = async () => {
    if (!hapusTarget || menyimpan) return
    setMenyimpan(true)
    const berhasil = await deleteItem(hapusTarget.id)
    setMenyimpan(false)
    if (berhasil) setHapusTarget(null)
    showToast(berhasil ? 'Barang dihapus' : 'Barang belum bisa dihapus. Periksa koneksi dan status transaksi.')
  }

  return (
    <Page>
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
          <h1 className="text-title text-forest">Barang Saya</h1>
          <p className="mt-0.5 text-body text-text-muted">
            {milikku.length > 0
              ? `${milikku.length} barang kamu pasang`
              : 'Belum ada barang yang kamu pasang.'}
          </p>
        </div>
        <Link to="/jual" aria-label="Pasang barang baru" className="btn-secondary shrink-0 px-4">
          <Plus size={18} strokeWidth={2.4} />
          Pasang
        </Link>
      </div>

      {milikku.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            art="box"
            title="Belum ada barang"
            description="Barang yang tidak kamu pakai lagi bisa jadi rezeki adik tingkat."
            action={
              <Link to="/jual" className="btn-primary">
                Jual Barang
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
          {milikku.map((item) => {
            const terkunci = adaTransaksiAktif(item.id)
            return (
              <article key={item.id} className="card p-4">
                <div className="flex gap-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-thumb bg-cream">
                    <ProductImage item={item} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/barang/${item.id}`}
                      className="line-clamp-2 text-card text-forest"
                    >
                      {item.nama}
                    </Link>
                    <p className="mt-1 text-price text-forest">{formatPrice(item.harga)}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusChip status={item.status} />
                      <span className="text-caption text-text-muted">{item.kondisi}</span>
                    </div>
                  </div>
                </div>

                {terkunci && (
                  <p className="mt-2 flex items-start gap-1.5 rounded-photo bg-cream px-3 py-2 text-caption text-text-muted">
                    <TriangleAlert size={14} strokeWidth={2} className="mt-0.5 shrink-0 text-warning" />
                    Sedang dalam transaksi. Selesaikan atau batalkan dulu di halaman Pesanan.
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <Link
                    to={`/barang/${item.id}`}
                    className="chip chip-idle min-h-11 flex-1 justify-center rounded-control px-1.5 text-caption"
                  >
                    <Eye className="hidden min-[380px]:block" size={15} strokeWidth={2} />
                    Lihat
                  </Link>
                  <button
                    type="button"
                    onClick={() => bukaEdit(item)}
                    className="chip chip-idle min-h-11 flex-1 justify-center rounded-control px-1.5 text-caption"
                  >
                    <Pencil className="hidden min-[380px]:block" size={15} strokeWidth={2} />
                    Edit
                  </button>
                  {item.status === 'tersedia' && !terkunci && (
                    <button
                      type="button"
                      disabled={menyimpan}
                      onClick={() => tandai(item, 'terjual')}
                      className="chip chip-idle min-h-11 flex-1 justify-center rounded-control px-1.5 text-caption"
                    >
                      <Check className="hidden min-[380px]:block" size={15} strokeWidth={2} />
                      Terjual
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={terkunci || menyimpan}
                    onClick={() => setHapusTarget(item)}
                    aria-label={`Hapus ${item.nama}`}
                    className="chip chip-idle min-h-11 w-11 justify-center rounded-control px-0 disabled:opacity-50"
                  >
                    <Trash2 size={15} strokeWidth={2} className="text-danger" />
                  </button>
                </div>
                {item.status === 'tersedia' && !terkunci && (
                  <button type="button" disabled={menyimpan} onClick={() => setDonasi(item)}
                    className="mt-2 min-h-11 w-full rounded-control bg-lime-tint text-body font-semibold text-forest hover:bg-lime">
                    {item.donasiOtomatis ? 'Minat donasi · ' : ''}Catat donasi
                  </button>
                )}
              </article>
            )
          })}
        </div>
      )}

      {/* Edit barang */}
      <Sheet
        open={Boolean(editTarget)}
        title="Edit barang"
        onClose={() => !menyimpan && setEditTarget(null)}
      >
        <form onSubmit={simpanEdit} className="space-y-4">
          <div>
            <label className="label">Nama barang</label>
            <input
              value={draft.nama}
              onChange={(event) => setDraft((d) => ({ ...d, nama: event.target.value }))}
              className="field"
            />
          </div>

          <div>
            <label className="label">Harga jual</label>
            <input
              value={draft.harga}
              onChange={(event) => setDraft((d) => ({ ...d, harga: event.target.value }))}
              inputMode="numeric"
              className="field"
            />
            {Number(draft.harga) > 0 && (
              <p className="mt-1 text-caption text-text-muted">
                Harga jual {formatPrice(draft.harga)}
              </p>
            )}
          </div>

          <div>
            <label className="label">Kondisi</label>
            <div className="flex gap-2">
              {CONDITIONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setDraft((d) => ({ ...d, kondisi: name }))}
                  className={`chip flex-1 justify-center px-2 ${
                    draft.kondisi === name ? 'chip-active' : 'chip-idle'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Deskripsi</label>
            <textarea
              value={draft.deskripsi}
              onChange={(event) =>
                setDraft((d) => ({ ...d, deskripsi: event.target.value }))
              }
              rows={3}
              className="field resize-none py-3"
            />
          </div>

          <button type="submit" disabled={menyimpan} className="btn-primary">
            Simpan perubahan
          </button>
        </form>
      </Sheet>

      <Sheet open={Boolean(donasi)} title="Barang sudah diserahkan?"
        onClose={() => !menyimpan && setDonasi(null)}>
        <p className="text-body text-text-muted">
          Catat hanya jika penerima sudah menerima {donasi?.nama}. Barang akan ditandai
          sebagai didonasikan dan tidak bisa dipesan lagi.
        </p>
        <div className="mt-4 flex gap-2">
          <button type="button" className="btn-secondary flex-1" disabled={menyimpan}
            onClick={() => setDonasi(null)}>Batal</button>
          <button type="button" className="btn-primary flex-1" disabled={menyimpan}
            onClick={() => tandai(donasi, 'didonasikan')}>
            {menyimpan ? 'Menyimpan…' : 'Sudah diserahkan'}
          </button>
        </div>
      </Sheet>

      {/* Konfirmasi hapus */}
      <Sheet
        open={Boolean(hapusTarget)}
        title="Hapus barang?"
        onClose={() => !menyimpan && setHapusTarget(null)}
      >
        <p className="text-body text-text-muted">
          <span className="font-semibold text-forest">{hapusTarget?.nama}</span> akan
          dihapus dari daftar. Kalau barangnya masih ada, kamu bisa memasangnya lagi
          kapan saja.
        </p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            disabled={menyimpan}
            onClick={() => setHapusTarget(null)}
            className="btn-secondary flex-1"
          >
            Batal
          </button>
          <button type="button" disabled={menyimpan} onClick={konfirmasiHapus} className="btn-primary flex-1">
            <Trash2 size={18} strokeWidth={2} />
            Hapus
          </button>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-caption text-text-muted">
          <Package size={14} strokeWidth={2} className="mt-0.5 shrink-0" />
          Barang yang sedang dalam transaksi tidak bisa dihapus.
        </p>
      </Sheet>
    </Page>
  )
}
