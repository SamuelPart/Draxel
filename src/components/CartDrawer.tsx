import { useMemo, useEffect } from 'react'
import type { FC } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X, Minus, Plus, Trash2, ArrowRight, Truck, ShieldCheck, BadgePercent } from 'lucide-react'
import { FREE_SHIPPING_THRESHOLD } from '../lib/config'
import { useUIStore } from '../store/ui'
import { useCartStore, cartSubtotal, cartCount } from '../store/cart'
import { getProductFromCache } from '../hooks/useProducts'
import { useProducts } from '../hooks/useProducts'
import { formatPrice } from './ProductCard'

export const SHIPPING_FEE = 15

export const CartDrawer: FC = () => {
  const open = useUIStore((s) => s.cartOpen)
  const closeCart = useUIStore((s) => s.closeCart)
  const showToast = useUIStore((s) => s.showToast)
  const items = useCartStore((s) => s.items)
  const addItem = useCartStore((s) => s.addItem)
  const updateQty = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)

  const subtotal = cartSubtotal(items)
  const count = cartCount(items)
  const freeShipping = subtotal >= FREE_SHIPPING_THRESHOLD
  const shipping = items.length === 0 || freeShipping ? 0 : SHIPPING_FEE
  const discount = Math.round(subtotal * 0.05) // 5% por comprar
  const total = subtotal - discount + shipping

  const { products } = useProducts()

  // Categoría más frecuente en el carrito (por cantidad) para el upsell
  const upsell = useMemo(() => {
    const catCounts: Record<string, number> = {}
    items.forEach((i) => {
      const p = getProductFromCache(i.productId)
      if (p) catCounts[p.categoria] = (catCounts[p.categoria] ?? 0) + i.cantidad
    })
    const topCat =
      items.length > 0
        ? Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0]?.[0]
        : undefined
    const inCart = new Set(items.map((i) => i.productId))
    const pool = items.length > 0
      ? products.filter((p) => p.categoria === topCat && !inCart.has(p.id))
      : products.filter((p) => p.nuevo && !inCart.has(p.id))
    return pool.slice(0, 3)
  }, [items, products])

  // Bloquea el scroll y cierra con Escape
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeCart()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
    }
  }, [open, closeCart])

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 z-50 bg-paper/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.aside
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-line bg-panel"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            role="dialog"
            aria-label="Carrito"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 className="font-display text-lg font-bold text-ink">
                Carrito <span className="text-accent">({count})</span>
              </h2>
              <button
                type="button"
                onClick={closeCart}
                aria-label="Cerrar carrito"
                className="grid h-9 w-9 place-items-center rounded-lg text-stone-600 transition hover:bg-accent-soft hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Free-shipping progress bar */}
            {items.length > 0 && (
              <div className="px-5 py-3">
                <div className="flex items-center justify-between mb-1.5 text-xs font-semibold text-stone-600">
                  <span>
                    {freeShipping ? '¡Envío gratis!' : `Envío gratis desde ${formatPrice(
                      FREE_SHIPPING_THRESHOLD,
                    )}`}
                  </span>
                  {!freeShipping && (
                    <span className="text-accent">
                      {formatPrice(Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal))} para completar
                    </span>
                  )}
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-stone-200">
                  <motion.div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                      backgroundColor: freeShipping ? 'var(--color-accent)' : 'var(--color-accent)',
                    }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
                  <motion.span
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    className="grid h-16 w-16 place-items-center rounded-full bg-card ring-1 ring-line"
                  >
                    <Trash2 className="h-6 w-6 text-stone-500" />
                  </motion.span>
                  <p className="font-display text-base font-semibold text-ink">Tu carrito está vacío</p>
                  <p className="max-w-[220px] text-sm text-stone-500">
                    Agrega piezas desde la tienda y aparecen aquí.
                  </p>
                  <Link
                    to="/tienda"
                    onClick={closeCart}
                    className="mt-2 rounded-lg bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-accent"
                  >
                    Ver tienda
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  <AnimatePresence initial={false}>
                    {items.map((i) => {
                      const p = getProductFromCache(i.productId)
                      if (!p) return null
                      const key = `${i.productId}__${i.talla ?? ''}__${i.variante ?? ''}`
                      return (
                        <motion.li
                          key={key}
                          layout
                          initial={{ opacity: 0, x: 40 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          transition={{ duration: 0.25 }}
                          className="flex gap-3 rounded-xl bg-card p-3 ring-1 ring-line"
                        >
                          <img
                            src={p.imagenes[0]}
                            alt={p.nombre}
                            className="h-20 w-16 shrink-0 rounded-lg object-cover"
                          />
                          <div className="flex flex-1 flex-col">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-sm font-semibold text-ink">{p.nombre}</p>
                                {(i.talla || i.variante) && (
                                  <p className="text-xs text-stone-500">
                                    {[i.variante, i.talla].filter(Boolean).join(' · ')}
                                  </p>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() => removeItem(i.productId, { talla: i.talla, variante: i.variante })}
                                aria-label="Eliminar"
                                className="text-stone-500 transition hover:text-accent"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="mt-auto flex items-center justify-between pt-2">
                              <div className="flex items-center gap-1 rounded-lg bg-paper ring-1 ring-line">
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQty(i.productId, { talla: i.talla, variante: i.variante }, i.cantidad - 1)
                                  }
                                  aria-label="Menos"
                                  className="grid h-7 w-7 place-items-center rounded-l-lg transition hover:bg-accent-soft"
                                >
                                  <Minus className="h-3.5 w-3.5" />
                                </button>
                                <span className="w-6 text-center text-xs font-bold text-ink">{i.cantidad}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateQty(i.productId, { talla: i.talla, variante: i.variante }, i.cantidad + 1)
                                  }
                                  aria-label="Más"
                                  className="grid h-7 w-7 place-items-center rounded-r-lg transition hover:bg-accent-soft"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                </button>
                              </div>
                              <p className="font-display text-sm font-bold text-accent">
                                {formatPrice(p.precio * i.cantidad)}
                              </p>
                            </div>
                          </div>
                        </motion.li>
                      )
                    })}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {/* Upsell */}
            {upsell.length > 0 && items.length > 0 && (
              <div className="border-t border-line px-5 py-4">
                <p className="mb-2.5 text-[10px] uppercase tracking-widest text-stone-500">
                  Te podría interesar
                </p>
                <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2">
                  {upsell.map((p) => (
                    <div
                      key={p.id}
                      className="shrink-0 w-48 flex flex-col gap-1.5 rounded-xl bg-card p-2 ring-1 ring-line"
                    >
                      <img
                        src={p.imagenes[0]}
                        alt={p.nombre}
                        className="h-24 w-full rounded-lg object-cover bg-stone-100"
                      />
                      <p className="line-clamp-1 text-[11px] font-semibold text-ink">{p.nombre}</p>
                      <div className="mt-auto flex items-baseline justify-between">
                        <span className="font-display text-sm font-bold text-accent">
                          {formatPrice(p.precio)}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            addItem({ productId: p.id, talla: null, variante: null })
                            showToast(`Añadido ${p.nombre} al carrito ✓`)
                          }}
                          className="grid h-7 w-7 place-items-center rounded-lg bg-accent text-white hover:bg-ink transition"
                          aria-label={`Añadir ${p.nombre} al carrito`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resumen */}
            {items.length > 0 && (
              <div className="border-t border-line px-5 py-4">
                {!freeShipping && (
                  <div className="mb-3">
                    <div className="mb-1.5 flex items-center justify-between text-xs text-stone-600">
                      <span>Te faltan {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} para envío gratis</span>
                      <Truck className="h-3.5 w-3.5 text-accent" />
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-card">
                      <motion.div
                        className="h-full rounded-full bg-accent"
                        initial={false}
                        animate={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  </div>
                )}
                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-stone-600">
                    <dt>Subtotal</dt>
                    <dd>{formatPrice(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <dt className="flex items-center gap-1">
                      <BadgePercent className="h-3.5 w-3.5 text-accent" /> Descuento (5%)
                    </dt>
                    <dd className="text-accent">−{formatPrice(discount)}</dd>
                  </div>
                  <div className="flex justify-between text-stone-600">
                    <dt className="flex items-center gap-1">
                      <Truck className="h-3.5 w-3.5 text-stone-500" /> Envío
                    </dt>
                    <dd>{shipping === 0 ? <span className="text-accent">Gratis</span> : formatPrice(shipping)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 font-display text-base font-bold text-ink">
                    <dt>Total</dt>
                    <dd className="text-accent">{formatPrice(total)}</dd>
                  </div>
                </dl>
                <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
                  <ShieldCheck className="h-3.5 w-3.5 text-accent" /> Pago seguro · Devoluciones en 30 días
                </div>
                <Link
                  to="/checkout"
                  onClick={closeCart}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-accent py-3.5 font-display text-sm font-bold text-white transition hover:brightness-110"
                >
                  Ir al checkout <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
