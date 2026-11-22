import { CheckCircle2 } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function ToastHost() {
  const { toasts } = useApp()

  if (!toasts.length) return null

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-3 z-50 flex flex-col items-center gap-2 px-4 lg:left-[260px]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-down flex max-w-[420px] items-center gap-2 rounded-chip bg-forest px-4 py-3 text-body font-semibold text-white shadow-float"
          role="status"
        >
          <CheckCircle2 size={20} strokeWidth={2} />
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  )
}
