// Palet DESIGN v2: latar lime-tint, bentuk forest, aksen lime, putih sebagai warna ketiga.
const FOREST = '#14301A'
const FOREST_DEEP = '#1F4A2B'
const TINT = '#EAF4D3' // lime-tint
const CREAM = '#EAF4D3' // lime-tint (latar alternatif frame)
const LIME = '#A4CF3A'
const STONE = '#9BA88A'
const MUTED = '#5E6B55'

function Frame({ children, bg = TINT }) {
  return (
    <svg
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
    >
      <rect width="200" height="200" fill={bg} />
      <circle cx="170" cy="34" r="30" fill="#FFFFFF" opacity="0.35" />
      <circle cx="28" cy="172" r="22" fill="#FFFFFF" opacity="0.25" />
      {children}
    </svg>
  )
}

function Fan() {
  return (
    <Frame>
      <circle cx="100" cy="80" r="46" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <circle cx="100" cy="80" r="38" fill={TINT} />
      {[0, 90, 180, 270].map((a) => (
        <ellipse
          key={a}
          cx="100"
          cy="58"
          rx="12"
          ry="20"
          fill={FOREST}
          opacity="0.9"
          transform={`rotate(${a} 100 80)`}
        />
      ))}
      <circle cx="100" cy="80" r="10" fill={LIME} />
      <rect x="92" y="124" width="16" height="30" rx="6" fill={FOREST_DEEP} />
      <rect x="70" y="148" width="60" height="14" rx="7" fill={FOREST_DEEP} />
      <rect x="84" y="162" width="32" height="8" rx="4" fill={STONE} />
    </Frame>
  )
}

function RiceCooker() {
  return (
    <Frame bg={CREAM}>
      <path d="M84 48c6-8-6-12 0-20" stroke={STONE} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M116 48c6-8-6-12 0-20" stroke={STONE} strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="52" y="76" width="96" height="70" rx="20" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <rect x="50" y="64" width="100" height="22" rx="11" fill={FOREST} />
      <circle cx="100" cy="54" r="9" fill={LIME} />
      <rect x="40" y="96" width="12" height="24" rx="6" fill={FOREST_DEEP} />
      <rect x="148" y="96" width="12" height="24" rx="6" fill={FOREST_DEEP} />
      <rect x="74" y="108" width="52" height="22" rx="7" fill={TINT} />
      <circle cx="100" cy="119" r="6" fill={LIME} />
    </Frame>
  )
}

function DeskLamp() {
  return (
    <Frame>
      <ellipse cx="100" cy="154" rx="34" ry="10" fill={FOREST_DEEP} />
      <path d="M100 152 V118" stroke={FOREST_DEEP} strokeWidth="6" strokeLinecap="round" />
      <path d="M100 120 L66 74" stroke={FOREST_DEEP} strokeWidth="6" strokeLinecap="round" />
      <path d="M40 96 L74 62 L92 80 L58 112 Z" fill={FOREST} />
      <ellipse cx="66" cy="98" rx="18" ry="8" fill={LIME} />
      <path d="M56 120 L44 138" stroke={LIME} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path d="M70 126 L64 146" stroke={LIME} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
      <path d="M84 128 L86 148" stroke={LIME} strokeWidth="4" strokeLinecap="round" opacity="0.7" />
    </Frame>
  )
}

function Desk() {
  return (
    <Frame bg={CREAM}>
      <rect x="52" y="54" width="30" height="14" rx="3" fill={MUTED} />
      <rect x="44" y="68" width="36" height="16" rx="3" fill={FOREST} />
      <rect x="30" y="84" width="140" height="14" rx="5" fill={LIME} />
      <rect x="42" y="98" width="12" height="62" rx="4" fill={FOREST_DEEP} />
      <rect x="146" y="98" width="12" height="62" rx="4" fill={FOREST_DEEP} />
      <rect x="66" y="102" width="68" height="26" rx="5" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="3" />
      <path d="M92 115 H108" stroke={FOREST_DEEP} strokeWidth="4" strokeLinecap="round" />
    </Frame>
  )
}

