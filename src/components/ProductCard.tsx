import { useState } from 'react'
import type { FC } from 'react'
import { Heart, Eye, Plus, Check } from 'lucide-react'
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
 * Tarjeta de producto optimizada para móvil: sin GlowCard, sin framer-motion agresivo.
 * Animaciones puramente CSS para no bloquear scroll.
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

  return (
    <div className="group relative flex flex-col gap-2.5 rounded-2xl bg-[#15151a] p-2.5 sm:p-3.5">
      {/* Contenedor de imagen */}
      <div className="relative aspect-square overflow-hidden rounded-xl bg-[#0c0c0f]">
        <img
          src={product.imagenes[0]}
          alt={product.nombre}
          loading="lazy"
          className={`absolute inset-0 h-full w-full object-cover transition duration-300 ${
            secondImage ? 'group-hover:opacity-0' : ''
          } ${!product.disponible ? 'opacity-60 saturate-50' : ''}`}
        />
        {secondImage && (
          <img
            src={secondImage}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-300 group-hover:opacity-100"
          />
        )}

        {/* Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {product.nuevo && (
            <span className="rounded-full bg-acid px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink">
              Nuevo
            </span>
          )}
          {!product.disponible && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-zinc-300">
              Agotado
            </span>
          )}
          {product.disponible && product.stock !== undefined && product.stock <= 5 && (
            <span className="rounded-full bg-red-500/90 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white animate-pulse">
              ¡Casi agotado!
            </span>
          )}
        </div>

        {/* Favorito */}
        <button
          type="button"
          onClick={() => toggleFav(product.id)}
          aria-label="Favorito"
          className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-ink/60 backdrop-blur-sm transition active:scale-90"
        >
          <Heart className={`h-4 w-4 ${isFav ? 'fill-acid text-acid' : 'text-white/70'}`} />
        </button>

        {/* Overlay de gradiente */}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-transparent to-transparent" />
      </div>

      {/* Acciones: siempre visibles en móvil */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={handleAdd}
          disabled={!product.disponible || added}
          aria-label={added ? 'Añadido al carrito' : 'Añadir al carrito'}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-3 text-xs font-bold transition sm:py-2.5 sm:text-sm sm:font-semibold ${
            added
              ? 'bg-volt text-ink active:scale-95'
              : product.disponible
                ? 'bg-acid text-ink active:scale-95 sm:bg-white/90 sm:text-ink'
                : 'cursor-not-allowed bg-white/5 text-zinc-600 sm:bg-white/10'
          }`}
        >
          {added ? (
            <>
              <Check className="h-3.5 w-3.5" /> Añadido
            </>
          ) : product.disponible ? (
            <>
              <Plus className="h-3.5 w-3.5" /> Añadir
            </>
          ) : (
            'Agotado'
          )}
        </button>
        <button
          type="button"
          onClick={() => onQuickView(product.id)}
          aria-label="Vista rápida"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/90 text-ink transition active:scale-95 sm:h-8 sm:w-8 sm:bg-white/10 sm:text-white sm:ring-1 sm:ring-white/20 sm:hover:bg-acid sm:hover:text-ink"
        >
          <Eye className="h-4 w-4" />
        </button>
      </div>

      {/* Info */}
      <div className="flex flex-col gap-0.5">
        <p className="text-[10px] uppercase tracking-widest text-volt">
          {CATEGORY_LABELS[product.categoria]}
        </p>
        <h3 className="line-clamp-2 font-display text-[13px] font-semibold leading-snug text-white sm:text-sm">
          {product.nombre}
        </h3>
        <div className="mt-1 flex items-baseline gap-1.5 sm:mt-0">
          <p className="font-display text-sm font-bold text-acid sm:text-base">
            {formatPrice(product.precio)}
          </p>
          <p className="text-[10px] text-zinc-500 sm:text-[11px]">
            ★ {product.rating.toFixed(1)} ({product.reviews})
          </p>
        </div>
      </div>
    </div>
  )
}
