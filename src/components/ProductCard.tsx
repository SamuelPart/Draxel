import { useState } from 'react'
import type { FC } from 'react'
import { Heart, Eye, Check } from 'lucide-react'
import type { Product } from '../types'
import { CATEGORY_LABELS } from '../types'
import { useFavoritesStore } from '../store/favorites'
import { useCartStore } from '../store/cart'

export const formatPrice = (n: number) =>
  new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }).format(n)

interface ProductCardProps {
  product: Product
  onQuickView: (id: string) => void
}

/**
 * Tarjeta de producto de la colección: imagen en formato retrato sobre un fondo
 * neutro, nombre en serif y acciones sobrias. Animaciones solo CSS para no
 * bloquear el scroll en móvil.
 */
export const ProductCard: FC<ProductCardProps> = ({ product, onQuickView }) => {
  const isFav = useFavoritesStore((s) => s.ids.includes(product.id))
  const toggleFav = useFavoritesStore((s) => s.toggle)
  const addItem = useCartStore((s) => s.addItem)
  const [added, setAdded] = useState(false)

  const handleAdd = () => {
    if (!product.disponible || added) return
    addItem({ productId: product.id, talla: null, variante: null })
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const secondImage = product.imagenes[1]
  const lowStock = product.disponible && product.stock !== undefined && product.stock <= 5

  return (
    <article className="group flex h-full flex-col">
      {/* Imagen */}
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-panel ring-1 ring-line">
        <img
          src={product.imagenes[0]}
          alt={product.nombre}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.02] ${
            secondImage ? 'group-hover:opacity-0' : ''
          } ${!product.disponible ? 'opacity-60 grayscale' : ''}`}
        />
        {secondImage && (
          <img
            src={secondImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 ease-out group-hover:opacity-100"
          />
        )}

        {/* Etiquetas */}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {product.nuevo && (
            <span className="bg-ink px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-paper">
              Nuevo
            </span>
          )}
          {!product.disponible && (
            <span className="bg-card/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-stone-600">
              Agotado
            </span>
          )}
          {lowStock && (
            <span className="bg-card/90 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-accent">
              Últimas unidades
            </span>
          )}
        </div>

        {/* Favorito */}
        <button
          type="button"
          onClick={() => toggleFav(product.id)}
          aria-label={isFav ? 'Quitar de favoritos' : 'Añadir a favoritos'}
          aria-pressed={isFav}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-card/90 backdrop-blur-sm transition active:scale-90"
        >
          <Heart className={`h-4 w-4 ${isFav ? 'fill-accent text-accent' : 'text-stone-500'}`} />
        </button>
      </div>

      {/* Información */}
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-accent">
          {CATEGORY_LABELS[product.categoria]}
        </p>
        <h3 className="mt-1.5 line-clamp-2 font-display text-lg leading-snug text-ink sm:text-xl">
          {product.nombre}
        </h3>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <p className="text-sm font-medium tabular-nums text-ink sm:text-base">{formatPrice(product.precio)}</p>
          <p className="text-[11px] tabular-nums text-stone-500">
            ★ {product.rating.toFixed(1)} <span className="text-stone-400">({product.reviews})</span>
          </p>
        </div>

        {/* Acciones */}
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.disponible || added}
            aria-label={added ? 'Añadido al carrito' : 'Añadir al carrito'}
            className={`flex flex-1 items-center justify-center gap-2 border py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] transition active:scale-[0.98] ${
              added
                ? 'border-accent bg-accent text-white'
                : product.disponible
                  ? 'border-ink text-ink hover:bg-ink hover:text-paper'
                  : 'cursor-not-allowed border-line text-stone-400'
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" /> Añadido
              </>
            ) : product.disponible ? (
              'Añadir'
            ) : (
              'Agotado'
            )}
          </button>
          <button
            type="button"
            onClick={() => onQuickView(product.id)}
            aria-label="Vista rápida"
            className="grid h-10 w-10 shrink-0 place-items-center border border-line text-stone-600 transition hover:border-ink hover:text-ink active:scale-95"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>
    </article>
  )
}
