import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  MapPin,
  Clock,
  MessageCircle,
  ShoppingBag,
  Store,
  XCircle,
} from 'lucide-react'
import Sheet from '../components/Sheet.jsx'
import Stepper from '../components/Stepper.jsx'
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
    nowTick,
    transactionSteps,
    jumlahBelumDibaca,
    startInquiry,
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
    addReview,
    showToast,
  } = useApp()

  const [params, setParams] = useSearchParams()
  const tab = TABS.find((item) => item.key === params.get('tab'))?.key || 'dibeli'
  const [activeThread, setActiveThread] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [pending, setPending] = useState(false)
  const getItem = (id) => items.find((item) => item.id === id)

  const summary = new Map()
  for (const message of messages) {
    const info = summary.get(message.threadId) || { unread: 0 }
    if (!message.dibaca && message.senderId !== currentUser.id) info.unread++
    if (!info.last || (message.createdAt || 0) >= (info.last.createdAt || 0)) info.last = message
    summary.set(message.threadId, info)
  }
  const latest = (thread) => summary.get(thread.id)?.last?.createdAt || Number(thread.updatedAt) || 0
  const threadList = threads
    .filter((t) => t.buyerId === currentUser.id || t.sellerId === currentUser.id)
    .sort((a, b) => latest(b) - latest(a))

  const run = async (transaction, action) => {
    if (pending) return
    setPending(true)
    try {
      await action(transaction)
    } finally {
      setPending(false)
    }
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
    setCancelTarget(null)
    showToast(updated ? 'Pesanan dibatalkan' : 'Pesanan belum bisa dibatalkan. Periksa status terbaru.')
  }

  const onSubmitRating = async (transaction, item, rating) => {
    const targetId = tab === 'dibeli' ? item.sellerId : transaction.buyerId
    const saved = await addReview({
      transactionId: transaction.id,
      toUserId: targetId,
      fromUserId: currentUser.id,
      skor: rating.skor,
      komentar: rating.komentar,
    })
    if (saved) showToast('Terima kasih atas ulasanmu.')
    return saved
  }

  return (
    <Page width="medium">
      <header>
        <h1 className="text-title text-forest">Pesanan</h1>
        <p className="mt-1 text-body text-text-muted">Atur pertemuan dan pantau serah terima barang.</p>
      </header>

      <div className="mt-5 flex gap-1 rounded-photo bg-frame p-1 sm:max-w-[480px]">
        {TABS.map((item) => {
          const Icon = item.icon
          const active = tab === item.key
          return (
            <button
              key={item.key}
              type="button"
              aria-label={item.label}
              aria-pressed={active}
              onClick={() => setParams({ tab: item.key }, { replace: true })}
              className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-control text-body font-semibold transition-colors duration-150 ${
                active ? 'bg-surface text-forest shadow-pill' : 'text-text-muted hover:text-forest'
              }`}
            >
              <Icon className="hidden min-[370px]:block" size={16} />
              {item.label}
              {item.key === 'chat' && jumlahBelumDibaca > 0 && (
                <span className="rounded-chip bg-forest px-1.5 text-caption text-white">
                  {jumlahBelumDibaca > 99 ? '99+' : jumlahBelumDibaca}
                </span>
              )}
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
          <div className="mt-5 grid gap-3 md:grid-cols-2 lg:gap-4">
            {threadList.map((thread) => {
              const lawan =
                thread.buyerId === currentUser.id ? thread.sellerId : thread.buyerId
              const orang = getUser(lawan)
              const item = getItem(thread.itemId)
              const { last: terakhir, unread: belum } = summary.get(thread.id) || { unread: 0 }

              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => setActiveThread(thread)}
                  className="card flex min-w-0 items-center gap-3 p-3 text-left transition-colors duration-150 hover:bg-lime-tint"
                >
                  <SmartImage
                    src={orang?.fotoUrl}
                    avatar={orang?.avatar}
                    alt={orang?.nama || 'Mahasiswa'}
                    className="h-11 w-11 shrink-0 rounded-chip"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-card text-forest">
                        {orang ? orang.nama : 'Mahasiswa'}
                      </p>
                      <span className="ml-auto shrink-0 text-caption text-text-muted">{terakhir?.waktu}</span>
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
                      {terakhir?.senderId === currentUser.id && 'Kamu · '}{terakhir?.teks || 'Belum ada pesan'}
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
            description={tab === 'dibeli' ? 'Temukan barang yang kamu butuhkan.' : 'Pasang iklan agar pembeli bisa menemukan barangmu.'}
            action={
              <Link to={tab === 'dibeli' ? '/' : '/jual'} className="btn-primary">
                {tab === 'dibeli' ? 'Cari Barang' : 'Jual Barang'}
              </Link>
            }
          />
        </div>
      ) : (
        <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
          {list.map((transaction) => {
            const item = getItem(transaction.itemId)
            const reviewed = reviews.some((r) => r.transactionId === transaction.id && r.fromUserId === currentUser.id)
            const conversation = threadList.find((t) => t.itemId === item.id && t.buyerId === transaction.buyerId)
            const step = transactionSteps.indexOf(transaction.status)
            const lewatBatas = transaction.status === 'Kesepakatan' &&
              Boolean(transaction.holdExpiresAt) && transaction.holdExpiresAt <= nowTick
            const nextLabel = !lewatBatas && aksiBerikut(transaction)
            const menunggu = pesanMenunggu(transaction)
            const bayar = statusBayar(transaction)
            const perluQr =
              !lewatBatas &&
              tab === 'dibeli' &&
              ['Kesepakatan', 'Bertemu'].includes(transaction.status) &&
              bayar === 'belum'
            const tungguKonfirmasi =
              !lewatBatas &&
              tab === 'dijual' &&
              bayar === 'menunggu' &&
              !['Dibatalkan', 'Selesai'].includes(transaction.status)
            const bisaLanjut =
              transaction.status !== 'Kesepakatan' || bayar === 'lunas'
            const sisaJam =
              transaction.status === 'Kesepakatan' && transaction.holdExpiresAt
                ? Math.max(
                    0,
                    Math.ceil((transaction.holdExpiresAt - nowTick) / 3600000)
                  )
                : null

            const counterpartId =
              tab === 'dibeli' ? item.sellerId : transaction.buyerId
            const counterpart = getUser(counterpartId)

            return (
              <article key={transaction.id} className="card min-w-0 overflow-hidden p-1">
                <div className="flex gap-3 p-3">
                  <div className="h-20 w-20 shrink-0 overflow-hidden rounded-thumb bg-lime-tint">
                    <ProductImage item={item} className="h-full w-full" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/barang/${item.id}`}
                      className="line-clamp-2 break-words text-card text-forest hover:underline"
                    >
                      {item.nama}
                    </Link>
                    <p className="mt-1 text-price text-forest">{formatPrice(item.harga)}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <StatusChip status={transaction.status} />
                      <span className="text-caption font-semibold text-text-muted">
                        {transaction.status !== 'Dibatalkan' && labelBayar(transaction)}
                      </span>
                      <span className="text-caption text-text-muted">
                        {formatWaktu(transaction.waktu)}
                      </span>
                      {sisaJam > 0 && (
                        <span className="inline-flex items-center gap-1 text-caption font-semibold text-warning">
                          <Clock size={12} strokeWidth={2} />
                          Sisa waktu hingga {sisaJam} jam
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {step >= 0 && (
                  <div className="mx-3 border-y border-border py-4">
                    <Stepper steps={transactionSteps} currentIndex={step} />
                  </div>
                )}

                <div className="flex items-center gap-2 px-3 py-3">
                  <SmartImage
                    src={counterpart?.fotoUrl}
                    avatar={counterpart?.avatar}
                    alt={counterpart?.nama || 'Mahasiswa'}
                    className="h-10 w-10 shrink-0 rounded-chip"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-caption text-text-muted">{tab === 'dibeli' ? 'Penjual' : 'Pembeli'}</p>
                    <p className="truncate text-card text-forest">{counterpart?.nama || 'Mahasiswa'}</p>
                  </div>
                  {(conversation || tab === 'dibeli') && (
                    <button type="button" className="btn-dark" disabled={pending}
                      onClick={() => run(transaction, async () => {
                        const thread = conversation || await startInquiry(item.id)
                        if (thread) setActiveThread(thread)
                      })}>
                      <MessageCircle size={16} /> Chat
                    </button>
                  )}
                </div>

                <div className="space-y-2 px-3 pb-3">
                  {step >= 0 && transaction.status !== 'Selesai' && (
                    <p className="flex items-center gap-2 pb-1 text-body text-text-muted">
                      <MapPin size={17} /> {item.lokasiSerahTerima}
                    </p>
                  )}
                  {lewatBatas ? (
                    <div className="rounded-photo bg-warning-bg p-3 text-body">
                      <p>Batas waktu 24 jam sudah lewat. Server belum mengonfirmasi pembatalan pesanan ini.</p>
                      <button type="button" className="btn-text mt-2" onClick={() => window.location.reload()}>
                        Perbarui status
                      </button>
                    </div>
                  ) : tab === 'dibeli' && bayar === 'menunggu' && step === 0 && (
                    <p className="rounded-photo bg-lime-tint p-3 text-body">Simulasi tercatat. Tunggu konfirmasi penjual sebelum melanjutkan.</p>
                  )}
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
                        Simulasi pembayaran QRIS
                      </p>
                      <PaymentQr harga={item.harga} />
                      <button
                        type="button"
                        onClick={() => run(transaction, onBayar)}
                        disabled={pending}
                        className="btn-primary mt-2 w-full disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Tandai sudah bayar (simulasi)
                      </button>
                    </div>
                  )}

                  {tungguKonfirmasi && (
                    <div className="rounded-photo bg-warning-bg p-3">
                      <p className="text-caption font-semibold text-warning">
                        Pembeli menandai simulasi pembayaran. Tidak ada dana yang ditransfer.
                      </p>
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => run(transaction, onKonfirmasiBayar)}
                        className="btn-primary mt-2 w-full"
                      >
                        Konfirmasi simulasi
                      </button>
                    </div>
                  )}

                  {tab === 'dijual' && transaction.status !== 'Dibatalkan' && (
                    <p className="rounded-photo bg-cream px-3 py-2 text-caption text-text-muted">
                      Perkiraan hasil penjualan {formatPrice(terimaPenjual(item.harga))} setelah
                      komisi simulasi {Math.round(KOMISI_SIMULASI * 100)}%.
                    </p>
                  )}

                  {nextLabel && bisaLanjut && (
                    <button
                      type="button"
                      onClick={() => run(transaction, onAdvance)}
                      disabled={pending}
                      className="btn-primary disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {nextLabel}
                      <ArrowRight size={18} strokeWidth={2} />
                    </button>
                  )}

                  {['Kesepakatan', 'Bertemu'].includes(transaction.status) && (
                    <button
                      type="button"
                      disabled={pending}
                      onClick={() => setCancelTarget(transaction)}
                      className="btn-text w-full text-danger"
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

      <Sheet open={Boolean(cancelTarget)} onClose={() => !pending && setCancelTarget(null)}
        title="Batalkan pesanan?">
        <p className="text-body text-text-muted">
          Pesanan {getItem(cancelTarget?.itemId)?.nama} akan dibatalkan dan barang bisa dipesan kembali.
        </p>
        <button className="btn-primary mt-4" disabled={pending} onClick={() => setCancelTarget(null)}>
          Kembali ke pesanan
        </button>
        <button className="btn-text mt-2 w-full text-danger" disabled={pending}
          onClick={() => run(cancelTarget, onCancel)}>
          Ya, batalkan pesanan
        </button>
      </Sheet>
      <ChatSheet
        open={Boolean(activeThread)}
        thread={activeThread}
        onClose={() => setActiveThread(null)}
      />
    </Page>
  )
}
