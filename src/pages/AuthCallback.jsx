import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'

// Tujuan redirect OAuth. Supabase JS bisa kembali lewat hash (implicit) atau
// ?code=... (PKCE). Keduanya bisa diproses bersamaan oleh klien, jadi halaman
// ini tidak boleh mengalihkan sebelum sesi benar-benar tersimpan.
export default function AuthCallback() {
  const [pesan, setPesan] = useState('Menyelesaikan masuk…')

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
        const kode = new URLSearchParams(window.location.search).get('code')
        if (kode) {
          // Supabase JS juga bisa menukar kode ini otomatis. Kalau sudah
          // terpakai, abaikan galatnya asalkan sesinya tetap terbentuk.
          await supabase.auth.exchangeCodeForSession(kode).catch(() => null)
        }
        await tungguSesi()
        if (!aktif) return
        setPesan('Berhasil masuk. Mengalihkan…')
        const tujuan = sessionStorage.getItem('estafet_redirect') || '/'
        sessionStorage.removeItem('estafet_redirect')
        window.location.replace(tujuan)
      } catch (error) {
        if (aktif) setPesan('Gagal masuk: ' + error.message)
      }
    })()

    return () => {
      aktif = false
    }
  }, [])

  return (
    <main className="flex min-h-screen items-center justify-center bg-forest px-5 text-center text-body text-lime-tint">
      {pesan}
    </main>
  )
}
