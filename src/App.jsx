import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import SideNav from './components/SideNav.jsx'
import BottomNav from './components/BottomNav.jsx'
import ToastHost from './components/Toast.jsx'
import SplashIntro from './components/SplashIntro.jsx'
import LoadingEstafet from './components/LoadingEstafet.jsx'
import Home from './pages/Home.jsx'
import ItemDetail from './pages/ItemDetail.jsx'
import Sell from './pages/Sell.jsx'
import Wanted from './pages/Wanted.jsx'
import Books from './pages/Books.jsx'
import Orders from './pages/Orders.jsx'
import Profile from './pages/Profile.jsx'
import EditProfil from './pages/EditProfil.jsx'
import LengkapiProfil from './pages/LengkapiProfil.jsx'
import VerifikasiKampus from './pages/VerifikasiKampus.jsx'
import Admin from './pages/Admin.jsx'
import Kindness from './pages/Kindness.jsx'
import Legal from './pages/Legal.jsx'
import Favorites from './pages/Favorites.jsx'
import MyItems from './pages/MyItems.jsx'
import Masuk from './pages/Masuk.jsx'
import AuthCallback from './pages/AuthCallback.jsx'
import { useApp } from './context/AppContext.jsx'

export default function App() {
  const { authUser, memuat, namaSumber } = useApp()
  const lokasi = useLocation()

  // Supabase kadang mengembalikan token OAuth ke "/" sebagai hash
  // (#access_token=...). Teruskan ke halaman callback supaya sesi diproses
  // dan pengguna tidak berhenti di beranda dengan URL token.
  useEffect(() => {
    if (lokasi.pathname === '/auth/callback') return
    if (!/(?:access_token|refresh_token)=/.test(window.location.hash)) return
    window.location.replace(
      `/auth/callback${window.location.search}${window.location.hash}`
    )
  }, [lokasi.pathname])

  // Halaman balikan OAuth harus bisa jalan sebelum pengecekan sesi,
  // kalau tidak pengguna akan dikirim ke halaman masuk lagi.
  if (lokasi.pathname === '/auth/callback') return <AuthCallback />

  // Rute yang benar-benar butuh identitas. Beranda, detail barang, Buku,
  // Papan Dicari, dan halaman legal bisa dibuka pengunjung tanpa login.
  const AREA_PRIBADI = [
    '/jual',
    '/pesanan',
    '/profil',
    '/favorit',
    '/barang-saya',
    '/admin',
  ]

  if (namaSumber === 'supabase') {
    if (memuat) return <LoadingEstafet />
    const butuhSesi =
      lokasi.pathname === '/masuk' ||
      AREA_PRIBADI.some(
        (path) =>
          lokasi.pathname === path || lokasi.pathname.startsWith(path + '/')
      )
    if (!authUser && butuhSesi) {
      return (
        <>
          <Masuk />
          <ToastHost />
        </>
      )
    }
  }

  return (
    <div className="min-h-screen bg-cream">
      <SplashIntro aktif={lokasi.pathname === '/'} />
      {/* Desktop: rel samping 260 px + kanvas lebar. Ponsel: tanpa rel, navigasi bawah. */}
      <SideNav />
      <div className="lg:pl-[260px]">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/masuk" element={<Masuk />} />
          <Route path="/barang/:id" element={<ItemDetail />} />
          <Route path="/jual" element={<Sell />} />
          <Route path="/dicari" element={<Wanted />} />
          <Route path="/buku" element={<Books />} />
          <Route path="/pesanan" element={<Orders />} />
          <Route path="/profil" element={<Profile />} />
          <Route path="/profil/edit" element={<EditProfil />} />
          <Route path="/profil/lengkapi" element={<LengkapiProfil />} />
          <Route path="/profil/verifikasi" element={<VerifikasiKampus />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/kebaikan" element={<Kindness />} />
          <Route path="/privasi" element={<Legal kind="privasi" />} />
          <Route path="/ketentuan" element={<Legal kind="ketentuan" />} />
          <Route path="/favorit" element={<Favorites />} />
          <Route path="/barang-saya" element={<MyItems />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <BottomNav />
        <ToastHost />
      </div>
    </div>
  )
}
