import { useEffect, useState } from 'react'
import type { FC } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useProducts } from '../hooks/useProducts'
import { CATEGORY_LABELS } from '../types'
import { useUIStore } from '../store/ui'
import { useCartStore } from '../store/cart'
import { Link } from 'react-router-dom'
import { formatPrice } from './ProductCard'
import { AddToCart } from './ui/prestige-add-to-cart'

/** Modal de vista rápida: galería + tallas/variantes + añadir al carrito. */
export const QuickView: FC = () => {
  const quickViewId = useUIStore((s) => s.quickViewId)
  const setQuickView = useUIStore((s) => s.setQuickView)
  const showToast = useUIStore((s) => s.showToast)
  const items = useCartStore((s) => s.items)
  const addItem = useCartStore((s) => s.addItem)
  const removeItem = useCartStore((s) => s.removeItem)
  const updateQty = useCartStore((s) => s.updateQty)
  const { products } = useProducts()
const product = quickViewId ? products.find(p => p.id === quickViewId) : undefined
  const [img, setImg] = useState(0)
  const [talla, setTalla] = useState<string | null>(null)
  const [variante, setVariante] = useState<string | null>(null)

  useEffect(() => {
    if (product) {
      setImg(0)
      setTalla(product.tallas?.[0] ?? null)
      setVariante(product.variantes?.[0] ?? null)
    }
  }, [product])

  const itemKey = {
    talla: product && product.tallas ? talla : null,
    variante: product && product.variantes ? variante : null,
  }

  const currentQty = product
    ? items.find(
        (i) =>
          i.productId === product.id && i.talla === itemKey.talla && i.variante === itemKey.variante,
      )?.cantidad ?? 0
    : 0

  const onQtyChange = (next: number) => {
    if (!product) return
    if (next <= 0) {
      removeItem(product.id, itemKey)
    } else if (next > currentQty) {
      addItem({ productId: product.id, talla: itemKey.talla, variante: itemKey.variante })
      showToast(`Añadido ${product.nombre} al carrito ✓`)
    } else {
      updateQty(product.id, itemKey, next)
    }
  }

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-paper/80 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setQuickView(null)}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.94, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 20 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="grid max-h-[90vh] w-full max-w-4xl grid-cols-1 overflow-y-auto rounded-3xl glass ring-1 ring-ink/10 md:grid-cols-2 md:overflow-hidden"
          >
            {/* Galería */}
            <div className="relative">
              <img
                src={product.imagenes[img]}
                alt={product.nombre}
                className="h-64 w-full object-cover md:h-full"
              />
              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
                {product.imagenes.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Imagen ${i + 1}`}
                    onClick={() => setImg(i)}
                    className={`h-2 rounded-full transition-all ${
                      i === img ? 'w-6 bg-accent' : 'w-2 bg-paper/30'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setQuickView(null)}
                className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-paper/60 backdrop-blur"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Info */}
            <div className="flex flex-col gap-4 p-6 md:p-8">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-accent">
                  {CATEGORY_LABELS[product.categoria] ?? product.categoria}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-ink">{product.nombre}</h2>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{product.descripcion}</p>
              </div>

              <div className="flex items-baseline gap-3">
                <span className="font-display text-3xl font-bold text-accent">
                  {formatPrice(product.precio)}
                </span>
                <span className="text-xs text-stone-500">
                  ★ {product.rating.toFixed(1)} · {product.reviews} reseñas
                </span>
              </div>

              {product.tallas && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-600">
                    Talla
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.tallas.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTalla(t)}
                        className={`min-w-10 rounded-lg px-3 py-2 text-xs font-semibold ring-1 transition ${
                          talla === t
                            ? 'bg-accent text-white ring-accent'
                            : 'text-stone-700 ring-ink/15 hover:ring-ink/40'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {product.variantes && (
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-stone-600">
                    {product.categoria === 'gadgets' ? 'Color / Capacidad' : 'Variante'}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.variantes.map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVariante(v)}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold ring-1 transition ${
                          variante === v
                            ? 'bg-accent text-white ring-accent'
                            : 'text-stone-700 ring-ink/15 hover:ring-ink/40'
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-auto flex flex-col gap-3 sm:flex-row">
                <AddToCart
                  price={formatPrice(product.precio)}
                  label="Añadir al carrito"
                  quantity={currentQty}
                  onQuantityChange={onQtyChange}
                  className="w-full sm:flex-1"
                />
                <Link
                  to={`/producto/${product.id}`}
                  onClick={() => setQuickView(null)}
                  className="rounded-xl px-5 py-3.5 text-sm font-semibold ring-1 ring-ink/15 transition hover:bg-accent-soft"
                >
                  Ver detalle
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
