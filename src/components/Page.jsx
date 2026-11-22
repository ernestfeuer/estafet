/**
 * Lebar halaman:
 * - ponsel: 480 px (bingkai penuh)
 * - desktop: `wide` 1180 px, `medium` 960 px, `form` 1080 px
 * `withBar` dipakai di Detail barang dan Jual barang yang punya bar tombol.
 * Di desktop bar itu jadi bagian alur (tidak lagi melayang), jadi padding bawahnya kecil.
 * `bare` dipakai halaman tanpa navigasi bawah (misalnya halaman legal), supaya
 * tidak ada ruang kosong besar di bawah.
 */
const WIDTH = {
  wide: 'lg:max-w-[1180px]',
  medium: 'lg:max-w-[960px]',
  form: 'lg:max-w-[1080px]',
}

export default function Page({
  withBar = false,
  bare = false,
  width = 'wide',
  className = '',
  children,
}) {
  const padding = bare
    ? 'pb-8 lg:pb-16'
    : withBar
      ? 'pb-[124px] lg:pb-16'
      : 'pb-[112px] lg:pb-16'

  return (
    <main
      className={`mx-auto w-full max-w-[480px] px-4 pt-4 lg:px-10 lg:pt-8 ${WIDTH[width]} ${padding} ${className}`}
    >
      {children}
    </main>
  )
}
