import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  BookOpen,
  Home as HomeIcon,
  LogOut,
  Megaphone,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react'
import LogoHorizontal from './LogoHorizontal.jsx'
import SmartImage from './SmartImage.jsx'
import InstallApp from './InstallApp.jsx'
import { useApp } from '../context/AppContext.jsx'
import { formatRating } from '../utils/format.js'

// Navigasi desktop bergaya panel terang ala referensi: brand di atas,
// kolom cari, menu dengan latar hijau hutan sebagai penanda aktif, pemisah grup,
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
  const { currentUser, transactions, keluar, showToast, authUser, namaSumber } = useApp()
  const [kataCari, setKataCari] = useState('')
  const firstName = currentUser.nama.split(' ')[0]
  const bisaKeluar = namaSumber !== 'supabase' || Boolean(authUser)

  const keluarAplikasi = async () => {
    if (!(await keluar())) return
    showToast('Kamu sudah keluar. Bisa masuk dengan akun lain.')
    navigate('/', { replace: true })
  }

  // Badge Pesanan: transaksi milik pengguna ini yang belum tuntas
  // (bukan Selesai/Dibatalkan), baik sebagai pembeli maupun penjual.
  const pesananAktif = transactions.filter(
    (t) =>
      (t.buyerId === currentUser.id || t.sellerId === currentUser.id) &&
      t.status !== 'Selesai' &&
      t.status !== 'Dibatalkan'
  ).length

  const grupAkun =
    currentUser?.peran === 'admin' && currentUser.aktif !== false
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
        ? 'bg-forest font-semibold text-white'
        : 'font-medium text-text-muted hover:bg-frame hover:text-forest'
    }`

  // Satu daftar menu: grup utama, pemisah, lalu grup akun (dengan badge).
  const daftarMenu = [
    ...GRUP_UTAMA.map((menu) => ({ ...menu, tipe: 'menu' })),
    { tipe: 'pemisah' },
    ...grupAkun.map((menu) => ({ ...menu, tipe: 'menu' })),
  ]

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] overflow-y-auto flex-col border-r border-border bg-surface px-4 py-6 lg:flex">
      <Link to="/" aria-label="Estafet, ke beranda" className="inline-flex w-fit px-1.5 py-1">
        <LogoHorizontal height={38} />
      </Link>

      <p className="mt-1 truncate px-1.5 text-body text-text-muted">Halo, {firstName}</p>

      {/* Kolom cari: mengirim kata kunci ke Beranda lewat parameter ?q= */}
      <form
        onSubmit={submitCari}
        className={pathname === '/' ? 'hidden' : 'mt-4 flex h-11 shrink-0 items-center gap-2.5 rounded-control bg-cream px-3.5 focus-within:ring-2 focus-within:ring-forest'}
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

      <nav aria-label="Menu utama" className="mt-6 flex flex-col gap-1">
        {daftarMenu.map((item) => {
          if (item.tipe === 'pemisah') {
            return <div key="pemisah" className="my-3 h-px bg-border/70" role="presentation" />
          }
          const Icon = item.icon
          const active = isActive(item.to)
          return (
            <NavLink key={item.to} to={item.to} className={itemKelas(active)}>
              <Icon size={20} strokeWidth={active ? 2.2 : 2} />
              <span className="flex-1">{item.label}</span>
              {item.badge && pesananAktif > 0 && (
                <span className="rounded-badge bg-lime-tint px-2 py-0.5 text-caption font-bold text-forest">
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

      <InstallApp variant="nav" />

      <div className="mt-auto flex items-center gap-2 rounded-control bg-frame p-3">
        <NavLink to="/profil" className="flex min-w-0 flex-1 items-center gap-3">
          <SmartImage
            src={currentUser.fotoUrl}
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
        {bisaKeluar && (
          <button
            type="button"
            onClick={keluarAplikasi}
            aria-label="Keluar akun"
            title="Keluar akun"
            className="tap-44 flex h-10 w-10 shrink-0 items-center justify-center rounded-chip text-text-muted transition-colors duration-150 hover:bg-white hover:text-forest"
          >
            <LogOut size={18} strokeWidth={2} />
          </button>
        )}
      </div>
    </aside>
  )
}
