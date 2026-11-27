import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient.js'

// Tujuan redirect OAuth. Supabase JS bisa kembali lewat hash (implicit) atau
// ?code=... (PKCE). Kasus PKCE ditukar di sini sebelum aplikasi dibuka.
export default function AuthCallback() {
  const [pesan, setPesan] = useState('Menyelesaikan masuk…')

  useEffect(() => {
    let aktif = true
    ;(async () => {
      if (!supabase) {
        window.location.replace('/')
        return
      }
      try {
        const kode = new URLSearchParams(window.location.search).get('code')
        if (kode) {
          const { error } = await supabase.auth.exchangeCodeForSession(kode)
          if (error) throw error
        }
        if (aktif) {
          setPesan('Berhasil masuk. Mengalihkan…')
          window.location.replace('/')
        }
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
