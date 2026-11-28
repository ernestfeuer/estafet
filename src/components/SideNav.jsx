import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Home as HomeIcon,
  Megaphone,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react'
import Logo from './Logo.jsx'
import SmartImage from './SmartImage.jsx'
import { useApp } from '../context/AppContext.jsx'
import { formatRating } from '../utils/format.js'

// Navigasi desktop bergaya panel terang ala referensi: brand di atas,
// kolom cari, menu dengan pil putih sebagai penanda aktif, pemisah grup,
// dan kartu pengguna di bawah. Tampil hanya pada layar >= 1024 px;
// di ponsel navigasi bawah (BottomNav) yang dipakai.
const GRUP_UTAMA = [
  { to: '/', label: 'Beranda', icon: HomeIcon },
  { to: '/buku', label: 'Buku', icon: BookOpen },
  { to: '/dicari', label: 'Papan Dicari', icon: Megaphone },
]

const GRUP_AKUN = [
  { to: '/pesanan', label: 'Pesanan', icon: Package, badge: true },
  { to: '/profil', label: 'Profil', icon: User },
]

export default function SideNav() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { currentUser, transactions } = useApp()
  const [kataCari, setKataCari] = useState('')
  const firstName = currentUser.nama.split(' ')[0]

  // Badge Pesanan: transaksi milik pengguna ini yang belum tuntas
  // (bukan Selesai/Dibatalkan), baik sebagai pembeli maupun penjual.
  const pesananAktif = transactions.filter(
    (t) =>
      (t.buyerId === currentUser.id || t.sellerId === currentUser.id) &&
      t.status !== 'Selesai' &&
      t.status !== 'Dibatalkan'
  ).length

  const grupAkun =
    currentUser?.peran === 'admin'
      ? [...GRUP_AKUN, { to: '/admin', label: 'Admin', icon: ShieldCheck }]
      : GRUP_AKUN

  const isActive = (to) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to)

  const submitCari = (e) => {
    e.preventDefault()
    const q = kataCari.trim()
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/')
  }

  const itemKelas = (active) =>
    `flex h-11 items-center gap-3 rounded-control px-3.5 text-body transition-colors duration-150 ${
      active
        ? 'bg-surface font-semibold text-forest shadow-[0_2px_10px_rgba(20,48,26,0.08)]'
        : 'font-medium text-text-muted hover:bg-white/60 hover:text-forest'
    }`

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] flex-col bg-frame px-4 py-6 lg:flex">
      <Link to="/" aria-label="Estafet, ke beranda" className="inline-flex w-fit px-1.5 py-1">
        <Logo size={34} withText textClass="text-[24px]" />
      </Link>

      <p className="mt-1 px-1.5 text-body text-text-muted">Halo, {firstName}</p>

      {/* Kolom cari: mengirim kata kunci ke Beranda lewat parameter ?q= */}
      <form
        onSubmit={submitCari}
        className="mt-4 flex h-11 shrink-0 items-center gap-2.5 rounded-control bg-white/50 px-3.5"
      >
        <Search size={18} strokeWidth={2} className="shrink-0 text-text-muted" />
        <input
          type="search"
          value={kataCari}
          onChange={(e) => setKataCari(e.target.value)}
          placeholder="Cari barang…"
          aria-label="Cari barang"
          className="w-full bg-transparent text-body text-forest placeholder:text-text-muted focus:outline-none"
        />
      </form>

      <nav className="mt-4 flex flex-col">
        {GRUP_UTAMA.map((menu) => {
          const Icon = menu.icon
          const active = isActive(menu.to)
          return (
            <NavLink key={menu.to} to={menu.to} className={itemKelas(active)}>
              <Icon size={20} strokeWidth={active ? 2.2 : 2} />
              {menu.label}
            </NavLink>
          )
        })}

        <div className="my-3 h-px bg-border/70" role="presentation" />

        {grupAkun.map((menu) => {
          const Icon = menu.icon
          const active = isActive(menu.to)
          return (
            <NavLink key={menu.to} to={menu.to} className={itemKelas(active)}>
              <Icon size={20} strokeWidth={active ? 2.2 : 2} />
              <span className="flex-1">{menu.label}</span>
              {menu.badge && pesananAktif > 0 && (
                <span className="rounded-md bg-forest px-2 py-0.5 text-caption font-bold text-white">
                  {pesananAktif}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <NavLink to="/jual" className="btn-primary mt-5">
        <Plus size={20} strokeWidth={2.4} />
        Jual Barang
      </NavLink>

      <NavLink
        to="/profil"
        className="mt-auto flex items-center gap-3 rounded-control bg-white/50 p-3 transition-colors duration-150 hover:bg-white/80"
      >
        <SmartImage
          avatar={currentUser.avatar}
          alt={currentUser.nama}
          className="h-10 w-10 shrink-0 rounded-chip ring-2 ring-lime"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-card text-forest">{currentUser.nama}</p>
          <p className="flex items-center gap-1 text-caption text-text-muted">
            <Star size={12} strokeWidth={2} className="fill-lime text-forest" />
            {formatRating(currentUser.rating)}
            <span>· {currentUser.jumlahTerjual} terjual</span>
          </p>
        </div>
      </NavLink>
    </aside>
  )
}
