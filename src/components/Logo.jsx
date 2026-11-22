// Logo Estafet: dua panah melingkar di dalam kotak bulat forest,
// satu panah lime dan satu panah krem (DESIGN v2 bagian 8).
export default function Logo({ size = 28, withText = false, textClass = 'text-[22px]' }) {
  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        role="img"
        aria-label="Logo Estafet"
      >
        <rect width="24" height="24" rx="7" fill="#14301A" />
        <g
          transform="translate(2.6 2.6) scale(0.783)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 12a8 8 0 0 1 16 0" stroke="#A4CF3A" />
          <polyline points="17 9 20 12 23 9" stroke="#A4CF3A" />
          <path d="M20 12a8 8 0 0 1-16 0" stroke="#F7F9EE" />
          <polyline points="1 15 4 12 7 15" stroke="#F7F9EE" />
        </g>
      </svg>
      {withText && (
        <span className={`font-extrabold tracking-tight text-forest ${textClass}`}>
          Estafet
        </span>
      )}
    </span>
  )
}