function Mattress() {
  return (
    <Frame>
      <rect x="54" y="70" width="92" height="30" rx="12" fill={TINT} stroke={FOREST_DEEP} strokeWidth="4" />
      <path d="M100 70 V100" stroke={FOREST_DEEP} strokeWidth="3" opacity="0.4" />
      <rect x="42" y="96" width="116" height="40" rx="14" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <rect x="42" y="120" width="116" height="8" rx="4" fill={LIME} />
      <rect x="66" y="138" width="68" height="18" rx="9" fill={FOREST} />
    </Frame>
  )
}

function Shelf() {
  return (
    <Frame bg={CREAM}>
      <rect x="46" y="44" width="108" height="116" rx="6" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <path d="M46 84 H154" stroke={FOREST_DEEP} strokeWidth="4" />
      <path d="M46 122 H154" stroke={FOREST_DEEP} strokeWidth="4" />
      <rect x="56" y="56" width="14" height="28" rx="2" fill={FOREST} />
      <rect x="74" y="52" width="12" height="32" rx="2" fill={LIME} />
      <rect x="90" y="58" width="16" height="26" rx="2" fill={MUTED} />
      <rect x="112" y="54" width="10" height="30" rx="2" fill={FOREST_DEEP} />
      <rect x="128" y="60" width="14" height="24" rx="2" fill={STONE} />
      <rect x="56" y="94" width="12" height="28" rx="2" fill={LIME} />
      <rect x="72" y="98" width="16" height="24" rx="2" fill={FOREST} />
      <rect x="96" y="92" width="12" height="30" rx="2" fill={FOREST_DEEP} />
      <rect x="116" y="96" width="18" height="26" rx="2" fill={STONE} />
      <rect x="56" y="132" width="18" height="24" rx="2" fill={FOREST} />
      <rect x="80" y="128" width="12" height="28" rx="2" fill={MUTED} />
      <rect x="100" y="134" width="16" height="22" rx="2" fill={LIME} />
    </Frame>
  )
}

function Calculator() {
  const buttons = []
  for (let r = 0; r < 4; r += 1) {
    for (let c = 0; c < 4; c += 1) {
      const accent = r === 3 && c === 3
      buttons.push(
        <circle key={`${r}-${c}`} cx={83 + c * 14} cy={103 + r * 14} r="5" fill={accent ? LIME : TINT} />
      )
    }
  }
  return (
    <Frame>
      <rect x="62" y="44" width="76" height="116" rx="12" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <rect x="72" y="54" width="56" height="24" rx="5" fill={TINT} />
      <path d="M114 66 H118" stroke={FOREST} strokeWidth="3" strokeLinecap="round" />
      {buttons}
    </Frame>
  )
}

function Fridge() {
  return (
    <Frame>
      <rect x="64" y="40" width="72" height="122" rx="12" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <path d="M64 92 H136" stroke={FOREST_DEEP} strokeWidth="4" />
      <rect x="122" y="58" width="6" height="20" rx="3" fill={FOREST} />
      <rect x="122" y="108" width="6" height="26" rx="3" fill={FOREST} />
      <rect x="76" y="52" width="26" height="8" rx="4" fill={TINT} />
      <circle cx="86" cy="78" r="4" fill={LIME} />
      <rect x="78" y="118" width="44" height="6" rx="3" fill={TINT} />
      <rect x="78" y="132" width="30" height="6" rx="3" fill={TINT} />
    </Frame>
  )
}

function Pots() {
  return (
    <Frame bg={CREAM}>
      <rect x="78" y="56" width="44" height="24" rx="8" fill={STONE} />
      <ellipse cx="100" cy="56" rx="22" ry="7" fill={FOREST_DEEP} />
      <rect x="62" y="86" width="76" height="32" rx="10" fill={MUTED} />
      <ellipse cx="100" cy="86" rx="38" ry="9" fill={FOREST_DEEP} />
      <circle cx="100" cy="72" r="7" fill={LIME} />
      <rect x="46" y="118" width="108" height="42" rx="12" fill={FOREST} />
      <ellipse cx="100" cy="118" rx="54" ry="12" fill={FOREST_DEEP} />
      <rect x="38" y="128" width="12" height="10" rx="5" fill={FOREST_DEEP} />
      <rect x="150" y="128" width="12" height="10" rx="5" fill={FOREST_DEEP} />
    </Frame>
  )
}

