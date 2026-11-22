import { Check } from 'lucide-react'

export default function Stepper({ steps, currentIndex }) {
  return (
    <ol className="flex items-start">
      {steps.map((step, index) => {
        const done = index < currentIndex
        const active = index === currentIndex
        const lineColor = done ? 'bg-forest' : 'bg-border'
        return (
          <li key={step} className="flex flex-1 flex-col items-center">
            <div className="flex w-full items-center">
              <span
                className={`h-0.5 flex-1 ${index === 0 ? 'bg-transparent' : lineColor}`}
              />
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-chip text-caption font-bold transition-colors duration-150 ${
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
              className={`mt-2 text-caption font-semibold ${
                done || active ? 'text-forest' : 'text-text-muted'
              }`}
            >
              {step}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
