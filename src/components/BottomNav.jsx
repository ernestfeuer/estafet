import { NavLink, useLocation } from 'react-router-dom'
import { Home as HomeIcon, Megaphone, Package, Plus, User } from 'lucide-react'

// Lima slot sama lebar: Beranda, Papan Dicari, Jual (tengah), Pesanan, Profil.
// Label pendek menjaga kelima tujuan tetap terbaca di ponsel.
// Ikon Papan Dicari memakai Megaphone, bukan kaca pembesar, supaya tidak
// tertukar dengan kolom pencarian di Beranda.
const MENUS = [
  { to: '/', label: 'Beranda', icon: HomeIcon },
  { to: '/dicari', label: 'Papan Dicari', short: 'Dicari', icon: Megaphone },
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
    pathname === '/masuk' ||
    pathname === '/privasi' ||
    pathname === '/ketentuan'
  ) {
    return null
  }

  const isActive = (to) =>
    to === '/' ? pathname === '/' : pathname.startsWith(to)

  return (
    <nav aria-label="Menu utama" className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <div className="mx-auto flex h-[72px] max-w-[600px] items-center px-1">
        <NavItem menu={MENUS[0]} active={isActive(MENUS[0].to)} />
        <NavItem menu={MENUS[1]} active={isActive(MENUS[1].to)} />

        <NavLink
          to="/jual"
          aria-label="Jual barang"
          className="flex h-16 flex-1 flex-col items-center justify-center gap-0.5 text-caption font-semibold text-forest"
        >
          <span className="flex h-9 w-12 items-center justify-center rounded-control bg-lime">
            <Plus size={22} strokeWidth={2.4} />
          </span>
          Jual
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
      className={'flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 py-1 text-caption ' +
        (active ? 'font-bold text-forest' : 'text-text-muted')}
    >
      <span className={'flex h-9 w-12 items-center justify-center rounded-control ' + (active ? 'bg-lime-tint' : '')}>
        <Icon size={21} strokeWidth={active ? 2.4 : 1.9} />
      </span>
      {menu.short || menu.label}
    </NavLink>
  )
}
