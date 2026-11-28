import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  ClipboardList,
  Clock,
  Gift,
  MessageCircle,
  ShoppingBag,
  Store,
  XCircle,
} from 'lucide-react'
import Page from '../components/Page.jsx'
import ProductImage from '../components/ProductImage.jsx'
import SmartImage from '../components/SmartImage.jsx'
import StatusChip from '../components/StatusChip.jsx'
import RatingForm from '../components/RatingForm.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ChatSheet from '../components/ChatSheet.jsx'
import PaymentQr from '../components/PaymentQr.jsx'
import { formatPrice, formatWaktu } from '../utils/format.js'
import {
  KOMISI_SIMULASI,
  labelBayar,
  statusBayar,
  teksQr,
  terimaPenjual,
} from '../utils/pembayaran.js'
import { useApp } from '../context/AppContext.jsx'

const TABS = [
  { key: 'dibeli', label: 'Dibeli', icon: ShoppingBag },
  { key: 'dijual', label: 'Dijual', icon: Store },
  { key: 'chat', label: 'Chat', icon: MessageCircle },
]

export default function Orders() {
  const {
    transactions,
    items,
    currentUser,
    reviews,
    threads,
    messages,
    getUser,
    advanceTransaction,
    bayarQR,
    konfirmasiBayarQR,
    cancelTransaction,
    setTransactionStatus,
    setItemStatus,
    addReview,
    showToast,
  } = useApp()

  const [tab, setTab] = useState('dibeli')
  const [activeThread, setActiveThread] = useState(null)
  const [chatOpen, setChatOpen] = useState(false)

  const getItem = (id) => items.find((item) => item.id === id)

  // Percakapan yang melibatkan pengguna, terbaru di atas.
  const threadList = threads
    .filter((t) => t.buyerId === currentUser.id || t.sellerId === currentUser.id)
    .slice()
    .sort((a, b) => (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0))

  const pesanTerakhir = (threadId) => {
    const isi = messages.filter((m) => m.threadId === threadId)
    return isi.length > 0 ? isi[isi.length - 1] : null
  }

  const belumDibaca = (threadId) =>
    messages.filter(
      (m) =>
        m.threadId === threadId &&
        m.senderId !== currentUser.id &&
        m.dibaca === false
    ).length

  const bukaChat = (thread) => {
    setActiveThread(thread)
    setChatOpen(true)
  }

  const list = transactions.filter((transaction) => {
    if (tab === 'chat') return false
    const item = getItem(transaction.itemId)
    if (!item) return false
    return tab === 'dibeli'
      ? transaction.buyerId === currentUser.id
      : item.sellerId === currentUser.id
  })

  // Hanya peran yang berhak yang melihat tombol. Penjual menyerahkan,
  // pembeli yang menyatakan "Barang diterima".
  const aksiBerikut = (transaction) => {
    if (transaction.status === 'Kesepakatan') return 'Tandai sudah bertemu'
    if (transaction.status === 'Bertemu' && tab === 'dijual')
      return 'Barang sudah diserahkan'
    if (transaction.status === 'Diserahkan' && tab === 'dibeli')
      return 'Barang diterima'
    return null
  }

  const pesanMenunggu = (transaction) => {
    if (transaction.status === 'Bertemu' && tab === 'dibeli')
      return 'Penjual akan menandai barang sudah diserahkan.'
    if (transaction.status === 'Diserahkan' && tab === 'dijual')
      return 'Menunggu pembeli menekan "Barang diterima".'
    return null
  }

  const onAdvance = async (transaction) => {
    const updated = await advanceTransaction(transaction.id, currentUser.id)
    if (!updated) {
      showToast('Kamu belum bisa memajukan status ini')
      return
    }
    if (updated.status === 'Diserahkan') {
      showToast('Menunggu pembeli menekan "Barang diterima"')
    }
    if (updated.status === 'Selesai') {
      showToast('Transaksi selesai. Jangan lupa beri rating.')
    }
  }

  const onBayar = async (transaction) => {
    const updated = await bayarQR(transaction.id, currentUser.id)
    if (updated) {
      showToast('Pembayaran QR dicatat. Menunggu konfirmasi penjual.')
    }
  }

  const onKonfirmasiBayar = async (transaction) => {
    const updated = await konfirmasiBayarQR(transaction.id, currentUser.id)
    if (updated) {
      showToast('Pembayaran dikonfirmasi. Transaksi bisa dilanjutkan.')
    }
  }

  const onCancel = async (transaction) => {
    const updated = await cancelTransaction(transaction.id, currentUser.id)
    if (updated) showToast('Pesanan dibatalkan')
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

      {tab === 'chat' ? (
        threadList.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              art="box"
              title="Belum ada percakapan"
              description="Buka barang lalu tekan Tanya untuk mulai chat dengan penjual."
              action={
                <Link to="/" className="btn-primary">
                  Cari Barang
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-3 lg:grid-cols-2 lg:gap-4">
            {threadList.map((thread) => {
              const lawan =
                thread.buyerId === currentUser.id ? thread.sellerId : thread.buyerId
              const orang = getUser(lawan)
              const item = getItem(thread.itemId)
              const terakhir = pesanTerakhir(thread.id)
              const belum = belumDibaca(thread.id)

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => bukaChat(thread)}
                  className="card flex items-center gap-3 p-3 text-left transition-colors duration-150 hover:bg-lime-tint"
                >
                  <SmartImage
                    avatar={orang?.avatar}
                    alt={orang?.nama || 'Mahasiswa'}
                    className="h-11 w-11 shrink-0 rounded-chip"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-card text-forest">
                        {orang ? orang.nama : 'Mahasiswa'}
                      </p>
                      {belum > 0 && (
                        <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-chip bg-lime px-1.5 text-caption font-bold text-forest">
                          {belum}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-caption text-text-muted">
                      {item ? item.nama : 'Barang'}
                    </p>
                    <p className="mt-0.5 truncate text-caption text-text-muted">
                      {terakhir ? terakhir.teks : 'Belum ada pesan'}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        )
      ) : list.length === 0 ? (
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
            const nextLabel = aksiBerikut(transaction)
            const menunggu = pesanMenunggu(transaction)
            const bayar = statusBayar(transaction)
            const perluQr =
              tab === 'dibeli' &&
              ['Kesepakatan', 'Bertemu'].includes(transaction.status) &&
              bayar !== 'lunas'
            const tungguKonfirmasi =
              tab === 'dijual' &&
              bayar === 'menunggu' &&
              !['Dibatalkan', 'Selesai'].includes(transaction.status)
            const bisaLanjut =
              transaction.status !== 'Kesepakatan' || bayar === 'lunas'
            const sisaJam =
              transaction.status === 'Kesepakatan' && transaction.holdExpiresAt
                ? Math.max(
                    0,
                    Math.ceil((transaction.holdExpiresAt - Date.now()) / 3600000)
                  )
                : null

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
                      <span className="text-caption font-semibold text-text-muted">
                        {labelBayar(transaction)}
                      </span>
                      <span className="text-caption text-text-muted">
                        {formatWaktu(transaction.waktu)}
                      </span>
                      {sisaJam !== null && (
                        <span className="inline-flex items-center gap-1 text-caption font-semibold text-warning">
                          <Clock size={12} strokeWidth={2} />
                          Ditahan {sisaJam} jam
                        </span>
                      )}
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
                  {menunggu && (
                    <p className="rounded-photo bg-cream px-3 py-2 text-caption text-text-muted">
                      {menunggu}
                    </p>
                  )}

                  {transaction.status === 'Dibatalkan' && (
                    <p className="rounded-photo bg-danger-bg px-3 py-2 text-caption font-semibold text-danger">
                      Pesanan dibatalkan
                      {transaction.alasanBatal
                        ? `: ${transaction.alasanBatal.toLowerCase()}`
                        : '.'}
                    </p>
                  )}

                  {perluQr && (
                    <div className="rounded-photo border border-border bg-lime-tint p-3">
                      <p className="mb-2 text-caption font-semibold text-forest">
                        Bayar lewat QR
                      </p>
                      <PaymentQr
                        teks={teksQr(transaction, item, item.harga)}
                        harga={item.harga}
                      />
                      <button
                        type="button"
                        onClick={() => onBayar(transaction)}
                        disabled={bayar === 'menunggu'}
                        className="btn-primary mt-2 w-full disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {bayar === 'menunggu'
                          ? 'Menunggu konfirmasi penjual'
                          : 'Saya sudah bayar'}
                      </button>
                    </div>
                  )}

                  {tungguKonfirmasi && (
                    <div className="rounded-photo bg-warning-bg p-3">
                      <p className="text-caption font-semibold text-warning">
                        Pembeli menandai sudah bayar. Periksa bukti lalu konfirmasi.
                      </p>
                      <button
                        type="button"
                        onClick={() => onKonfirmasiBayar(transaction)}
                        className="btn-primary mt-2 w-full"
                      >
                        Konfirmasi pembayaran
                      </button>
                    </div>
                  )}

                  {tab === 'dijual' && transaction.status !== 'Dibatalkan' && (
                    <p className="rounded-photo bg-cream px-3 py-2 text-caption text-text-muted">
                      Kamu terima {formatPrice(terimaPenjual(item.harga))} setelah
                      komisi simulasi {Math.round(KOMISI_SIMULASI * 100)}%.
                    </p>
                  )}

                  {nextLabel && (
                    <button
                      type="button"
                      onClick={() => onAdvance(transaction)}
                      disabled={!bisaLanjut}
                      title={
                        bisaLanjut
                          ? undefined
                          : 'Selesaikan pembayaran QR dulu'
                      }
                      className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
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

                  {['Kesepakatan', 'Bertemu'].includes(transaction.status) && (
                    <button
                      type="button"
                      onClick={() => onCancel(transaction)}
                      className="btn-secondary w-full"
                    >
                      <XCircle size={18} strokeWidth={2} />
                      Batalkan pesanan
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

      <ChatSheet
        open={chatOpen}
        thread={activeThread}
        onClose={() => setChatOpen(false)}
      />
    </Page>
  )
}
