import LogoHorizontal from '../components/LogoHorizontal.jsx'
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient.js'
import { tujuanMasuk } from '../utils/tujuanMasuk.js'

// Tujuan redirect OAuth. Supabase JS bisa kembali lewat hash (implicit) atau
// ?code=... (PKCE). Keduanya bisa diproses bersamaan oleh klien, jadi halaman
// ini tidak boleh mengalihkan sebelum sesi benar-benar tersimpan.
export default function AuthCallback() {
  const [pesan, setPesan] = useState('Menyelesaikan masuk…')
  const [gagal, setGagal] = useState(false)
  const { search, hash } = useLocation()

  useEffect(() => {
    let aktif = true

    const sesiSekarang = async () => {
      const { data, error } = await supabase.auth.getSession()
      if (error) throw error
      return data.session
    }

    const tungguSesi = async () => {
      const ada = await sesiSekarang()
      if (ada) return ada
      return await new Promise((resolve, reject) => {
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            clearTimeout(pengaturWaktu)
            data.subscription.unsubscribe()
            resolve(session)
          }
        })
        const pengaturWaktu = setTimeout(() => {
          data.subscription.unsubscribe()
          reject(new Error('Sesi belum tersimpan. Silakan coba lagi.'))
        }, 8000)
      })
    }

    ;(async () => {
      if (!supabase) {
        window.location.replace('/')
        return
      }
      try {
        const params = new URLSearchParams(search)
        const fragmen = new URLSearchParams(hash.slice(1))
        if ([params, fragmen].some(p => p.has('error') || p.has('error_code'))) {
          throw new Error('OAuth')
        }
        const kode = params.get('code')
        if (kode) {
          // Supabase JS juga bisa menukar kode ini otomatis. Kalau sudah
          // terpakai, abaikan galatnya asalkan sesinya tetap terbentuk.
          await supabase.auth.exchangeCodeForSession(kode).catch(() => null)
        }
        await tungguSesi()
        if (!aktif) return
        setPesan('Berhasil masuk. Mengalihkan…')
        const tujuan = tujuanMasuk(sessionStorage.getItem('estafet_redirect'))
        sessionStorage.removeItem('estafet_redirect')
        // Google tidak memberi tahu kampus/jurusan, jadi akun baru wajib
        // melewati pelengkapan profil sebelum masuk ke aplikasi.
        let akhir = tujuan
        try {
          const { data: info } = await supabase.rpc('info_verifikasi')
          if (info && !info.profilLengkap) akhir = '/profil/lengkapi'
        } catch {
          // RPC gagal: biarkan pengguna masuk seperti biasa.
        }
        if (!aktif) return
        const tujuanAkhir = new URL(akhir, window.location.origin)
        const sharecode = params.get('sharecode')
        if (sharecode) tujuanAkhir.searchParams.set('sharecode', sharecode)
        window.location.replace(
          tujuanAkhir.pathname + tujuanAkhir.search + tujuanAkhir.hash
        )
      } catch {
        if (!aktif) return
        window.history.replaceState(null, '', '/auth/callback')
        setPesan('Proses masuk belum selesai. Silakan coba lagi.')
        setGagal(true)
      }
    })()

    return () => {
      aktif = false
    }
  }, [search, hash])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-5 bg-frame px-5 text-center text-body text-forest" role="status">
      <LogoHorizontal height={42} />
      {pesan}
      {gagal && <a className="btn-primary" href="/masuk">Kembali ke halaman masuk</a>}
    </main>
  )
}
