import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, useLocation } from 'react-router-dom'
import AuthCallback from './pages/AuthCallback.jsx'
import App from './App.jsx'
import { AppProvider } from './context/AppContext.jsx'
import { pasangPenangkapInstal } from './lib/pwa.js'
import '@fontsource-variable/plus-jakarta-sans'
import './index.css'

// Dipasang sebelum React dirender: event `beforeinstallprompt` bisa datang
// sangat awal dan tidak terulang.
pasangPenangkapInstal()
window.history.scrollRestoration = 'manual'

// Callback OAuth menyelesaikan sesi sebelum data akun dimuat.
function Root() {
  const { pathname } = useLocation()
  if (pathname === '/auth/callback') return <AuthCallback />
  return <AppProvider><App /></AppProvider>
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Root />
    </BrowserRouter>
  </React.StrictMode>
)

// Service worker hanya didaftarkan pada hasil build produksi.
// Di mode pengembangan, cache akan menyulitkan saat berkas sering berubah.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Gagal mendaftar tidak boleh mengganggu pemakaian aplikasi.
    })
  })
}
