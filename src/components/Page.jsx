/**
 * Lebar halaman:
 * - ponsel: 480 px (bingkai penuh)
 * - desktop: `wide` 1180 px, `medium` 960 px, `form` 1080 px
 * `withBar` dipakai di Detail barang dan Jual barang yang punya bar tombol.
 * Di desktop bar itu jadi bagian alur (tidak lagi melayang), jadi padding bawahnya kecil.
 */
const WIDTH = {
  wide: 'lg:max-w-[1180px]',
  medium: 'lg:max-w-[960px]',
  form: 'lg:max-w-[1080px]',
}

export default function Page({
  withBar = false,
  width = 'wide',
  className = '',
  children,
}) {
  const padding = withBar ? 'pb-[124px] lg:pb-16' : 'pb-[112px] lg:pb-16'

  return (
    <main
      className={`mx-auto w-full max-w-[480px] px-4 pt-4 lg:px-10 lg:pt-8 ${WIDTH[width]} ${padding} ${className}`}
    >
      {children}
    </main>
  )
}
