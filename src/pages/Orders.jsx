import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ClipboardList, Gift, ShoppingBag, Store } from 'lucide-react'
import Page from '../components/Page.jsx'
import ProductImage from '../components/ProductImage.jsx'
import SmartImage from '../components/SmartImage.jsx'
import StatusChip from '../components/StatusChip.jsx'
import RatingForm from '../components/RatingForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { formatPrice } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

const NEXT_LABEL = {
  Kesepakatan: 'Tandai sudah bertemu',
  Bertemu: 'Tandai selesai',
}

const TABS = [
  { key: 'dibeli', label: 'Dibeli', icon: ShoppingBag },
  { key: 'dijual', label: 'Dijual', icon: Store },
]

export default function Orders() {
  const {
    transactions,
    items,
    currentUser,
    reviews,
    getUser,
    advanceTransaction,
    setTransactionStatus,
    setItemStatus,
    addReview,
    showToast,
  } = useApp()

  const [tab, setTab] = useState('dibeli')

  const getItem = (id) => items.find((item) => item.id === id)

  const list = transactions.filter((transaction) => {
    const item = getItem(transaction.itemId)
    if (!item) return false
    return tab === 'dibeli'
      ? transaction.buyerId === currentUser.id
      : item.sellerId === currentUser.id
  })

  const onAdvance = (transaction) => {
    advanceTransaction(transaction.id)
    const item = getItem(transaction.itemId)
    if (transaction.status === 'Bertemu' && item) {
      setItemStatus(item.id, 'terjual')
    }
  }

  const onDonate = (transaction) => {
    setTransactionStatus(transaction.id, 'Didonasikan')
    setItemStatus(transaction.itemId, 'didonasikan')
    showToast('Barangmu disalurkan sebagai donasi')
  }

  const onSubmitRating = (transaction, item, rating) => {
    const targetId = tab === 'dibeli' ? item.sellerId : transaction.buyerId
    addReview({
      transactionId: transaction.id,
      toUserId: targetId,
      fromUserId: currentUser.id,
      skor: rating.skor,
      komentar: rating.komentar,
    })
    showToast('Barangmu sudah diestafetkan!')
  }

  return (
    <Page width="medium">
      <header className="flex items-center gap-3">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
          <ClipboardList size={24} strokeWidth={2} />
        </span>
        <div className="min-w-0">
          <h1 className="text-title text-forest">Pesanan</h1>
          <p className="mt-0.5 text-body text-text-muted">
            Pantau proses serah-terima barangmu.
          </p>
        </div>
      </header>

      <div className="mt-4 flex gap-2 rounded-chip border border-border bg-surface p-1 lg:max-w-[420px]">
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-chip text-body font-semibold transition-colors duration-150 ${
                active ? 'bg-lime text-forest' : 'text-forest'
              }`}
            >
              <Icon size={16} strokeWidth={2} />
              {item.label}
            </button>
          )
        })}
      </div>

      {list.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            art="box"
            title="Belum ada pesanan di tab ini"
            description="Yuk cari barang dulu."
            action={
              <Link to={tab === 'dibeli' ? '/' : '/jual'} className="btn-primary">
                Cari Barang
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-4 grid gap-3 lg:grid-cols-2 lg:gap-4">
          {list.map((transaction) => {
            const item = getItem(transaction.itemId)
            const reviewed = reviews.some((r) => r.transactionId === transaction.id)
            const nextLabel = NEXT_LABEL[transaction.status]

            const counterpartId =
              tab === 'dibeli' ? item.sellerId : transaction.buyerId
            const counterpart = getUser(counterpartId)

            return (
              <article key={transaction.id} className="card overflow-hidden">
                <div className="flex gap-3 p-3">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-thumb bg-lime-tint">
                    <ProductImage item={item} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    {/* tautan teks inline: line-clamp-2 memasang overflow-hidden,
                        jadi area sentuh tidak bisa diperluas lewat pseudo-elemen */}
                    <Link
                      to={`/barang/${item.id}`}
                      className="line-clamp-2 text-card text-forest"
                    >
                      {item.nama}
                    </Link>
                    <p className="mt-1 text-price text-forest">{formatPrice(item.harga)}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusChip status={transaction.status} />
                      <span className="text-caption text-text-muted">{transaction.waktu}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t border-border px-3 py-2.5">
                  <SmartImage
                    avatar={counterpart?.avatar}
                    alt={counterpart?.nama || 'Mahasiswa'}
                    className="h-7 w-7 rounded-chip"
                  />
                  <span className="min-w-0 flex-1 truncate text-caption text-text-muted">
                    {tab === 'dibeli' ? 'Penjual' : 'Pembeli'}:{' '}
                    <span className="font-semibold text-text">
                      {counterpart ? counterpart.nama : 'Mahasiswa'}
                    </span>
                  </span>
                </div>

                <div className="space-y-2 px-3 pb-3">
                  {nextLabel && (
                    <button
                      type="button"
                      onClick={() => onAdvance(transaction)}
                      className="btn-primary"
                    >
                      {nextLabel}
                      <ArrowRight size={18} strokeWidth={2} />
                    </button>
                  )}

                  {transaction.status === 'Kesepakatan' && item.donasiOtomatis && (
                    <button
                      type="button"
                      onClick={() => onDonate(transaction)}
                      className="btn-secondary w-full"
                    >
                      <Gift size={18} strokeWidth={2} />
                      Donasikan sekarang
                    </button>
                  )}

                  {transaction.status === 'Selesai' && !reviewed && (
                    <RatingForm
                      title={tab === 'dibeli' ? 'Nilai penjualmu' : 'Nilai pembelimu'}
                      onSubmit={(rating) => onSubmitRating(transaction, item, rating)}
                    />
                  )}

                  {transaction.status === 'Selesai' && reviewed && (
                    <p className="flex items-center gap-1.5 rounded-photo bg-success-bg px-3 py-2 text-caption font-semibold text-success">
                      <Check size={14} strokeWidth={3} />
                      Terima kasih, ratingmu sudah terkirim.
                    </p>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </Page>
  )
}
