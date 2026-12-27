import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { HeartCrack } from 'lucide-react'
import { motion } from 'framer-motion'
import { useProducts, ProductGridSkeleton, ProductsError } from '../hooks/useProducts'
import { useFavoritesStore } from '../store/favorites'
import { useUIStore } from '../store/ui'
import { ProductCard } from '../components/ProductCard'
import { PageMeta } from '../components/PageMeta'

/**
 * Vista de favoritos: grid de 2 columnas (estilo app) en móvil y 4 en escritorio.
 * El botón del corazón de cada card permite quitarlos de aquí mismo.
 */
export const Favorites: FC = () => {
  const ids = useFavoritesStore((s) => s.ids)
  const setQuickView = useUIStore((s) => s.setQuickView)
  const { products, loading, error, refetch } = useProducts()
  const favProducts = products.filter((p) => ids.includes(p.id))

  if (loading) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <PageMeta
          title="Favoritos — DRAXEL"
          description="Tu colección de prendas DRAXEL favoritas."
          path="/favoritos"
          noindex
        />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">Tu colección</p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">Favoritos</h1>
        </div>
        <ProductGridSkeleton count={4} />
      </section>
    )
  }

  if (error) {
    return (
      <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-14">
        <PageMeta
          title="Favoritos — DRAXEL"
          description="Tu colección de prendas DRAXEL favoritas."
          path="/favoritos"
          noindex
        />
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">Tu colección</p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">Favoritos</h1>
        </div>
        <ProductsError message={error} onRetry={refetch} />
      </section>
    )
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 md:px-6 md:py-14">
      <PageMeta
        title="Favoritos — DRAXEL"
        description="Tu colección de prendas DRAXEL favoritas."
        path="/favoritos"
        noindex
      />
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-volt">Tu colección</p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">Favoritos</h1>
          <p className="mt-1 text-sm text-white/50">{favProducts.length} producto{favProducts.length === 1 ? '' : 's'}</p>
        </div>
      </div>

      {favProducts.length === 0 ? (
        <div className="glass flex flex-col items-center gap-3 rounded-3xl border border-line px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-card text-volt">
            <HeartCrack size={26} aria-hidden="true" />
          </span>
          <h2 className="text-lg font-semibold">Aún no tienes favoritos</h2>
          <p className="max-w-xs text-sm text-white/50">
            Toca el corazón en cualquier producto para guardarlo aquí.
          </p>
          <Link
            to="/tienda"
            className="mt-2 inline-flex h-11 items-center rounded-full bg-acid px-5 text-sm font-bold text-ink shadow-[0_0_24px_rgba(204,255,0,0.35)]"
          >
            Ver tienda
          </Link>
        </div>
      ) : (
        <motion.div layout className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {favProducts.map((p) => (
            <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
          ))}
        </motion.div>
      )}
    </section>
  )
}
