/**
 * Avatar pengguna berupa ilustrasi lanskap, bukan foto manusia.
 * Digambar sebagai SVG lokal supaya tidak bergantung layanan foto eksternal
 * dan tetap tajam di ukuran 28-80 px.
 *
 * Tiap ilustrasi sengaja memakai warna dasar berbeda (hijau muda, lime terang,
 * hijau gelap, putih, hijau hutan) supaya masih bisa dibedakan saat avatar
 * mengecil jadi 28-32 px di daftar pesanan dan ulasan.
 */
const TINT = '#EAF4D3'
const LIME = '#A4CF3A'
const FOREST = '#14301A'
const FOREST_SOFT = '#1F4A2B'
const WHITE = '#FFFFFF'

function Gunung() {
  return (
    <>
      <rect width="64" height="64" fill={TINT} />
      <circle cx="46" cy="16" r="7" fill={LIME} />
      <path d="M-4 50 L18 24 L40 50 Z" fill={FOREST_SOFT} />
      <path d="M20 50 L42 16 L64 50 Z" fill={FOREST} />
      <path d="M36 24 L42 16 L48 24 L44 27 L42 24 L40 27 Z" fill={WHITE} />
      <rect y="50" width="64" height="14" fill={FOREST} />
    </>
  )
}

function Pantai() {
  return (
    <>
      <rect width="64" height="64" fill={LIME} />
      <circle cx="16" cy="15" r="7" fill={WHITE} />
      <rect y="32" width="64" height="20" fill={FOREST} />
      <path
        d="M0 38 q8 -4 16 0 t16 0 t16 0 t16 0"
        stroke={WHITE}
        strokeWidth="2"
        fill="none"
        opacity="0.8"
      />
      <rect y="52" width="64" height="12" fill={WHITE} />
    </>
  )
}

function Hutan() {
  return (
    <>
      <rect width="64" height="64" fill={FOREST_SOFT} />
      <circle cx="46" cy="14" r="6" fill={LIME} />
      <path d="M4 54 L15 30 L26 54 Z" fill={LIME} />
      <path d="M22 54 L35 22 L48 54 Z" fill={WHITE} />
      <path d="M40 54 L50 34 L60 54 Z" fill={LIME} />
      <rect y="52" width="64" height="12" fill={FOREST} />
    </>
  )
}

function Bukit() {
  return (
    <>
      <rect width="64" height="64" fill={WHITE} />
      <circle cx="46" cy="13" r="8" fill={LIME} />
      <path d="M0 40 Q16 18 32 40 T64 40 V64 H0 Z" fill={LIME} />
      <path d="M0 50 Q20 32 40 50 T64 50 V64 H0 Z" fill={FOREST_SOFT} />
    </>
  )
}

function Senja() {
  return (
    <>
      <rect width="64" height="64" fill={FOREST} />
      <circle cx="32" cy="34" r="14" fill={LIME} />
      <rect y="38" width="64" height="26" fill={FOREST_SOFT} />
      <path d="M0 38 L12 29 L24 38 Z" fill={FOREST} />
      <path d="M20 38 L34 27 L48 38 Z" fill={FOREST} />
      <path d="M44 38 L56 31 L64 38 Z" fill={FOREST} />
      <rect y="52" width="64" height="12" fill={FOREST} />
    </>
  )
}

const SCENES = {
  gunung: Gunung,
  pantai: Pantai,
  hutan: Hutan,
  bukit: Bukit,
  senja: Senja,
}

export default function AvatarArt({ scene = 'gunung', label = '', className = '' }) {
  const Scene = SCENES[scene] || SCENES.gunung

  return (
    <span
      role="img"
      aria-label={label}
      className={`block overflow-hidden bg-lime-tint ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
        aria-hidden="true"
      >
        <Scene />
      </svg>
    </span>
  )
}
