import { useLayoutEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

// Simpan posisi per entri riwayat, termasuk katalog dengan filter aktif.
const positions = new Map()

/**
 * Lebar halaman:
 * - ponsel dan tablet mengikuti layar dengan batas per jenis halaman
 * - desktop: `wide` 1180 px, `medium` 960 px, `form` 1080 px
 * `withBar` dipakai di Detail barang dan Jual barang yang punya bar tombol.
 * Di desktop bar itu jadi bagian alur (tidak lagi melayang), jadi padding bawahnya kecil.
 * `bare` dipakai halaman tanpa navigasi bawah (misalnya halaman legal), supaya
 * tidak ada ruang kosong besar di bawah.
 */
const WIDTH = {
  reading: 'md:max-w-[760px] lg:max-w-[820px]',
  account: 'md:max-w-[720px] lg:max-w-[780px]',
  wide: 'md:max-w-[960px] lg:max-w-[1180px]',
  medium: 'md:max-w-[760px] lg:max-w-[960px]',
  form: 'md:max-w-[720px] lg:max-w-[1080px]',
}

export default function Page({
  withBar = false,
  bare = false,
  width = 'wide',
  className = '',
  children,
}) {
  const { key } = useLocation()
  const action = useNavigationType()
  useLayoutEffect(() => {
    if (action !== 'REPLACE') {
      window.scrollTo(0, action === 'POP' ? positions.get(key) || 0 : 0)
    }
    return () => {
      positions.set(key, window.scrollY)
      if (positions.size > 50) positions.delete(positions.keys().next().value)
    }
  }, [key, action])

  const padding = bare
    ? 'pb-8 lg:pb-16'
    : withBar
      ? 'pb-[calc(124px+env(safe-area-inset-bottom))] lg:pb-16'
      : 'pb-[calc(104px+env(safe-area-inset-bottom))] lg:pb-16'

  return (
    <main
      className={`mx-auto w-full max-w-[600px] px-4 pt-4 sm:px-6 lg:px-8 lg:pt-7 xl:px-10 ${WIDTH[width]} ${padding} ${className}`}
    >
      {children}
    </main>
  )
}
