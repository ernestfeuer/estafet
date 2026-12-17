import { Info } from 'lucide-react'
import { useApp } from '../context/AppContext.jsx'

export default function ToastHost() {
  const { toasts } = useApp()

  if (!toasts.length) return null

  return (
    <div className="pointer-events-none fixed left-0 right-0 top-3 z-50 flex flex-col items-center gap-2 px-4 lg:left-[260px]">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-down flex max-w-[420px] items-center gap-2 rounded-control bg-forest px-4 py-3 text-body font-semibold text-white shadow-float"
          role="status"
        >
          <Info className="shrink-0" size={20} strokeWidth={2} />
          <span className="min-w-0 [overflow-wrap:anywhere]">{toast.message}</span>
        </div>
      ))}
    </div>
  )
}
