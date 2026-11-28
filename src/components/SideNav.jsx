import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  BookOpen,
  Home as HomeIcon,
  Megaphone,
  Package,
  Plus,
  ShieldCheck,
  Star,
  User,
} from 'lucide-react'
import Logo from './Logo.jsx'
import SmartImage from './SmartImage.jsx'
import { useApp } from '../context/AppContext.jsx'
import { formatRating } from '../utils/format.js'

// Navigasi desktop: rel samping tetap, tampil hanya pada layar >= 1024 px.
// Di ponsel navigasi bawah (BottomNav) yang dipakai, jadi tidak ada duplikasi.
// Ikon Papan Dicari memakai Megaphone supaya tidak tertukar dengan kolom cari.
const MENUS = [
  { to: '/', label: 'Beranda', icon: HomeIcon },
  { to: '/buku', label: 'Buku', icon: BookOpen },
  { to: '/dicari', label: 'Papan Dicari', icon: Megaphone },
  { to: '/pesanan', label: 'Pesanan', icon: Package },
  { to: '/profil', label: 'Profil', icon: User },
]

export default function SideNav() {
  const { pathname } = useLocation()
  const { currentUser } = useApp()
  const firstName = currentUser.nama.split(' ')[0]
  const menus =
    currentUser?.peran === 'admin'
      ? [...MENUS, { to: '/admin', label: 'Admin', icon: ShieldCheck }]
      : MENUS

  const isActive = (to) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to)

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-[260px] flex-col border-r border-border bg-surface px-5 py-6 lg:flex">
      <Link to="/" aria-label="Estafet, ke beranda" className="inline-flex w-fit py-1">
        <Logo size={34} withText textClass="text-[24px]" />
      </Link>

      <p className="mt-3 text-body text-text-muted">Halo, {firstName}</p>

      <nav className="mt-7 flex flex-col gap-1">
        {menus.map((menu) => {
          const Icon = menu.icon
          const active = isActive(menu.to)
          return (
            <NavLink
              key={menu.to}
              to={menu.to}
              className={`flex h-12 items-center gap-3 rounded-chip px-4 text-body transition-colors duration-150 ${
                active
                  ? 'bg-lime-tint font-bold text-forest'
                  : 'font-medium text-text-muted hover:bg-cream hover:text-forest'
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              {menu.label}
            </NavLink>
          )
        })}
      </nav>

      <NavLink to="/jual" className="btn-primary mt-5">
        <Plus size={20} strokeWidth={2.4} />
        Jual Barang
      </NavLink>

      <div className="mt-auto flex items-center gap-3 rounded-card border border-border p-3">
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
      </div>
    </aside>
  )
}
