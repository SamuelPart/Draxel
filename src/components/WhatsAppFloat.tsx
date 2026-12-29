import { whatsappUrl } from '../lib/whatsapp'
import { WhatsAppIcon } from './WhatsAppIcon'

/** Botón fijo para escribir por WhatsApp. Solo se muestra en móvil. */
export function WhatsAppFloat() {
  return (
    <a
      href={whatsappUrl('Hola DRAXEL, quisiera más información sobre el catálogo.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_12px_30px_-8px_rgba(37,211,102,0.6)] transition hover:brightness-110 active:scale-95 md:hidden"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  )
}
