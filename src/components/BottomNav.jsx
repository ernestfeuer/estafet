import { NavLink, useLocation } from 'react-router-dom'
import { Home as HomeIcon, Megaphone, Package, Plus, User } from 'lucide-react'

// Lima slot sama lebar: Beranda, Papan Dicari, Jual (tengah), Pesanan, Profil.
// Menu ditampilkan sebagai ikon saja supaya jarak antar ikon benar-benar rata.
// Ikon Papan Dicari memakai Megaphone, bukan kaca pembesar, supaya tidak
// tertukar dengan kolom pencarian di Beranda.
const MENUS = [
  { to: '/', label: 'Beranda', icon: HomeIcon },
  { to: '/dicari', label: 'Papan Dicari', icon: Megaphone },
  { to: '/pesanan', label: 'Pesanan', icon: Package },
  { to: '/profil', label: 'Profil', icon: User },
]

export default function BottomNav() {
  const { pathname } = useLocation()

  // Navigasi disembunyikan di Detail barang dan Jual barang, karena kedua
  // halaman itu sudah punya bar tombol melayang sendiri. Halaman legal juga
  // disembunyikan supaya teks panjang bisa dibaca sampai habis.
  if (
    pathname.startsWith('/barang/') ||
    pathname.startsWith('/jual') ||
    pathname === '/privasi' ||
    pathname === '/ketentuan'
  ) {
    return null
  }

  const isActive = (to) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to)

  return (
    <nav className="fixed bottom-4 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 px-4 lg:hidden">
      <div className="flex h-16 items-center rounded-chip bg-surface px-1.5 shadow-float">
        <NavItem menu={MENUS[0]} active={isActive(MENUS[0].to)} />
        <NavItem menu={MENUS[1]} active={isActive(MENUS[1].to)} />

        <NavLink
          to="/jual"
          aria-label="Jual barang"
          className="flex flex-1 justify-center"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-chip bg-lime text-forest ring-4 ring-cream transition-transform duration-150 active:scale-95">
            <Plus size={24} strokeWidth={2.4} />
          </span>
        </NavLink>

        <NavItem menu={MENUS[2]} active={isActive(MENUS[2].to)} />
        <NavItem menu={MENUS[3]} active={isActive(MENUS[3].to)} />
      </div>
    </nav>
  )
}

function NavItem({ menu, active }) {
  const Icon = menu.icon
  return (
    <NavLink
      to={menu.to}
      aria-label={menu.label}
      className="flex flex-1 justify-center"
    >
      <span
        className={`flex h-11 w-11 items-center justify-center rounded-chip transition-colors duration-150 ${
          active ? 'bg-lime-tint text-forest' : 'text-text-muted'
        }`}
      >
        <Icon size={22} strokeWidth={active ? 2.4 : 2} />
      </span>
    </NavLink>
  )
}
