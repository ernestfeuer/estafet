import { Check } from 'lucide-react'

export default function Stepper({ steps, currentIndex }) {
  return (
    <ol aria-label="Proses serah terima" className="flex items-start">
      {steps.map((step, index) => {
        const done = index < currentIndex || currentIndex === steps.length - 1
        const active = index === currentIndex
        const lineColor = done ? 'bg-forest' : 'bg-border'
        return (
          <li key={step} aria-label={step} aria-current={active ? "step" : undefined} className="flex min-w-0 flex-1 flex-col items-center">
            <div className="flex w-full items-center">
              <span
                className={`h-0.5 flex-1 ${index === 0 ? 'bg-transparent' : index <= currentIndex ? 'bg-forest' : 'bg-border'}`}
              />
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-chip text-caption font-bold transition-colors duration-150 ${
                  done
                    ? 'bg-lime text-forest'
                    : active
                      ? 'bg-surface text-forest ring-2 ring-forest'
                      : 'bg-surface text-text-muted ring-1 ring-border'
                }`}
              >
                {done ? <Check size={16} strokeWidth={3} /> : index + 1}
              </span>
              <span
                className={`h-0.5 flex-1 ${
                  index === steps.length - 1 ? 'bg-transparent' : lineColor
                }`}
              />
            </div>
            <span
              className={`mt-2 text-[11px] font-semibold ${
                done || active ? 'text-forest' : 'text-text-muted'
              }`}
            >
              {['Sepakat', 'Bertemu', 'Diserahkan', 'Selesai'][index] || step}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
