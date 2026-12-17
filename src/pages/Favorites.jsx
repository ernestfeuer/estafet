import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Heart } from 'lucide-react'
import Page from '../components/Page.jsx'
import ItemCard from '../components/ItemCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { useApp } from '../context/AppContext.jsx'

export default function Favorites() {
  const { items, favorites } = useApp()
  const navigate = useNavigate()

  // Urutan mengikuti kapan disimpan: yang terakhir disimpan tampil lebih dulu.
  const tersimpan = [...favorites]
    .reverse()
    .map((id) => items.find((item) => item.id === id))
    .filter(Boolean)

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
        <div className="min-w-0">
          <h1 className="text-title text-forest">Favorit Saya</h1>
          <p className="mt-0.5 text-body text-text-muted">
            {tersimpan.length > 0
              ? `${tersimpan.length} barang kamu simpan`
              : 'Barang yang kamu simpan muncul di sini.'}
          </p>
        </div>
      </div>

      {tersimpan.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            art="box"
            title="Belum ada barang favorit"
            description="Tekan ikon hati di kartu barang untuk menyimpannya, lalu bandingkan harganya nanti."
            action={
              <Link to="/" className="btn-primary">
                Cari Barang
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5 md:grid-cols-3 lg:gap-y-8 xl:grid-cols-4">
            {tersimpan.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
          <p className="mt-4 flex items-center justify-center gap-1.5 text-caption text-text-muted">
            <Heart size={13} strokeWidth={2} className="fill-danger text-danger" />
            Barang yang sudah terjual tetap tersimpan sampai kamu hapus sendiri.
          </p>
        </>
      )}
    </Page>
  )
}
