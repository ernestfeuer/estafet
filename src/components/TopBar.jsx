import { Link, useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import SmartImage from './SmartImage.jsx'
import LogoHorizontal from './LogoHorizontal.jsx'

export default function TopBar() {
  const { currentUser, jumlahBelumDibaca } = useApp()
  const navigate = useNavigate()
  const firstName = currentUser.nama.split(' ')[0]

  return (
    <header className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        {/* Di desktop logo sudah ada di rel samping, jadi tidak diulang di sini */}
        <Link
          to="/"
          aria-label="Estafet, ke beranda"
          className="inline-flex py-2 lg:hidden"
        >
          <LogoHorizontal height={30} />
        </Link>
        {/* Sapaan hanya di ponsel — di desktop sudah ada di rel samping */}
        <p className="mt-1 truncate text-caption text-text-muted lg:hidden">
          Halo, {firstName}
        </p>
      </div>

      <div className="flex items-center gap-2">
        {/* Lonceng: jumlah chat belum dibaca; klik menuju daftar chat */}
        <button
          type="button"
          onClick={() => navigate('/pesanan')}
          aria-label={
            jumlahBelumDibaca > 0
              ? `${jumlahBelumDibaca} chat belum dibaca`
              : 'Notifikasi'
          }
          className="relative flex h-11 w-11 items-center justify-center rounded-chip bg-surface text-forest shadow-float transition-colors duration-150 hover:bg-lime-tint"
        >
          <Bell size={20} strokeWidth={2} />
          {jumlahBelumDibaca > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-badge bg-danger px-1 text-caption font-bold text-white">
              {jumlahBelumDibaca > 9 ? '9+' : jumlahBelumDibaca}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => navigate('/profil')}
          aria-label="Profil saya"
          className="h-11 w-11"
        >
          <SmartImage
            src={currentUser.fotoUrl}
            avatar={currentUser.avatar}
            alt={currentUser.nama}
            className="h-11 w-11 rounded-chip ring-2 ring-lime"
          />
        </button>
      </div>
    </header>
  )
}
