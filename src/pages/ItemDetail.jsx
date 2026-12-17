import { useNavigate, useParams } from 'react-router-dom'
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
import ProductImage from '../components/ProductImage.jsx'
import Stepper from '../components/Stepper.jsx'
import StatusChip from '../components/StatusChip.jsx'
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
    transactionSteps,
    createOrder,
    startInquiry,
    showToast,
    currentUser,
    butuhAuth,
    laporkan,
  } = useApp()

  const [chatOpen, setChatOpen] = useState(false)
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
      </Page>
    )
  }

  const isFavorite = favorites.includes(item.id)
  // Barang milik sendiri tidak bisa ditanya atau dipesan.
  const isMine = item.sellerId === currentUser.id
  const transaction = transactions.find(
    (t) => t.itemId === item.id && t.status !== 'Dibatalkan'
  )
  const stepIndex = transaction ? transactionSteps.indexOf(transaction.status) : 0
  const hemat = item.hargaBaru > item.harga ? item.hargaBaru - item.harga : 0

  // "Tanya" hanya membuka chat. Tidak mengunci barang, tidak membuat transaksi.
  const onAsk = async () => {
    if (isMine) return
    const thread = await startInquiry(item.id)
    if (!thread) {
      showToast('Percakapan tidak bisa dibuka')
      return
    }
    setActiveThread(thread)
    setChatOpen(true)
  }

  // "Pesan" baru menahan barang 24 jam dan membuat transaksi.
  const onOrder = async () => {
    if (isMine) return
    const created = await createOrder(item.id, currentUser.id)
    if (!created) {
      showToast('Barang ini sedang tidak tersedia')
      return
    }
    if (created.buyerId !== currentUser.id) {
      showToast('Barang ini sedang dipesan pembeli lain')
      return
    }
    showToast('Barang ditahan 24 jam. Lanjutkan di halaman Pesanan.')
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
          onClick={() => navigate(-1)}
          aria-label="Kembali"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-surface text-forest shadow-float transition-colors duration-150 hover:bg-lime-tint"
        >
          <ArrowLeft size={20} strokeWidth={2} />
        </button>
        <span className="flex-1 text-center text-body font-bold text-forest lg:text-left">
          Detail barang
        </span>
        <button
          type="button"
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
        <div className="lg:sticky lg:top-8">
          <div className="relative overflow-hidden rounded-banner bg-lime-tint">
            <ProductImage
              item={item}
              className={`aspect-square w-full ${item.status === 'tersedia' ? '' : 'opacity-60'}`}
              iconSize={40}
            />
            <div className="absolute left-3 top-3 flex flex-wrap gap-2">
              <StatusChip status={item.status} />
              <span className="inline-flex items-center rounded-chip bg-surface px-2.5 py-1 text-caption font-semibold text-forest">
                {item.kondisi}
              </span>
            </div>
          </div>
        </div>

        <div>
          <h1 className="mt-4 text-title text-forest lg:mt-0">{item.nama}</h1>
          <p className="mt-1 text-hero text-forest">{formatPrice(item.harga)}</p>

          {hemat > 0 && (
            <p className="mt-2 inline-flex rounded-chip bg-lime-tint px-3 py-1.5 text-caption font-semibold text-forest">
              Hemat {formatPrice(hemat)} dari harga baru {formatPrice(item.hargaBaru)}
            </p>
          )}

          <p className="mt-3 text-body text-forest">{item.deskripsi}</p>

          <section className="card mt-4 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
                <Camera size={18} strokeWidth={2} />
              </span>
              <h2 className="text-card text-forest">Bukti kondisi</h2>
            </div>

            {item.buktiKondisi ? (
              <>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {[
                    { key: 'depan', label: 'Depan' },
                    { key: 'detail', label: 'Detail' },
                    { key: 'cacat', label: 'Kekurangan' },
                  ].map(({ key, label }) => {
                    const src = item.buktiKondisi.foto?.[key]
                    if (!src) return null
                    return (
                      <figure key={key} className="min-w-0">
                        <img
                          src={src}
                          alt={`Foto ${label} barang`}
                          className="aspect-square w-full rounded-thumb object-cover"
                        />
                        <figcaption className="mt-1 text-center text-caption text-text-muted">
                          {label}
                        </figcaption>
                      </figure>
                    )
                  })}
                </div>
                <p className="mt-2 text-caption text-text-muted">
                  Kekurangan: {item.buktiKondisi.kekurangan || 'Tidak ada'}
                </p>
                <ul className="mt-2 space-y-1 text-caption text-text-muted">
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} strokeWidth={2} className="text-success" />
                    {item.buktiKondisi.checklist?.fungsiNormal
                      ? 'Fungsi utama normal'
                      : 'Ada fungsi yang tidak normal'}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} strokeWidth={2} className="text-success" />
                    {item.buktiKondisi.checklist?.lengkap
                      ? 'Kelengkapan lengkap'
                      : 'Ada kelengkapan yang kurang'}
                  </li>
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
            <InfoRow
              icon={<MapPin size={20} strokeWidth={2} />}
              label="Lokasi serah-terima"
              value={item.lokasiSerahTerima}
            />
            <InfoRow
              icon={<MapPin size={20} strokeWidth={2} />}
              label="Jarak dari kampus"
              value={formatDistance(item.jarakM)}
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
                    {formatRating(seller.rating)}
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

          <section className="card mt-4 p-4">
            <h2 className="text-card text-forest">Proses serah-terima</h2>
            <p className="mb-4 mt-1 text-caption text-text-muted">
              Tiga langkah sederhana supaya kamu dan penjual satu paham.
            </p>
            <Stepper
              steps={transactionSteps}
              currentIndex={stepIndex < 0 ? 0 : stepIndex}
            />
          </section>

          {/* Ponsel: bar melayang di atas navigasi. Desktop: menempel di akhir kolom kanan. */}
          <div className="fixed bottom-4 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 px-4 lg:static lg:left-auto lg:mt-5 lg:w-full lg:max-w-none lg:translate-x-0 lg:px-0">
            <div className="flex items-center gap-3 rounded-bar bg-surface p-3 shadow-float lg:border lg:border-border lg:p-4 lg:shadow-none">
              <div className="hidden min-w-0 pl-1 sm:block lg:hidden xl:block">
                <p className="text-caption text-text-muted">Harga</p>
                <p className="text-price text-forest">{formatPrice(item.harga)}</p>
              </div>
              {isMine ? (
                <p className="flex-1 rounded-control bg-cream px-3 py-3 text-center text-caption font-semibold text-text-muted">
                  Ini barangmu sendiri
                </p>
              ) : (
                <>
                  <button type="button" onClick={onAsk} className="btn-secondary flex-1">
                    <MessageCircle size={20} strokeWidth={2} />
                    Tanya
                  </button>
                  <button
                    type="button"
                    onClick={onOrder}
                    disabled={item.status !== 'tersedia'}
                    className="btn-primary flex-1 disabled:opacity-40"
                  >
                    <ShoppingBag size={20} strokeWidth={2} />
                    {item.status === 'tersedia' ? 'Pesan' : 'Tidak tersedia'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <ChatSheet
        open={chatOpen}
        thread={activeThread}
        onClose={() => setChatOpen(false)}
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
      <span className="text-right text-body font-semibold text-forest">{value}</span>
    </div>
  )
}
