import { useState, useEffect } from 'react'
import type { FC } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X, RefreshCw } from 'lucide-react'
import { APP_VERSION } from '../version'

export const UpdateNotification: FC = () => {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const savedVersion = localStorage.getItem('draxel_app_version')
    if (savedVersion !== APP_VERSION) {
      setShow(true)
      localStorage.setItem('draxel_app_version', APP_VERSION)
    }
  }, [])

  if (!show) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="fixed bottom-20 right-5 z-[60] max-w-[320px]"
      >
        <div className="glass flex flex-col gap-3 rounded-2xl p-4 shadow-2xl ring-1 ring-ink/20">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2 text-accent">
              <Bell className="h-4 w-4" />
              <span className="text-xs font-black uppercase tracking-widest">Nueva actualización</span>
            </div>
            <button
              type="button"
              onClick={() => setShow(false)}
              className="text-stone-500 hover:text-ink transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div>
            <p className="text-sm font-bold text-ink">¡Draxel se ha actualizado!</p>
            <p className="mt-1 text-xs text-stone-600 leading-relaxed">
              Hemos mejorado la tienda. Los pedidos ahora son remotos y más seguros.
              Si no ves algún cambio, prueba a recargar la página.
            </p>
          </div>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="flex items-center justify-center gap-2 rounded-xl bg-accent-soft px-4 py-2 text-xs font-bold text-ink transition hover:bg-paper/20"
          >
            <RefreshCw className="h-3 w-3" />
            Recargar ahora
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
