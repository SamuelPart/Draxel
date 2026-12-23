import { useEffect, useState } from 'react'
import type { FC } from 'react'
import { motion } from 'framer-motion'
import { Download, Share, X } from 'lucide-react'

/** Evento que Chrome/Edge disparen cuando la app puede instalarse. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const SESSION_KEY = 'draxel_pwa_banner_visto'

/**
 * Banner "Instala DRAXEL" — solo móvil y solo mientras la tienda esté en
 * modo web (no standalone). En Android/Chrome usa el prompt nativo; en iOS
 * guía para "Compartir → Agregar a la pantalla de inicio".
 */
export const PwaInstall: FC = () => {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [ios, setIos] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches
    if (standalone) return
    if (sessionStorage.getItem(SESSION_KEY)) {
      setDismissed(true)
      return
    }

    const onPrompt = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)

    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent)
    setIos(isIos)

    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const close = () => {
    setDismissed(true)
    sessionStorage.setItem(SESSION_KEY, '1')
  }

  const install = async () => {
    if (!deferred) return
    await deferred.prompt()
    const { outcome } = await deferred.userChoice
    if (outcome === 'accepted') {
      setDeferred(null)
      close()
    }
  }

  // Sin señal de instalabilidad (ni prompt, ni iOS) no hay nada que mostrar
  if (dismissed || (!deferred && !ios)) return null

  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.35, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-16 md:hidden left-3 right-3 z-30"
    >
      <div className="glass flex items-center gap-3 rounded-2xl px-3 py-2.5 shadow-lg">
        {deferred ? (
          <button
            onClick={install}
            className="flex items-center gap-2 rounded-xl bg-acid px-3 py-2 text-xs font-black text-ink transition hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Instalar DRAXEL
          </button>
        ) : (
          <div className="flex items-center gap-2.5 rounded-xl bg-card px-3 py-2">
            <Share className="h-4 w-4 text-acid" />
            <p className="max-w-[180px] text-[11px] leading-tight text-white/70">
              Toca <span className="font-bold text-white">Compartir</span> y luego{' '}
              <span className="font-bold text-white">Agregar a la pantalla de inicio</span>
            </p>
          </div>
        )}
        <button
          onClick={close}
          aria-label="Cerrar"
          className="ml-auto rounded-lg p-1.5 text-white/40 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  )
}
