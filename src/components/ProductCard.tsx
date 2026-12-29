import { useRef, type PointerEvent as ReactPointerEvent } from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion'
import type { Product } from '../types'
import { CATEGORY_LABELS } from '../types'
import { formatPEN } from '../lib/utils'
import { ProductImage } from './ProductImage'
import { etiquetaUltimas, stockStatus } from '../lib/stock'

function tagOf(p: Product): string | null {
  if (p.categoria === 'gadgets') return 'TECH'
  if (p.nuevo) return 'DROP 01'
  return null
}

/** Tarjeta con inclinación 3D reactiva al puntero y brillo especular. */
export function ProductCard({ product, onOpen }: { product: Product; onOpen: (p: Product) => void }) {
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
        <div className="relative aspect-[4/5] overflow-hidden rounded-xl">
          <ProductImage
            src={product.imagen}
            alt={product.nombre}
            layoutId={`product-media-${product.id}`}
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
          <p className="font-mono text-[10px] uppercase tracking-widest text-cyan">{CATEGORY_LABELS[product.categoria]}</p>
          <motion.h3 layoutId={`product-title-${product.id}`} className="mt-1 font-display text-sm font-bold leading-snug sm:text-base">
            {product.nombre}
          </motion.h3>
          <div className="mt-2 flex items-baseline justify-between gap-2">
            <span className="font-mono text-sm text-amber">{formatPEN(product.precio)}</span>
            <span className="font-mono text-[11px] text-white/45">★ {product.rating.toFixed(1)}</span>
          </div>
        </div>
      </div>
    </motion.button>
  )
}