function Stove() {
  return (
    <Frame bg={CREAM}>
      <rect x="70" y="72" width="60" height="20" rx="6" fill={MUTED} />
      <rect x="130" y="78" width="18" height="8" rx="4" fill={MUTED} />
      <rect x="46" y="100" width="108" height="54" rx="14" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <circle cx="88" cy="127" r="22" fill="none" stroke={LIME} strokeWidth="6" />
      <circle cx="88" cy="127" r="10" fill="none" stroke={LIME} strokeWidth="5" />
      <circle cx="132" cy="117" r="7" fill={FOREST} />
      <circle cx="132" cy="136" r="7" fill={TINT} />
    </Frame>
  )
}

function FoldingChair() {
  return (
    <Frame>
      <rect x="66" y="48" width="68" height="52" rx="8" fill={TINT} stroke={FOREST_DEEP} strokeWidth="4" />
      <path d="M78 62 H122" stroke={FOREST} strokeWidth="4" strokeLinecap="round" />
      <path d="M78 78 H122" stroke={FOREST} strokeWidth="4" strokeLinecap="round" />
      <rect x="58" y="104" width="84" height="14" rx="6" fill={LIME} />
      <path d="M66 118 L84 160" stroke={FOREST_DEEP} strokeWidth="6" strokeLinecap="round" />
      <path d="M134 118 L116 160" stroke={FOREST_DEEP} strokeWidth="6" strokeLinecap="round" />
      <path d="M84 160 H116" stroke={FOREST_DEEP} strokeWidth="6" strokeLinecap="round" />
    </Frame>
  )
}

function Dispenser() {
  return (
    <Frame>
      <rect x="82" y="34" width="36" height="14" rx="4" fill={TINT} stroke={FOREST} strokeWidth="3" />
      <path d="M74 48h52a10 10 0 0 1 10 10v14H64V58a10 10 0 0 1 10-10z" fill={TINT} stroke={FOREST} strokeWidth="3" />
      <rect x="66" y="84" width="68" height="80" rx="12" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="4" />
      <rect x="78" y="98" width="10" height="14" rx="5" fill={FOREST} />
      <rect x="112" y="98" width="10" height="14" rx="5" fill={LIME} />
      <path d="M74 132 H126" stroke={TINT} strokeWidth="6" strokeLinecap="round" />
      <rect x="86" y="140" width="28" height="16" rx="4" fill={TINT} />
    </Frame>
  )
}

function Book({ cover, children }) {
  return (
    <Frame>
      <rect x="56" y="38" width="88" height="124" rx="8" fill={cover} />
      <rect x="56" y="38" width="12" height="124" rx="6" fill={FOREST_DEEP} opacity="0.35" />
      <rect x="68" y="50" width="66" height="100" rx="4" fill="#FFFFFF" />
      {children}
    </Frame>
  )
}

function BookCode() {
  return (
    <Book cover={FOREST}>
      <path d="M92 76 L80 96 L92 116" stroke={FOREST} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M116 76 L128 96 L116 116" stroke={FOREST} strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M110 70 L98 122" stroke={LIME} strokeWidth="5" strokeLinecap="round" />
    </Book>
  )
}

function BookChart() {
  return (
    <Book cover={FOREST_DEEP}>
      <rect x="80" y="106" width="13" height="28" rx="3" fill={FOREST} />
      <rect x="97" y="90" width="13" height="44" rx="3" fill={LIME} />
      <rect x="114" y="100" width="13" height="34" rx="3" fill={MUTED} />
      <path d="M76 74 H132" stroke={TINT} strokeWidth="4" strokeLinecap="round" />
    </Book>
  )
}

