import type { FC } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, Store, ShoppingCart, Heart, User } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useCartStore, cartCount } from '../../store/cart'
import { useFavoritesStore } from '../../store/favorites'
import { useUIStore } from '../../store/ui'

const Badge: FC<{ count: number }> = ({ count }) =>
  count > 0 ? (
    <span
      className="absolute -top-1 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-acid px-1 text-[10px] font-bold text-ink shadow-[0_0_10px_rgba(204,255,0,0.5)]"
      aria-hidden="true"
    >
      {count}
    </span>
  ) : null

/** Barra de navegación inferior estilo app nativa. Solo móvil (< 768px, vía md:hidden en App). */
export const BottomNav: FC = () => {
  const { pathname } = useLocation()
  const items = useCartStore((s) => s.items)
  const openCart = useUIStore((s) => s.openCart)
  const favCount = useFavoritesStore((s) => s.ids.length)

  const active = (p: string) => pathname === p

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 md:hidden"
      aria-label="Navegación principal"
    >
      <div className="glass absolute inset-0 rounded-t-2xl border-t border-line" />
      <div className="relative flex items-stretch justify-around px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] pt-2">
        {/* Inicio */}
        <Link
          to="/"
          aria-label="Inicio"
          className={`relative flex h-12 w-16 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition-colors ${
            active('/') ? 'text-acid' : 'text-white/55 hover:text-white/80'
          }`}
        >
          <Home size={22} strokeWidth={active('/') ? 2.4 : 1.8} aria-hidden="true" />
          <span>Inicio</span>
        </Link>

        {/* Tienda */}
        <Link
          to="/tienda"
          aria-label="Tienda"
          className={`relative flex h-12 w-16 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition-colors ${
            active('/tienda') ? 'text-acid' : 'text-white/55 hover:text-white/80'
          }`}
        >
          <Store size={22} strokeWidth={active('/tienda') ? 2.4 : 1.8} aria-hidden="true" />
          <span>Tienda</span>
        </Link>

        {/* Carrito: abre el CartDrawer global */}
        <button
          type="button"
          onClick={openCart}
          aria-label={`Carrito, ${cartCount(items)} artículos`}
          className="relative flex h-12 w-16 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium text-white/55 transition-colors active:text-white"
        >
          <span className="relative">
            <ShoppingCart size={22} strokeWidth={1.8} aria-hidden="true" />
            <Badge count={cartCount(items)} />
          </span>
          <span>Carrito</span>
        </button>

        {/* Favoritos */}
        <Link
          to="/favoritos"
          aria-label={`Favoritos, ${favCount}`}
          className={`relative flex h-12 w-16 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition-colors ${
            active('/favoritos') ? 'text-acid' : 'text-white/55 hover:text-white/80'
          }`}
        >
          <span className="relative">
            <Heart size={22} strokeWidth={1.8} aria-hidden="true" />
            <Badge count={favCount} />
          </span>
          <span>Favoritos</span>
        </Link>

        {/* Mis pedidos */}
        <Link
          to="/mis-pedidos"
          aria-label="Mis pedidos"
          className={`relative flex h-12 w-16 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition-colors ${
            active('/mis-pedidos') ? 'text-acid' : 'text-white/55 hover:text-white/80'
          }`}
        >
          <span className="relative">
            <User size={22} strokeWidth={active('/mis-pedidos') ? 2.4 : 1.8} aria-hidden="true" />
          </span>
          <span>Pedidos</span>
        </Link>

        {/* Indicador activo animado */}
        <AnimatePresence>
          <motion.div
            key={pathname}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="pointer-events-none absolute -top-px left-1/2 h-0.5 w-16 -translate-x-1/2 rounded-full bg-acid shadow-[0_0_12px_rgba(204,255,0,0.6)]"
          />
        </AnimatePresence>
      </div>
    </nav>
  )
}
