import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  BadgeCheck,
  ChevronRight,
  Clock3,
  FileText,
  GraduationCap,
  HandHeart,
  Heart,
  MessageCircle,
  ShoppingBag,
  LogOut,
  Package,
  Settings,
  ShieldCheck,
  Star,
} from 'lucide-react'
import Page from '../components/Page.jsx'
import SmartImage from '../components/SmartImage.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { formatRating } from '../utils/format.js'
import { useApp } from '../context/AppContext.jsx'

export default function Profile() {
  const { currentUser, reviews, getUser, showToast, keluar, transactions, jumlahBelumDibaca, items, favorites } = useApp()
  const [allReviews, setAllReviews] = useState(false)
  const activeOrders = transactions.filter((t) =>
    [t.buyerId, t.sellerId].includes(currentUser.id) && !['Selesai', 'Dibatalkan'].includes(t.status))
  const selling = activeOrders.filter((t) => t.sellerId === currentUser.id).length
  const buying = activeOrders.length - selling
  const available = items.filter((item) => item.sellerId === currentUser.id && item.status === 'tersedia').length
  const navigate = useNavigate()

  const keluarAplikasi = async () => {
    if (!(await keluar())) return
    showToast('Kamu sudah keluar. Bisa masuk dengan akun lain.')
    navigate('/', { replace: true })
  }

  const myReviews = reviews.filter((review) => review.toUserId === currentUser.id)

  return (
    <Page width="medium">
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,310px)_minmax(0,1fr)] lg:items-start lg:gap-5">
        <div className="contents lg:block lg:space-y-4">
          {/* Kartu profil hijau hutan */}
          <header className="order-1 rounded-banner bg-forest p-4 sm:p-5">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <SmartImage
                  src={currentUser.fotoUrl}
                  avatar={currentUser.avatar}
                  alt={currentUser.nama}
                  className="h-16 w-16 rounded-chip ring-2 ring-lime"
                  iconSize={28}
                  textClass="text-[20px]"
                />
                {currentUser.terverifikasi ? (
                  <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-chip bg-success text-white ring-2 ring-forest">
                    <BadgeCheck size={16} strokeWidth={2} />
                  </span>
                ) : currentUser.statusVerifikasi === 'menunggu' ? (
                  <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-chip bg-warning text-white ring-2 ring-forest">
                    <Clock3 size={16} strokeWidth={2} />
                  </span>
                ) : null}
              </div>

              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <h1 className="text-section text-white lg:text-title">{currentUser.nama}</h1>
                <p className="mt-0.5 text-body text-on-forest-muted">
                  {[currentUser.jurusan, currentUser.angkatan && 'Angkatan ' + currentUser.angkatan].filter(Boolean).join(' · ')}
                </p>
                <p className="text-caption text-on-forest-muted">{currentUser.kampus}</p>
                <p className="mt-0.5 text-caption text-lime">
                  {currentUser.statusVerifikasi === 'menunggu'
                    ? 'Verifikasi sedang ditinjau'
                    : currentUser.statusVerifikasi === 'diverifikasi'
                      ? 'Mahasiswa terverifikasi'
                      : currentUser.statusVerifikasi === 'ditolak'
                        ? 'Verifikasi ditolak'
                        : 'Belum verifikasi kampus'}
                </p>
              </div>
            </div>

            <div className="mt-4 flex divide-x divide-white/20 border-t border-white/20 pt-3">
              <div className="grid flex-1 grid-cols-[auto_auto] items-center justify-center gap-x-2 text-center">
                <Package size={18} strokeWidth={2} className="mx-auto text-lime" />
                <p className="text-price text-white">{currentUser.jumlahTerjual}</p>
                <p className="col-span-2 text-caption text-on-forest-muted">Terjual</p>
              </div>
              <div className="grid flex-1 grid-cols-[auto_auto] items-center justify-center gap-x-2 text-center">
                <Star size={18} strokeWidth={2} className="mx-auto fill-lime text-lime" />
                <p className="text-price text-white">
                  {currentUser.rating ? formatRating(currentUser.rating) : '–'}
                </p>
                <p className="col-span-2 text-caption text-on-forest-muted">Rating</p>
              </div>
            </div>
          </header>

          <nav aria-label="Pengaturan akun" className="card order-5 divide-y divide-border px-3">
            <MenuRow icon={<Settings size={19} />} label="Ubah Profil" to="/profil/edit" />
            <MenuRow
              icon={<GraduationCap size={20} strokeWidth={2} />}
              label="Data kampus"
              to="/profil/lengkapi"
            />
            <MenuRow
              icon={<ShieldCheck size={20} strokeWidth={2} />}
              label={
                currentUser?.statusVerifikasi === 'diverifikasi'
                  ? 'Status verifikasi kampus'
                  : 'Verifikasi kampus'
              }
              to="/profil/verifikasi"
            />
            {currentUser?.peran === 'admin' && currentUser.aktif !== false && (
              <MenuRow
                icon={<ShieldCheck size={20} strokeWidth={2} />}
                label="Panel admin"
                to="/admin"
              />
            )}
            <MenuRow
              icon={<ShieldCheck size={20} strokeWidth={2} />}
              label="Kebijakan Privasi"
              to="/privasi"
            />
            <MenuRow
              icon={<FileText size={20} strokeWidth={2} />}
              label="Syarat & Ketentuan"
              to="/ketentuan"
            />
            <MenuRow
              icon={<LogOut size={20} strokeWidth={2} />}
              label="Keluar akun"
              onClick={keluarAplikasi}
            />
          </nav>

        </div>

        <div className="contents lg:block lg:space-y-5">
          <section className="card order-2 divide-y divide-border px-3">
            <Link to="/pesanan" className="flex min-h-14 items-center justify-between gap-2 py-2">
              <h2 className="text-section">Pesanan</h2>
              <span className="flex items-center gap-1 text-caption font-semibold">Lihat semua <ChevronRight size={15} /></span>
            </Link>
            <div className="grid grid-cols-3 py-3">
              {[
                ['dibeli', 'Dibeli', ShoppingBag, buying],
                ['dijual', 'Dijual', Package, selling],
                ['chat', 'Chat', MessageCircle, jumlahBelumDibaca],
              ].map(([tab, label, Icon, count]) => (
                <Link key={tab} to={'/pesanan?tab=' + tab}
                  className="flex flex-col items-center gap-1 rounded-photo py-2 text-body font-semibold hover:bg-lime-tint">
                  <Icon size={21} />
                  {label}
                  <span className="text-center text-caption font-normal text-text-muted">
                    {count} {tab === 'chat' ? 'belum dibaca' : 'aktif'}
                  </span>
                </Link>
              ))}
            </div>
            <MenuRow icon={<Package size={20} />} label="Barang Saya" to="/barang-saya" meta={available + ' tersedia'} />
            <MenuRow icon={<Heart size={20} />} label="Favorit Saya" to="/favorit" meta={favorites.length + ' disimpan'} />
          </section>
          <section className="order-3">
            <div className="flex items-center justify-between">
              <h2 className="text-section text-forest">Ulasan ({myReviews.length})</h2>
              {myReviews.length > 3 && (
                <button type="button" className="btn-text" aria-expanded={allReviews}
                  onClick={() => setAllReviews(!allReviews)}>
                  {allReviews ? 'Ringkas' : 'Lihat semua'}
                </button>
              )}
            </div>
            {myReviews.length === 0 ? (
              <div className="mt-2">
                <EmptyState
                  art="handoff"
                  title="Belum ada ulasan untukmu"
                  description="Selesaikan transaksi pertamamu, lalu rating akan muncul di sini."
                />
              </div>
            ) : (
              <div className="card mt-2 divide-y divide-border">
                {myReviews.slice(0, allReviews ? undefined : 3).map((review) => {
                  const reviewer = getUser(review.fromUserId)
                  return (
                    <article key={review.id} className="p-3">
                      <div className="flex items-center gap-2">
                        <SmartImage
                          src={reviewer?.fotoUrl}
                          avatar={reviewer?.avatar}
                          alt={reviewer?.nama || 'Mahasiswa'}
                          className="h-8 w-8 rounded-chip"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-card text-forest">
                            {reviewer ? reviewer.nama : 'Mahasiswa'}
                          </p>
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="sr-only">{review.skor} dari 5 bintang</span>
                            {Array.from({ length: 5 }).map((_, index) => (
                              <Star
                                key={index}
                                size={12}
                                strokeWidth={2}
                                className={
                                  index < review.skor
                                    ? 'fill-lime text-forest'
                                    : 'text-border'
                                }
                              />
                            ))}
                            <span className="ml-1 text-caption text-text-muted">
                              {review.waktu}
                            </span>
                          </div>
                        </div>
                      </div>
                      {review.komentar && <p className="mt-2 text-body text-forest [overflow-wrap:anywhere]">{review.komentar}</p>}
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <section className="order-4 rounded-card bg-lime-tint p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-chip bg-lime text-forest">
                <HandHeart size={20} strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-card text-forest">Estafet Kebaikan</h2>
                <p className="mt-1 text-body text-text-muted">
                  Sudah menyerahkan barang untuk donasi? Catat di Barang Saya.
                </p>
                <Link
                  to="/kebaikan"
                  className="tap-44 mt-1.5 inline-flex items-center gap-1 text-body font-semibold text-forest underline"
                >
                  Lihat detail
                  <ChevronRight size={16} strokeWidth={2} />
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Page>
  )
}

function MenuRow({ icon, label, onClick, to, meta }) {
  const isi = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center text-forest">
        {icon}
      </span>
      <span className="flex-1 text-body font-semibold text-forest">{label}</span>
      {meta && <span className="text-caption text-text-muted">{meta}</span>}
      <ChevronRight size={18} strokeWidth={2} className="text-text-muted" />
    </>
  )

  const kelas =
    'flex min-h-[52px] w-full items-center gap-2 py-2 text-left transition-colors duration-150 hover:bg-lime-tint'

  if (to) {
    return (
      <Link to={to} className={kelas}>
        {isi}
      </Link>
    )
  }

  return (
    <button type="button" onClick={onClick} className={kelas}>
      {isi}
    </button>
  )
}
