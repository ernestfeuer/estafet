const FOREST = '#14301A'
const FOREST_DEEP = '#1F4A2B'
const TINT = '#EAF4D3'
const CREAM = '#EAF4D3'
const LIME = '#A4CF3A'
const STONE = '#9BA88A'

function Art({ children, bg = CREAM }) {
  return (
    <svg viewBox="0 0 160 120" className="h-28 w-36" aria-hidden="true">
      <circle cx="80" cy="62" r="46" fill={bg} />
      <circle cx="132" cy="28" r="10" fill={bg} opacity="0.6" />
      <circle cx="26" cy="96" r="7" fill={bg} opacity="0.6" />
      {children}
    </svg>
  )
}

function EmptyBox() {
  return (
    <Art>
      <path d="M62 44 L98 60 L62 76 L26 60 Z" fill={FOREST} opacity="0.9" />
      <path d="M26 60 V88 L62 104 V76 Z" fill={FOREST_DEEP} />
      <path d="M98 60 V88 L62 104 Z" fill={STONE} />
      <path d="M62 76 V104" stroke="#FFFFFF" strokeWidth="2.5" opacity="0.45" />
      <circle cx="112" cy="46" r="9" fill="none" stroke={LIME} strokeWidth="3" />
      <path d="M118 52 L126 60" stroke={LIME} strokeWidth="3" strokeLinecap="round" />
    </Art>
  )
}

function Searching() {
  return (
    <Art bg={TINT}>
      <rect x="42" y="40" width="76" height="46" rx="8" fill="#FFFFFF" stroke={FOREST_DEEP} strokeWidth="3" />
      <path d="M54 54 H88" stroke={TINT} strokeWidth="5" strokeLinecap="round" />
      <path d="M54 68 H76" stroke={TINT} strokeWidth="5" strokeLinecap="round" />
      <circle cx="94" cy="76" r="16" fill="none" stroke={LIME} strokeWidth="4" />
      <path d="M105 87 L116 98" stroke={LIME} strokeWidth="4" strokeLinecap="round" />
    </Art>
  )
}

function Handoff() {
  return (
    <Art bg={TINT}>
      <path d="M40 66 L66 54 V78 Z" fill={FOREST} />
      <rect x="66" y="48" width="12" height="36" rx="5" fill={FOREST_DEEP} />
      <path d="M84 58 c8 5 8 19 0 24" stroke={LIME} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M94 50 c14 9 14 30 0 39" stroke={LIME} strokeWidth="4" fill="none" strokeLinecap="round" />
      <rect x="52" y="86" width="56" height="8" rx="4" fill={FOREST} opacity="0.25" />
    </Art>
  )
}

const ARTS = {
  box: EmptyBox,
  search: Searching,
  handoff: Handoff,
}

export default function EmptyState({ art = 'box', title, description, action, illustration }) {
  const Ilustrasi = illustration || ARTS[art] || EmptyBox

  return (
    <div className="flex flex-col items-center px-6 py-10 sm:py-14 text-center">
      <Ilustrasi />
      {title && <p className="mt-4 text-section text-forest">{title}</p>}
      {description && (
        <p className="mt-1 max-w-[280px] text-body text-text-muted">{description}</p>
      )}
      {action && <div className="mt-4 w-full max-w-[240px]">{action}</div>}
    </div>
  )
}
