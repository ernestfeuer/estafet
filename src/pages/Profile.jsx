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
  History,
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
  const { currentUser, reviews, getUser, showToast, keluar } = useApp()
  const navigate = useNavigate()
  const [donationOn, setDonationOn] = useState(true)

  const keluarAplikasi = async () => {
    await keluar()
    showToast('Kamu sudah keluar. Bisa masuk dengan akun lain.')
    navigate('/', { replace: true })
  }

  const myReviews = reviews.filter((review) => review.toUserId === currentUser.id)

  return (
    <Page width="medium">
      {/*
        Ponsel: satu kolom dengan urutan seperti semula (profil → ulasan → riwayat →
        kebaikan → menu); pembungkus memakai `contents` supaya tidak mengubah alur.
        Desktop: dua kolom, profil dan menu menempel di kiri.
      */}
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-start lg:gap-5">
        <div className="contents lg:block lg:space-y-4">
          {/* Kartu profil hijau hutan */}
          <header className="order-1 rounded-banner bg-forest p-4">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <SmartImage
                  src={currentUser.fotoUrl}
                  avatar={currentUser.avatar}
                  alt={currentUser.nama}
                  className="h-20 w-20 rounded-chip ring-2 ring-lime"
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

              <div className="min-w-0 flex-1">
                <h1 className="text-title text-white">{currentUser.nama}</h1>
                <p className="mt-0.5 text-body text-on-forest-muted">
                  {currentUser.jurusan} · Angkatan {currentUser.angkatan}
                </p>
                <p className="text-caption text-on-forest-muted">{currentUser.kampus}</p>
                <p className="mt-0.5 text-caption text-lime">
                  {currentUser.statusVerifikasi === 'menunggu'
                    ? 'Klaim mahasiswa · menunggu tinjauan'
                    : currentUser.statusVerifikasi === 'diverifikasi'
                      ? 'Mahasiswa terverifikasi'
                      : currentUser.statusVerifikasi === 'ditolak'
                        ? 'Verifikasi ditolak'
                        : 'Belum verifikasi kampus'}
                </p>
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <div className="flex-1 rounded-photo bg-white/10 p-3 text-center">
                <Package size={18} strokeWidth={2} className="mx-auto text-lime" />
                <p className="mt-1 text-price text-lime">{currentUser.jumlahTerjual}</p>
                <p className="text-caption text-on-forest-muted">Terjual</p>
              </div>
              <div className="flex-1 rounded-photo bg-white/10 p-3 text-center">
                <Star size={18} strokeWidth={2} className="mx-auto fill-lime text-lime" />
                <p className="mt-1 text-price text-lime">
                  {formatRating(currentUser.rating)}
                </p>
                <p className="text-caption text-on-forest-muted">Rating</p>
              </div>
            </div>
          </header>

          <nav className="order-5 space-y-2">
            <MenuRow
              icon={<Heart size={20} strokeWidth={2} />}
              label="Favorit Saya"
              to="/favorit"
            />
            <MenuRow
              icon={<Package size={20} strokeWidth={2} />}
              label="Barang Saya"
              to="/barang-saya"
            />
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
            {currentUser?.peran === 'admin' && (
              <MenuRow
                icon={<ShieldCheck size={20} strokeWidth={2} />}
                label="Halaman Admin"
                to="/admin"
              />
            )}
            <MenuRow
              icon={<Settings size={20} strokeWidth={2} />}
              label="Ubah Profil"
              to="/profil/edit"
            />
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

          <Link to="/pesanan" className="btn-secondary order-3 w-full">
            <History size={18} strokeWidth={2} />
            Riwayat Transaksi
          </Link>
        </div>

        <div className="contents lg:block lg:space-y-5">
          <section className="order-2">
            <h2 className="text-section text-forest">Ulasan terbaru</h2>
            {myReviews.length === 0 ? (
              <div className="mt-2">
                <EmptyState
                  art="handoff"
                  title="Belum ada ulasan untukmu"
                  description="Selesaikan transaksi pertamamu, lalu rating akan muncul di sini."
                />
              </div>
            ) : (
              <div className="mt-2 grid gap-2 lg:grid-cols-2">
                {myReviews.slice(0, 3).map((review) => {
                  const reviewer = getUser(review.fromUserId)
                  return (
                    <article key={review.id} className="card p-3">
                      <div className="flex items-center gap-2">
                        <SmartImage
                          avatar={reviewer?.avatar}
                          alt={reviewer?.nama || 'Mahasiswa'}
                          className="h-8 w-8 rounded-chip"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-card text-forest">
                            {reviewer ? reviewer.nama : 'Mahasiswa'}
                          </p>
                          <div className="flex items-center gap-1">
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
                      <p className="mt-2 text-body text-forest">{review.komentar}</p>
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
                  Barang yang tidak terjual lebih dari 30 hari disalurkan ke program amal
                  kampus.
                </p>
                <Link
                  to="/kebaikan"
                  className="tap-44 mt-1.5 inline-flex items-center gap-1 text-body font-semibold text-forest underline"
                >
                  Lihat detail
                  <ChevronRight size={16} strokeWidth={2} />
                </Link>
              </div>
              <Switch
                checked={donationOn}
                onChange={() => {
                  setDonationOn(!donationOn)
                  showToast(
                    donationOn ? 'Donasi otomatis dimatikan' : 'Donasi otomatis diaktifkan'
                  )
                }}
              />
            </div>
          </section>
        </div>
      </div>
    </Page>
  )
}

function Switch({ checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label="Aktifkan donasi otomatis"
      onClick={onChange}
      className={`tap-44 relative h-8 w-14 shrink-0 rounded-chip transition-colors duration-150 ${
        checked ? 'bg-lime' : 'bg-border'
      }`}
    >
      <span
        className={`absolute top-1 h-6 w-6 rounded-chip bg-forest transition-all duration-150 ${
          checked ? 'left-7' : 'left-1'
        }`}
      />
    </button>
  )
}

function MenuRow({ icon, label, onClick, to }) {
  const isi = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-chip bg-lime-tint text-forest">
        {icon}
      </span>
      <span className="flex-1 text-body font-semibold text-forest">{label}</span>
      <ChevronRight size={18} strokeWidth={2} className="text-text-muted" />
    </>
  )

  const kelas =
    'card flex w-full items-center gap-3 p-3 text-left transition-colors duration-150 hover:bg-lime-tint'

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
