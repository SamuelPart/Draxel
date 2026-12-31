import { useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { Heart } from 'lucide-react'
import type { Product } from '../types'
import { CATEGORY_ACCENT, CATEGORY_LABELS } from '../types'
import { formatPEN } from '../lib/utils'
import { ProductImage } from './ProductImage'
import { etiquetaUltimas, stockStatus } from '../lib/stock'
import { cn } from '../lib/utils'

function tagOf(p: Product): string | null {
  if (p.categoria === 'gadgets') return 'TECH'
  if (p.nuevo) return 'DROP 01'
  return null
}

/** Tarjeta con inclinación 3D reactiva al puntero y brillo especular. */
interface Props {
  product: Product
  onOpen: (p: Product) => void
  guardado: boolean
  onToggleGuardado: (id: string) => void
  /** Con morph activo, la imagen y el título se animan hacia la ficha. Desactivar si el producto aparece dos veces. */
  morph?: boolean
}

/** Tarjeta con inclinación 3D reactiva al puntero y brillo especular. */
export function ProductCard({ product, onOpen, guardado, onToggleGuardado, morph = true }: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const sx = useSpring(mx, { stiffness: 220, damping: 22 })
  const sy = useSpring(my, { stiffness: 220, damping: 22 })
  const rotateX = useTransform(sy, [0, 1], [7, -7])
  const rotateY = useTransform(sx, [0, 1], [-7, 7])
  const glowX = useTransform(sx, [0, 1], [0, 100])
  const glowY = useTransform(sy, [0, 1], [0, 100])
  const glow = useMotionTemplate`radial-gradient(circle at ${glowX}% ${glowY}%, rgba(255,255,255,0.16), transparent 55%)`

  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  const onLeave = () => {
    mx.set(0.5)
    my.set(0.5)
  }

  const tag = tagOf(product)
  const stock = stockStatus(product)

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="relative h-full"
    >
    <motion.button
      ref={ref}
      type="button"
      onClick={() => onOpen(product)}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{ rotateX, rotateY, transformPerspective: 900 }}
      className="group relative block w-full text-left"
      aria-label={`Ver ${product.nombre}`}
    >
      <div className="glass relative h-full overflow-hidden rounded-2xl p-2.5 transition-shadow duration-500 group-hover:shadow-[0_30px_60px_-30px_rgba(245,158,11,0.35)] sm:p-3">
        <div className="relative aspect-[3/4] overflow-hidden rounded-xl sm:aspect-[4/5]">
          <ProductImage
            src={product.imagen}
            alt={product.nombre}
            layoutId={morph ? `product-media-${product.id}` : undefined}
            className="h-full w-full"
          />
          <motion.div className="pointer-events-none absolute inset-0" style={{ background: glow }} />
          {tag && (
            <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-obsidian/70 px-2 py-0.5 font-mono text-[9px] tracking-widest text-white/80">
              {tag}
            </span>
          )}
          {stock.tipo === 'ultimas' && (
            <span className="absolute bottom-2.5 left-2.5 rounded-full bg-amber px-2.5 py-1 font-mono text-[10px] font-bold text-obsidian">
              {etiquetaUltimas(stock.unidades)}
            </span>
          )}
          {!product.disponible && (
            <span className="absolute inset-0 grid place-items-center bg-obsidian/60 font-mono text-xs tracking-[0.3em] text-white/70">
              AGOTADO
            </span>
          )}
        </div>
        <div className="mt-3 px-1">
          <p className={cn("font-mono text-[10px] uppercase tracking-widest", CATEGORY_ACCENT[product.categoria].text)}>{CATEGORY_LABELS[product.categoria]}</p>
          <motion.h3 layoutId={morph ? `product-title-${product.id}` : undefined} className="mt-1 font-display text-base font-bold leading-snug sm:text-base">
            {product.nombre}
          </motion.h3>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="flex items-baseline gap-2">
              {product.precioAnterior && (
                <s className="font-mono text-xs text-white/40">{formatPEN(product.precioAnterior)}</s>
              )}
              <span className="font-mono text-base text-amber sm:text-sm">{formatPEN(product.precio)}</span>
            </span>
            {product.reviews > 0 && <span className="font-mono text-[11px] text-white/45">★ {product.rating.toFixed(1)}</span>}
          </div>
        </div>
      </div>
    </motion.button>
      <button
        type="button"
        onClick={() => onToggleGuardado(product.id)}
        aria-pressed={guardado}
        aria-label={guardado ? `Quitar ${product.nombre} de guardados` : `Guardar ${product.nombre}`}
        className={cn(
          'absolute right-3.5 top-3.5 z-10 grid h-9 w-9 place-items-center rounded-full border backdrop-blur-md transition active:scale-90 sm:right-4 sm:top-4',
          guardado
            ? 'border-rose-400/60 bg-rose-500/25 text-rose-300'
            : 'border-white/20 bg-obsidian/60 text-white/80 hover:border-white/50 hover:text-white',
        )}
      >
        <Heart className={cn('h-4 w-4', guardado && 'fill-current')} />
      </button>
    </motion.div>
  )
}
