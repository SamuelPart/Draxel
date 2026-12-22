import type { FC } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MessageCircle } from 'lucide-react'
import { WHATSAPP_NUMBER } from '../lib/config'
import { useUIStore } from '../store/ui'

const CHAT_MESSAGE = encodeURIComponent(
  '¡Hola DRAXEL! 👋 Quiero hacer una consulta sobre el catálogo / mi pedido.'
)

/**
 * Botón flotante de WhatsApp (soporte al cliente) en todas las páginas.
 * Abre el chat directo sin pasar por el checkout.
 */
export const WhatsAppButton: FC = () => {
  const cartOpen = useUIStore((s) => s.cartOpen)

  // Cuando el drawer del carrito está abierto no lo tapemos: se esconde.
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${CHAT_MESSAGE}`

  return (
    <AnimatePresence>
      {!cartOpen && (
        <motion.a
          href={url}
          target="_blank"
          rel="noopener"
          aria-label="Escríbenos por WhatsApp"
          className="group fixed bottom-20 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full md:bottom-6 md:right-6"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.6 }}
          transition={{ type: 'spring', stiffness: 320, damping: 24, delay: 0.2 }}
        >
          {/* Halo pulsante */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[#25d366]/25 animate-ping [animation-duration:2.5s]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-10 rounded-full bg-[#25d366]/20 blur-xl"
          />
          <span className="relative flex h-full w-full items-center justify-center rounded-full bg-[#25d366] shadow-[0_8px_28px_rgba(37,211,102,0.45)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
            <MessageCircle size={26} className="text-white" strokeWidth={2.2} aria-hidden="true" />
          </span>
          {/* Tooltip */}
          <span className="pointer-events-none absolute right-full top-1/2 mr-3 -translate-y-1/2 whitespace-nowrap rounded-lg border border-line bg-card/95 px-3 py-1.5 text-xs font-medium text-white opacity-0 backdrop-blur transition-opacity duration-200 group-hover:opacity-100 md:group-hover:-mr-3">
            ¿Dudas? Escríbenos
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  )
}
