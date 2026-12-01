import LogoHorizontal from './LogoHorizontal.jsx'

// Layar transisi saat sesi Supabase masih diperiksa. Versi ini memakai
// logo horizontal + indikator berdenyut supaya ringan dan tidak memutar video
// pembukaan 8 detik dua kali berturut-turut saat pengguna masuk ke beranda.
export default function LoadingEstafet() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-5 overflow-hidden bg-[#EAF1CF] px-6 text-forest"
    >
      <LogoHorizontal height={56} className="animate-pulse motion-reduce:animate-none" />

      <div className="flex items-center gap-1.5" aria-hidden="true">
        {[0, 1, 2].map((indeks) => (
          <span
            key={indeks}
            className="h-2 w-2 animate-bounce rounded-full bg-forest motion-reduce:animate-none"
            style={{ animationDelay: `${indeks * 120}ms` }}
          />
        ))}
      </div>

      <p className="text-caption font-medium tracking-wide text-text-muted">
        Menyiapkan data…
      </p>
      <span className="sr-only">Sedang menyiapkan data Estafet</span>
    </main>
  )
}
