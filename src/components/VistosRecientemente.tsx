import { ProductCard } from './ProductCard'
import type { Product } from '../types'

interface Props {
  productos: Product[]
  guardados: Set<string>
  onToggleGuardado: (id: string) => void
  onOpen: (p: Product) => void
}

/** Fila horizontal con los productos que la persona abrió antes. */
export function VistosRecientemente({ productos, guardados, onToggleGuardado, onOpen }: Props) {
  if (productos.length === 0) return null

  return (
    <section aria-labelledby="vistos-titulo" className="mt-16 border-t border-white/10 pt-10">
      <div className="mb-6 flex items-end justify-between">
        <h2 id="vistos-titulo" className="font-display text-2xl font-extrabold md:text-3xl">
          Vistos recientemente
        </h2>
        <span className="font-mono text-xs text-white/40">{productos.length} piezas</span>
      </div>
      <ul className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:-mx-8 md:px-8 sm:gap-5">
        {productos.map((p) => (
          <li key={p.id} className="w-[44vw] shrink-0 snap-start sm:w-56 lg:w-64">
            <ProductCard
              product={p}
              onOpen={onOpen}
              guardado={guardados.has(p.id)}
              onToggleGuardado={onToggleGuardado}
              morph={false}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