function BookPercent() {
  return (
    <Book cover={MUTED}>
      <circle cx="90" cy="90" r="9" fill="none" stroke={FOREST} strokeWidth="5" />
      <circle cx="112" cy="116" r="9" fill="none" stroke={FOREST} strokeWidth="5" />
      <path d="M116 88 L84 124" stroke={LIME} strokeWidth="5" strokeLinecap="round" />
    </Book>
  )
}

function BookMegaphone() {
  return (
    <Book cover={LIME}>
      <path d="M74 104 L94 92 V124 L74 112 Z" fill={FOREST} />
      <rect x="94" y="86" width="10" height="44" rx="4" fill={FOREST_DEEP} />
      <path d="M110 94c8 6 8 22 0 28" stroke={MUTED} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M120 86c12 9 12 33 0 42" stroke={MUTED} strokeWidth="4" fill="none" strokeLinecap="round" />
    </Book>
  )
}

function BookTree() {
  return (
    <Book cover={FOREST}>
      <path d="M100 92 L82 106 M100 92 L118 106" stroke={FOREST_DEEP} strokeWidth="4" strokeLinecap="round" />
      <circle cx="100" cy="82" r="10" fill={FOREST} />
      <circle cx="82" cy="114" r="10" fill={LIME} />
      <circle cx="118" cy="114" r="10" fill={MUTED} />
    </Book>
  )
}

function Box() {
  return (
    <Frame>
      <path d="M100 58 L156 84 L100 110 L44 84 Z" fill={FOREST} />
      <path d="M44 84 V134 L100 160 V110 Z" fill={FOREST_DEEP} />
      <path d="M156 84 V134 L100 160 Z" fill={MUTED} />
      <path d="M100 110 V160" stroke="#FFFFFF" strokeWidth="3" opacity="0.4" />
    </Frame>
  )
}

function Chair() {
  return (
    <Frame>
      <rect x="70" y="52" width="60" height="46" rx="10" fill={TINT} stroke={FOREST_DEEP} strokeWidth="4" />
      <rect x="62" y="102" width="76" height="16" rx="6" fill={LIME} />
      <rect x="68" y="118" width="10" height="42" rx="4" fill={FOREST_DEEP} />
      <rect x="122" y="118" width="10" height="42" rx="4" fill={FOREST_DEEP} />
    </Frame>
  )
}

function Pot() {
  return (
    <Frame bg={CREAM}>
      <rect x="54" y="106" width="92" height="40" rx="12" fill={FOREST} />
      <ellipse cx="100" cy="106" rx="46" ry="11" fill={FOREST_DEEP} />
      <rect x="46" y="116" width="12" height="10" rx="5" fill={FOREST_DEEP} />
      <rect x="142" y="116" width="12" height="10" rx="5" fill={FOREST_DEEP} />
      <path d="M84 88c6-8-6-12 0-20" stroke={STONE} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M116 88c6-8-6-12 0-20" stroke={STONE} strokeWidth="4" fill="none" strokeLinecap="round" />
    </Frame>
  )
}

const BY_ID = {
  i1: Fan,
  i2: RiceCooker,
  i3: DeskLamp,
  i4: Desk,
  i5: Mattress,
  i6: Shelf,
  i7: Calculator,
  i8: Fridge,
  i9: Pots,
  i10: Stove,
  i11: FoldingChair,
  i12: Dispenser,
  b1: BookCode,
  b2: BookChart,
  b3: BookPercent,
  b4: BookMegaphone,
  b5: BookTree,
}

const BY_CATEGORY = {
  Elektronik: Dispenser,
  Furnitur: Chair,
  Dapur: Pot,
  Buku: BookCode,
  Lainnya: Box,
}

export default function ProductIllustration({ id, kategori, className = '', alt = '' }) {
  const Ilustrasi = BY_ID[id] || BY_CATEGORY[kategori] || Box
  return (
    <div
      className={`h-full w-full overflow-hidden ${className}`}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
    >
      <Ilustrasi />
    </div>
  )
}
