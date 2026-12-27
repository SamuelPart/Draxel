import { useEffect } from 'react'
import type { FC } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'
import { useUIStore } from '../store/ui'

export const Toaster: FC = () => {
  const toast = useUIStore((s) => s.toast)
  const hideToast = useUIStore((s) => s.hideToast)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => {
      hideToast()
    }, 1800)
    return () => clearTimeout(timer)
  }, [toast, hideToast])

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 16, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 350, damping: 25 }}
          className="fixed bottom-20 left-4 z-50 flex items-center gap-2.5 rounded-xl border border-line bg-panel/95 px-4 py-3 text-xs font-semibold text-white shadow-2xl backdrop-blur md:bottom-6 md:left-6"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-acid" />
          <span>{toast}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
