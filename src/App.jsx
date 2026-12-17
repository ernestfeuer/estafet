import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import SideNav from './components/SideNav.jsx'
import BottomNav from './components/BottomNav.jsx'
import ToastHost from './components/Toast.jsx'
import SplashIntro from './components/SplashIntro.jsx'
import LoadingEstafet from './components/LoadingEstafet.jsx'
// Halaman yang sering jadi titik masuk pertama (beranda, detail barang dari
// tautan bagikan, dan halaman masuk) tetap dimuat langsung supaya tidak ada
// jeda tambahan. Sisanya dipecah per rute: pengunjung beranda tidak perlu
// mengunduh kode Admin, Jual, atau Pesanan yang belum tentu dibuka.
import Home from './pages/Home.jsx'
import ItemDetail from './pages/ItemDetail.jsx'
import Masuk from './pages/Masuk.jsx'
import AuthCallback from './pages/AuthCallback.jsx'
import { useApp } from './context/AppContext.jsx'

const Sell = lazy(() => import('./pages/Sell.jsx'))
const Wanted = lazy(() => import('./pages/Wanted.jsx'))
const Books = lazy(() => import('./pages/Books.jsx'))
const Orders = lazy(() => import('./pages/Orders.jsx'))
const Profile = lazy(() => import('./pages/Profile.jsx'))
const EditProfil = lazy(() => import('./pages/EditProfil.jsx'))
const LengkapiProfil = lazy(() => import('./pages/LengkapiProfil.jsx'))
const VerifikasiKampus = lazy(() => import('./pages/VerifikasiKampus.jsx'))
const Admin = lazy(() => import('./pages/Admin.jsx'))
const Kindness = lazy(() => import('./pages/Kindness.jsx'))
const Legal = lazy(() => import('./pages/Legal.jsx'))
const Favorites = lazy(() => import('./pages/Favorites.jsx'))
const MyItems = lazy(() => import('./pages/MyItems.jsx'))

// Cadangan saat potongan halaman masih diunduh. Sengaja ringan dan setinggi
// layar supaya tata letak tidak melompat saat halaman selesai dimuat.
function MuatHalaman() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] items-center justify-center"
    >
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-forest motion-reduce:animate-none" />
      <span className="sr-only">Memuat halaman</span>
    </div>
  )
}

export default function App() {
  const { authUser, memuat, gagalAwal, namaSumber } = useApp()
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
    if (gagalAwal && !['/privasi', '/ketentuan'].includes(lokasi.pathname)) {
      return (
        <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center gap-4 px-6 text-center text-forest">
          <h1 className="text-title">Estafet belum bisa memuat data</h1>
          <p className="text-body">Periksa koneksi internetmu atau coba lagi dalam beberapa saat.</p>
          <button className="btn-primary" onClick={() => window.location.reload()}>
            Coba lagi
          </button>
        </main>
      )
    }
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
        <Suspense fallback={<MuatHalaman />}>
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
        </Suspense>
        <BottomNav />
        <ToastHost />
      </div>
    </div>
  )
}
