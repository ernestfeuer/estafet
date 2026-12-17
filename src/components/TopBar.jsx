import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bell } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'
import SmartImage from './SmartImage.jsx'
import LogoHorizontal from './LogoHorizontal.jsx'

function waktuPendek(nilai) {
  if (!nilai) return ''
  return new Date(nilai).toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function TopBar({ children }) {
  const {
    currentUser,
    jumlahBelumDibaca,
    notifikasi,
    jumlahNotifikasiBelumDibaca,
    tandaiNotifikasiDibaca,
  } = useApp()
  const navigate = useNavigate()
  const [buka, setBuka] = useState(false)
  const firstName = currentUser.nama.split(' ')[0]
  const totalBelumDibaca = jumlahBelumDibaca + jumlahNotifikasiBelumDibaca

  const bukaNotifikasi = async (item) => {
    if (!item.dibaca) await tandaiNotifikasiDibaca(item.id)
    setBuka(false)
    navigate(item.tautan || '/')
  }

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 lg:flex-nowrap">
      <div className="flex min-w-0 flex-1 items-center gap-3 lg:hidden">
        {/* Di desktop logo sudah ada di rel samping, jadi tidak diulang di sini */}
        <Link
          to="/"
          aria-label="Estafet, ke beranda"
          className="inline-flex shrink-0 py-2 lg:hidden"
        >
          <LogoHorizontal height={30} />
        </Link>
        {/* Sapaan hanya di ponsel — di desktop sudah ada di rel samping */}
        <p className="truncate text-caption text-text-muted lg:hidden">
          Halo, {firstName}
        </p>
      </div>

      {children}
      <div className="relative flex items-center gap-3">
        <button
          type="button"
          onClick={() => setBuka((prev) => !prev)}
          aria-expanded={buka}
          aria-label={
            totalBelumDibaca > 0
              ? `${totalBelumDibaca} notifikasi belum dibaca`
              : 'Notifikasi'
          }
          className="relative flex h-11 w-11 items-center justify-center rounded-chip border border-border bg-surface text-forest transition-colors duration-150 hover:bg-lime-tint"
        >
          <Bell size={20} strokeWidth={2} />
          {totalBelumDibaca > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-badge bg-danger px-1 text-caption font-bold text-white">
              {totalBelumDibaca > 9 ? '9+' : totalBelumDibaca}
            </span>
          )}
        </button>

        {buka && (
          <>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={() => setBuka(false)}
              className="fixed inset-0 z-40 cursor-default"
            />
            <div className="absolute right-0 top-full z-50 mt-2 max-h-[70dvh] overflow-y-auto overscroll-contain w-80 max-w-[calc(100vw-2rem)] rounded-card border border-border bg-white p-3 shadow-float">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-card text-forest">Notifikasi</h2>
                {jumlahNotifikasiBelumDibaca > 0 && (
                  <button
                    type="button"
                    onClick={() => tandaiNotifikasiDibaca()}
                    className="text-caption font-semibold text-forest underline"
                  >
                    Tandai semua dibaca
                  </button>
                )}
              </div>

              <div className="mt-2 max-h-80 space-y-2 overflow-y-auto">
                {notifikasi.length === 0 ? (
                  <p className="rounded-photo bg-cream px-3 py-3 text-caption text-text-muted">
                    Belum ada notifikasi transaksi. Informasi pesanan dan verifikasi
                    akan muncul di sini.
                  </p>
                ) : (
                  notifikasi.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => bukaNotifikasi(item)}
                      className={`block w-full rounded-photo border px-3 py-2 text-left ${
                        item.dibaca
                          ? 'border-border bg-surface'
                          : 'border-lime bg-lime-tint'
                      }`}
                    >
                      <p className="text-caption font-semibold text-forest">
                        {item.judul}
                      </p>
                      <p className="mt-0.5 text-caption text-text-muted">{item.isi}</p>
                      <p className="mt-1 text-caption text-text-muted">
                        {waktuPendek(item.waktu)}
                      </p>
                    </button>
                  ))
                )}
              </div>

              {jumlahBelumDibaca > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBuka(false)
                    navigate('/pesanan?tab=chat')
                  }}
                  className="mt-2 w-full rounded-control bg-forest px-3 py-2 text-caption font-semibold text-white"
                >
                  Buka {jumlahBelumDibaca} pesan belum dibaca
                </button>
              )}
            </div>
          </>
        )}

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
