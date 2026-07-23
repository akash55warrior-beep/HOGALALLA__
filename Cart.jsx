import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Toast({ message, type = 'success', onClose, duration = 3000 }) {
  useEffect(() => {
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  const bgClass = type === 'success' ? 'bg-layer-1 border-white/10 text-off-white' :
                  type === 'error' ? 'bg-red-950/80 border-red-500/20 text-red-200' :
                  'bg-layer-1 border-white/10 text-off-white'

  return (
    <div
      style={{ animation: 'toastSlide 0.3s ease-out' }}
      className={`fixed bottom-6 right-6 z-[100] flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg ${bgClass}`}
    >
      <span className="text-sm">{message}</span>
      <button onClick={onClose} className="text-muted hover:text-off-white">
        <X size={14} />
      </button>
    </div>
  )
}
