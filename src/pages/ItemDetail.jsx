import { Link, useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import {
  ArrowLeft,
  BadgeCheck,
  BookOpen,
  Camera,
  CheckCircle2,
  Clock,
  Flag,
  Heart,
  Layers,
  MapPin,
  MessageCircle,
  ShieldAlert,
  ShoppingBag,
  Star,
  Tag,
} from 'lucide-react'
import Page from '../components/Page.jsx'
import SmartImage from '../components/SmartImage.jsx'
import ProductGallery from '../components/ProductGallery.jsx'
import Sheet from '../components/Sheet.jsx'
import ChatSheet from '../components/ChatSheet.jsx'
import { formatPrice, formatDistance, formatRating } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

export default function ItemDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const {
    getItem,
    getUser,
    favorites,
    toggleFavorite,
    transactions,
    createOrder,
    startInquiry,
    showToast,
    currentUser,
    butuhAuth,
    laporkan,
  } = useApp()

  const [confirm, setConfirm] = useState(false)
  const [pending, setPending] = useState(false)
  const [activeThread, setActiveThread] = useState(null)
  const [laporkanOpen, setLaporkanOpen] = useState(false)
  const [alasanLaporan, setAlasanLaporan] = useState('')

  const item = getItem(id)
  const seller = item ? getUser(item.sellerId) : null

  if (!item || !seller) {
    return (
      <Page>
        <p className="mt-10 text-center text-body text-text-muted">
          Barang tidak ditemukan.
        </p>
        <Link to="/" className="btn-dark mx-auto mt-4 w-fit">Kembali ke katalog</Link>
      </Page>
    )
  }

  const isFavorite = favorites.includes(item.id)
  // Barang milik sendiri tidak bisa ditanya atau dipesan.
  const isMine = item.sellerId === currentUser.id
  const transaction = transactions.find(
    (t) => t.itemId === item.id && !['Dibatalkan', 'Selesai'].includes(t.status)
      && [t.buyerId, t.sellerId].includes(currentUser.id)
  )
  const hemat = item.hargaBaru > item.harga ? item.hargaBaru - item.harga : 0

  // "Tanya" hanya membuka chat. Tidak mengunci barang, tidak membuat transaksi.
  const onAsk = async () => {
    if (isMine || pending || !butuhAuth()) return
    setPending(true)
    const thread = await startInquiry(item.id)
    setPending(false)
    if (!thread) return
    setActiveThread(thread)
  }

  // "Pesan" baru menahan barang 24 jam dan membuat transaksi.
  const onOrder = async () => {
    if (isMine || pending) return
    setPending(true)
    const created = await createOrder(item.id, currentUser.id)
    setPending(false)
    setConfirm(false)
    if (!created) {
      showToast('Barang ini sedang tidak tersedia')
      return
    }
    if (created.buyerId !== currentUser.id) {
      showToast('Barang ini sedang dipesan pembeli lain')
      return
    }
    navigate('/pesanan')
  }

  const onLaporkan = async () => {
    if (!butuhAuth()) return
    if (alasanLaporan.trim().length < 10) {
      showToast('Jelaskan alasan laporan minimal 10 karakter.')
      return
    }
    const hasil = await laporkan({ itemId: item.id, alasan: alasanLaporan.trim() })
    if (hasil) {
      setAlasanLaporan('')
      setLaporkanOpen(false)
    }
  }

  return (
    <Page withBar>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate('/')}
          aria-label="Kembali"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-border bg-surface text-forest transition-colors duration-150 hover:bg-lime-tint"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </button>
        <span className="flex-1 text-center text-body font-bold text-forest lg:text-left">
          Detail barang
        </span>
        <button
          type="button"
          aria-pressed={isFavorite}
          onClick={() => toggleFavorite(item.id)}
          aria-label={isFavorite ? 'Hapus dari favorit' : 'Simpan ke favorit'}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-surface shadow-float transition-colors duration-150 hover:bg-lime-tint"
        >
          <Heart
            size={20}
            strokeWidth={2}
            className={isFavorite ? 'fill-danger text-danger' : 'text-forest'}
          />
        </button>
      </div>

      {/* Desktop: foto menempel di kiri, informasi di kanan */}
      <div className="mt-3 lg:grid lg:grid-cols-[40%_minmax(0,1fr)] lg:items-start lg:gap-6 xl:gap-10 lg:pt-2">
        <div className="mx-auto w-full max-w-[520px] lg:sticky lg:top-6">
          <ProductGallery key={id} item={item} />
        </div>

        <div className="min-w-0 [overflow-wrap:anywhere]">
          <p className="mt-4 text-caption font-semibold text-text-muted lg:mt-0">{item.kategori}</p>
          <h1 className="mt-1 text-title text-forest">{item.nama}</h1>
          <p className="mt-2 text-hero tabular-nums text-forest">{formatPrice(item.harga)}</p>

          {hemat > 0 && (
            <p className="mt-2 inline-flex rounded-thumb bg-lime-tint px-3 py-1.5 text-caption font-semibold text-forest">
              Hemat {formatPrice(hemat)} dari harga baru {formatPrice(item.hargaBaru)}
            </p>
          )}

          <div className="mt-3 flex items-center gap-2 text-body text-text-muted">
            <MapPin className="shrink-0" size={17} />
            {item.lokasiSerahTerima} · {formatDistance(item.jarakM)} dari kampus
          </div>

          <div className="action-bar fixed bottom-4 left-1/2 z-30 w-full max-w-[720px] -translate-x-1/2 px-4 lg:static lg:mt-5 lg:max-w-none lg:translate-x-0 lg:px-0">
            <div className="flex gap-2 rounded-bar bg-surface p-3 shadow-float lg:bg-transparent lg:p-0 lg:shadow-none">
              {!isMine && (
                <button type="button" onClick={onAsk} disabled={pending} className="btn-secondary flex-1 px-3">
                  <MessageCircle size={19} /> Tanya
                </button>
              )}
              {transaction || isMine ? (
                <Link className="btn-primary flex-1 px-3 text-center"
                  to={transaction ? '/pesanan?tab=' + (isMine ? 'dijual' : 'dibeli') : '/barang-saya'}>
                  {transaction ? 'Lihat pesanan' : 'Kelola barang'}
                </Link>
              ) : (
                <button type="button" disabled={pending || item.status !== 'tersedia'}
                  onClick={() => butuhAuth() && setConfirm(true)} className="btn-primary flex-1 px-3">
                  <ShoppingBag size={19} />
                  {item.status === 'tersedia' ? 'Pesan' : 'Tidak tersedia'}
                </button>
              )}
            </div>
          </div>

          <p className="mt-4 whitespace-pre-line text-body text-forest">{item.deskripsi}</p>

          <section className="card mt-4 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
                <Camera size={18} strokeWidth={2} />
              </span>
              <h2 className="text-card text-forest">Bukti kondisi</h2>
            </div>

            {item.buktiKondisi ? (
              <>
                <p className="mt-3 text-body text-forest">
                  <strong>Kekurangan menurut penjual</strong>
                  <span className="mt-1 block">{item.buktiKondisi.kekurangan || 'Belum dijelaskan'}</span>
                </p>
                <ul className="mt-3 space-y-1.5 text-body text-text-muted">
                  {[
                    ['fungsiNormal', 'Fungsi utama normal', 'Ada fungsi yang tidak normal', 'Fungsi belum dijelaskan'],
                    ['lengkap', 'Semua perlengkapan tersedia', 'Ada perlengkapan yang kurang', 'Kelengkapan belum dijelaskan'],
                  ].map(([key, yes, no, missing]) => {
                    const value = item.buktiKondisi.checklist?.[key]
                    return (
                      <li key={key} className="flex items-center gap-2">
                        {value ? <CheckCircle2 size={16} className="text-success" /> : <ShieldAlert size={16} className="text-warning" />}
                        {value == null ? missing : value ? yes : no}
                      </li>
                    )
                  })}
                  {item.buktiKondisi.checklist?.pernahDiperbaiki && (
                    <li className="flex items-center gap-1.5">
                      <ShieldAlert size={14} strokeWidth={2} className="text-warning" />
                      Pernah diperbaiki
                    </li>
                  )}
                </ul>
              </>
            ) : (
              <p className="mt-2 flex items-start gap-2 text-caption text-text-muted">
                <ShieldAlert size={16} strokeWidth={2} className="mt-0.5 shrink-0 text-warning" />
                Penjual belum mengunggah bukti kondisi. Tanyakan lewat chat
                sebelum memesan.
              </p>
            )}
          </section>

          <div className="card mt-4 divide-y divide-border">
            <InfoRow
              icon={<Clock size={20} strokeWidth={2} />}
              label="Lama pemakaian"
              value={`${item.lamaPakaianBulan} bulan`}
            />
            {item.jurusan && (
              <InfoRow
                icon={<BookOpen size={20} strokeWidth={2} />}
                label="Jurusan"
                value={item.jurusan}
              />
            )}
            {item.semester && (
              <InfoRow
                icon={<Layers size={20} strokeWidth={2} />}
                label="Semester"
                value={`Semester ${item.semester}`}
              />
            )}
            {item.mataKuliah && (
              <InfoRow
                icon={<Tag size={20} strokeWidth={2} />}
                label="Mata kuliah"
                value={item.mataKuliah}
              />
            )}
          </div>

          <section className="card mt-4 p-4">
            <div className="flex items-center gap-3">
              <SmartImage
                src={seller.fotoUrl}
                avatar={seller.avatar}
                alt={seller.nama}
                className="h-12 w-12 rounded-chip ring-2 ring-lime"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-card text-forest">{seller.nama}</p>
                  {seller.terverifikasi && (
                    <span className="inline-flex items-center gap-1 rounded-chip bg-success-bg px-2 py-1 text-caption font-semibold text-success">
                      <BadgeCheck size={14} strokeWidth={2} />
                      Terverifikasi Kampus
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-caption text-text-muted">
                  {seller.jurusan} · Angkatan {seller.angkatan}
                </p>
                <p className="text-caption text-text-muted">{seller.kampus}</p>
                <p className="mt-1 flex items-center gap-1 text-caption text-text-muted">
                  <Star size={14} strokeWidth={2} className="fill-lime text-forest" />
                  <span className="font-semibold text-forest">
                    {seller.rating ? formatRating(seller.rating) : 'Belum ada rating'}
                  </span>
                  <span>· {seller.jumlahTerjual} barang terjual</span>
                </p>
              </div>
            </div>

            {!isMine && (
              <div className="mt-3 border-t border-border pt-3">
                {!laporkanOpen ? (
                  <button
                    type="button"
                    onClick={() => setLaporkanOpen(true)}
                    className="tap-44 inline-flex items-center gap-2 text-caption font-semibold text-danger"
                  >
                    <Flag size={16} strokeWidth={2} />
                    Laporkan barang ini
                  </button>
                ) : (
                  <div>
                    <label htmlFor="alasan-laporan" className="text-caption font-semibold text-forest">
                      Alasan laporan
                    </label>
                    <textarea
                      id="alasan-laporan"
                      className="field mt-1"
                      rows={3}
                      value={alasanLaporan}
                      onChange={(e) => setAlasanLaporan(e.target.value)}
                      placeholder="Contoh: foto tidak sesuai barang atau ada informasi yang menyesatkan"
                    />
                    <div className="mt-2 flex gap-2">
                      <button type="button" onClick={onLaporkan} className="btn-primary flex-1">
                        Kirim laporan
                      </button>
                      <button
                        type="button"
                        onClick={() => setLaporkanOpen(false)}
                        className="btn-secondary flex-1"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>

        </div>
      </div>

      <Sheet open={confirm} onClose={() => !pending && setConfirm(false)} title="Konfirmasi pesanan">
        <p className="text-card [overflow-wrap:anywhere]">{item.nama} · {formatPrice(item.harga)}</p>
        <p className="mt-2 text-body text-text-muted">
          Barang akan ditahan untukmu selama 24 jam. Sepakati waktu dan tempat bertemu dengan penjual.
        </p>
        <p className="mt-3 rounded-photo bg-lime-tint p-3 text-body">
          Pembayaran QRIS masih simulasi. Tidak ada dana yang dipindahkan melalui Estafet.
        </p>
        <button type="button" className="btn-primary mt-4" onClick={onOrder} disabled={pending}>
          {pending ? 'Memesan…' : 'Pesan sekarang'}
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

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
        {icon}
      </span>
      <span className="flex-1 text-body text-text-muted">{label}</span>
      <span className="max-w-[55%] text-right text-body font-semibold text-forest">{value}</span>
    </div>
  )
}
