import { Heart } from 'lucide-react'
import { WhatsAppIcon } from './WhatsAppIcon'
import { whatsappUrl, buildFavoritesMessage } from '../lib/whatsapp'
import { cn } from '../lib/utils'
import type { Product } from '../types'

interface Props {
  productos: Product[]
  soloGuardados: boolean
  onSoloGuardados: (v: boolean) => void
  onClear: () => void
}

/** Resumen de favoritos: ver solo guardados, enviar la lista por WhatsApp o vaciarla. */
export function FavoritesBar({ productos, soloGuardados, onSoloGuardados, onClear }: Props) {
  if (productos.length === 0) return null
  const n = productos.length

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/[0.06] p-3.5 md:px-5">
      <p className="flex items-center gap-2 font-mono text-xs text-white/75">
        <Heart className="h-4 w-4 fill-current text-rose-300" aria-hidden />
        {n} {n === 1 ? 'guardado' : 'guardados'}
      </p>
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          aria-pressed={soloGuardados}
          onClick={() => onSoloGuardados(!soloGuardados)}
          className={cn(
            'rounded-full border px-3.5 py-1.5 font-mono text-xs transition',
            soloGuardados ? 'border-white bg-white text-obsidian' : 'border-white/15 text-white/70 hover:border-white/40',
          )}
        >
          {soloGuardados ? 'Ver todo' : 'Solo guardados'}
        </button>
        <a
          href={whatsappUrl(buildFavoritesMessage(productos))}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-3.5 py-1.5 font-mono text-xs font-semibold text-white transition hover:brightness-110"
        >
          <WhatsAppIcon className="h-4 w-4" />
          Enviar lista
        </a>
        <button
          type="button"
          onClick={onClear}
          className="font-mono text-xs text-white/50 underline-offset-4 hover:text-white hover:underline"
        >
          Vaciar
        </button>
      </div>
    </div>
  )
}
