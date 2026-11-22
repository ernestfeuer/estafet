import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock, Megaphone, PackageSearch, Plus, Wallet } from 'lucide-react'
import Page from '../components/Page.jsx'
import Sheet from '../components/Sheet.jsx'
import SmartImage from '../components/SmartImage.jsx'
import ProductImage from '../components/ProductImage.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { formatPrice } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

export default function Wanted() {
  const {
    requests,
    items,
    currentUser,
    addRequest,
    getUser,
    showToast,
  } = useApp()

  const [formOpen, setFormOpen] = useState(false)
  const [offerFor, setOfferFor] = useState(null)
  const [draft, setDraft] = useState({ namaBarang: '', hargaMaks: '', catatan: '' })
  const [error, setError] = useState(false)

  const myItems = items.filter(
    (item) => item.sellerId === currentUser.id && item.status === 'tersedia'
  )

  const onPostRequest = (event) => {
    event.preventDefault()
    if (!draft.namaBarang.trim() || !String(draft.hargaMaks).trim()) {
      setError(true)
      return
    }
    addRequest({
      buyerId: currentUser.id,
      namaBarang: draft.namaBarang.trim(),
      hargaMaks: Number(draft.hargaMaks) || 0,
      catatan: draft.catatan.trim(),
    })
    setDraft({ namaBarang: '', hargaMaks: '', catatan: '' })
    setError(false)
    setFormOpen(false)
    showToast('Permintaanmu sudah dipasang')
  }

  const onSendOffer = () => {
    setOfferFor(null)
    showToast('Tawaranmu terkirim')
  }

  return (
    <Page width="medium">
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
          <Megaphone size={24} strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h1 className="text-title text-forest">Papan Dicari</h1>
          <p className="mt-0.5 text-body text-text-muted">
            Tulis barang yang kamu cari. Siapa tahu teman kampusmu punya.
          </p>
        </div>
      </header>

      <button
        type="button"
        onClick={() => setFormOpen(true)}
        className="btn-primary mt-4 lg:max-w-[280px]"
      >
        <Plus size={20} strokeWidth={2} />
        Pasang Permintaan
      </button>

      {requests.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            art="search"
            title="Belum ada permintaan"
            description="Jadilah yang pertama memasang permintaan di sini."
            action={
              <button type="button" onClick={() => setFormOpen(true)} className="btn-primary">
                Pasang Permintaan
              </button>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2 lg:gap-4">
          {requests.map((request) => {
            const buyer = getUser(request.buyerId)
            return (
              <article key={request.id} className="card overflow-hidden">
                <div className="flex items-start gap-3 p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
                    <PackageSearch size={20} strokeWidth={2} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="text-card text-forest">
                      Dicari: {request.namaBarang}
                    </h2>
                    <p className="mt-1 inline-flex items-center gap-1 rounded-chip bg-lime-tint px-2.5 py-1 text-price text-forest">
                      <Wallet size={14} strokeWidth={2} />
                      Maksimal {formatPrice(request.hargaMaks)}
                    </p>
                  </div>
                </div>

                {request.catatan && (
                  <p className="mx-4 mb-4 rounded-photo bg-cream px-3 py-2 text-body text-text-muted">
                    {request.catatan}
                  </p>
                )}

                <div className="flex items-center gap-2 border-t border-border px-4 py-3">
                  <SmartImage
                    avatar={buyer?.avatar}
                    alt={buyer?.nama || 'Mahasiswa'}
                    className="h-7 w-7 rounded-chip"
                  />
                  <span className="min-w-0 flex-1 truncate text-caption text-text-muted">
                    {buyer ? buyer.nama : 'Mahasiswa'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-caption text-text-muted">
                    <Clock size={14} strokeWidth={2} />
                    {request.waktu}
                  </span>
                </div>

                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() => setOfferFor(request)}
                    className="btn-secondary w-full"
                  >
                    Saya punya barangnya
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <Sheet open={formOpen} title="Pasang Permintaan" onClose={() => setFormOpen(false)}>
        <form onSubmit={onPostRequest} className="space-y-4">
          <div>
            <label className="label">Nama barang</label>
            <input
              value={draft.namaBarang}
              onChange={(event) => setDraft({ ...draft, namaBarang: event.target.value })}
              placeholder="Misalnya: Kipas angin"
              className="field"
            />
            {error && !draft.namaBarang.trim() && (
              <p className="mt-1 text-caption font-semibold text-danger">Isi bagian ini dulu ya</p>
            )}
          </div>

          <div>
            <label className="label">Harga maksimal</label>
            <input
              value={draft.hargaMaks}
              onChange={(event) => setDraft({ ...draft, hargaMaks: event.target.value })}
              inputMode="numeric"
              placeholder="100000"
              className="field"
            />
            {error && !String(draft.hargaMaks).trim() && (
              <p className="mt-1 text-caption font-semibold text-danger">Isi bagian ini dulu ya</p>
            )}
          </div>

          <div>
            <label className="label">Catatan</label>
            <input
              value={draft.catatan}
              onChange={(event) => setDraft({ ...draft, catatan: event.target.value })}
              placeholder="Misalnya: Yang penting dekat kampus"
              className="field"
            />
          </div>

          <button type="submit" className="btn-primary">
            Pasang Permintaan
          </button>
        </form>
      </Sheet>

      <Sheet
        open={Boolean(offerFor)}
        title={offerFor ? `Tawarkan ke "${offerFor.namaBarang}"` : ''}
        onClose={() => setOfferFor(null)}
      >
        {myItems.length === 0 ? (
          <EmptyState
            art="box"
            title="Kamu belum punya barang"
            description="Pasang barangmu dulu, baru bisa ditawarkan ke permintaan ini."
            action={
              <Link to="/jual" className="btn-primary">
                Jual Barang
              </Link>
            }
          />
        ) : (
          <div className="space-y-2">
            <p className="text-caption text-text-muted">Pilih barangmu untuk ditawarkan.</p>
            {myItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSendOffer(item)}
                className="flex w-full items-center gap-3 rounded-photo border border-border p-2 text-left transition-colors duration-150 hover:border-forest hover:bg-lime-tint"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-thumb bg-lime-tint">
                  <ProductImage item={item} className="h-full w-full" />
                </div>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-card text-forest">{item.nama}</span>
                  <span className="text-price text-forest">{formatPrice(item.harga)}</span>
                </span>
              </button>
            ))}
          </div>
        )}
      </Sheet>
    </Page>
  )
}
