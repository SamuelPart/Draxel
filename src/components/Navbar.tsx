import { useEffect, useState, useRef } from 'react'
import type { FC, FormEvent } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useAnimationControls } from 'framer-motion'
import { ShoppingCart, Search, Menu, X, Zap, ChevronRight, User } from 'lucide-react'
import { useUIStore } from '../store/ui'
import { useCartStore, cartCount } from '../store/cart'
import { useAuthStore } from '../store/auth'
import { MagneticButton } from './MagneticButton'

const LINKS = [
  { to: '/', label: 'Inicio' },
  { to: '/tienda', label: 'Tienda' },
  { to: '/mis-pedidos', label: 'Mis pedidos' },
]

export const Navbar: FC = () => {
  const openCart = useUIStore((s) => s.openCart)
  const items = useCartStore((s) => s.items)
  const navigate = useNavigate()
  const accountUser = useAuthStore((s) => s.user)
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [desktopQuery, setDesktopQuery] = useState('')
  const [mobileQuery, setMobileQuery] = useState('')

  // Búsqueda del navbar: entra → /tienda?q=<término>; vacío → /tienda
  const goSearch = (query: string) => {
    const q = query.trim()
    navigate(q ? `/tienda?q=${encodeURIComponent(q)}` : '/tienda')
  }

  const onDesktopSearch = (e: FormEvent) => {
    e.preventDefault()
    goSearch(desktopQuery)
    setDesktopQuery('')
  }

  const onMobileSearch = (e: FormEvent) => {
    e.preventDefault()
    goSearch(mobileQuery)
    setMobileQuery('')
    setMobile(false)
  }

  // Bounce del carrito cuando cambia el total de artículos
  const cartCountTotal = cartCount(items)
  const bump = useAnimationControls()
  const prevCount = useRef(cartCountTotal)
  useEffect(() => {
    if (cartCountTotal > prevCount.current) {
      bump.start({ scale: [1, 1.25, 0.95, 1], transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } })
    }
    prevCount.current = cartCountTotal
  }, [cartCountTotal, bump])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        scrolled ? 'glass py-2.5' : 'py-5'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5">
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-acid text-ink transition group-hover:rotate-6">
            <Zap className="h-5 w-5" fill="currentColor" />
          </span>
          <span className="font-display text-xl font-bold tracking-[0.2em] text-white">
            DRAXEL
          </span>
        </Link>

        {/* Navegación centro */}
        <nav className="hidden items-center gap-8 md:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.to === '/'}
              className={({ isActive }) =>
                `relative text-sm font-medium transition ${
                  isActive ? 'text-acid' : 'text-zinc-400 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && (
                    <span className="absolute -bottom-1.5 left-0 h-0.5 w-full rounded bg-acid shadow-[0_0_10px_#ccff00]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
          <form
            onSubmit={onDesktopSearch}
            role="search"
            className="flex items-center gap-2 rounded-xl px-3 py-1.5 ring-1 ring-white/15 transition focus-within:ring-acid/40"
          >
            <Search className="h-4 w-4 shrink-0 text-zinc-400" />
            <input
              type="search"
              value={desktopQuery}
              onChange={(e) => setDesktopQuery(e.target.value)}
              placeholder="Buscar drops…"
              aria-label="Buscar en el catálogo"
              className="w-36 bg-transparent text-sm text-zinc-400 outline-none transition placeholder:text-zinc-500 focus:text-white"
            />
          </form>
          {/* Enlace a la cuenta: con sesión muestra el nombre; sin sesión, "Ingresar" */}
          <Link
            to="/cuenta"
            className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-sm font-bold transition ${
              accountUser
                ? 'bg-acid/10 text-acid ring-1 ring-acid/40 hover:bg-acid/20'
                : 'text-zinc-400 hover:text-white'
            }`}
            title={accountUser ? accountUser.email : 'Mi cuenta'}
          >
            <User className="h-4 w-4" />
            {accountUser ? accountUser.nombre.split(' ')[0] : 'Ingresar'}
          </Link>
        </nav>

        {/* Acciones */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito"
            className="relative grid h-10 w-10 place-items-center rounded-xl ring-1 ring-white/15 transition hover:bg-white/10"
          >
            <motion.span animate={bump} className="grid place-items-center">
              <ShoppingCart className="h-5 w-5" />
            </motion.span>
            {items.length > 0 && (
              <motion.span
                key={cartCountTotal}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-acid px-1 text-[10px] font-bold text-ink"
              >
                {cartCountTotal}
              </motion.span>
            )}
          </button>
          <MagneticButton
            className="hidden md:block rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-ink"
            onClick={() => navigate('/tienda')}
          >
            Comprar drops
          </MagneticButton>

          {/* Mobile menu */}
          <button
            type="button"
            onClick={() => setMobile((m) => !m)}
            aria-label="Menú"
            className="grid h-10 w-10 place-items-center rounded-xl ring-1 ring-white/15 md:hidden"
          >
            {mobile ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Menú móvil */}
      <AnimatePresence>
        {mobile && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="glass overflow-hidden border-t border-white/10 md:hidden"
          >
            <div className="flex flex-col px-4 py-3">
              {LINKS.map((l, i) => (
                <NavLink
                  key={l.to}
                  to={l.to}
                  end={l.to === '/'}
                  onClick={() => setMobile(false)}
                  style={{ transitionDelay: `${i * 40}ms` }}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-semibold transition ${
                      isActive ? 'bg-acid/15 text-acid' : 'text-zinc-300 active:bg-white/10'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {l.label}
                      {!isActive && <ChevronRight className="h-4 w-4 text-zinc-600" />}
                    </>
                  )}
                </NavLink>
              ))}
              <form onSubmit={onMobileSearch} role="search" className="px-4 py-2.5">
                <div className="flex items-center gap-2.5 rounded-xl bg-card px-3.5 py-3.5 ring-1 ring-line focus-within:ring-volt">
                  <Search className="h-4 w-4 shrink-0 text-zinc-500" />
                  <input
                    type="search"
                    value={mobileQuery}
                    onChange={(e) => setMobileQuery(e.target.value)}
                    placeholder="Buscar drops…"
                    aria-label="Buscar en el catálogo"
                    className="w-full bg-transparent text-base font-semibold text-white outline-none placeholder:text-zinc-600"
                  />
                </div>
              </form>
              <NavLink
                to="/cuenta"
                onClick={() => setMobile(false)}
                className="flex items-center justify-between rounded-xl px-4 py-3.5 text-base font-semibold text-zinc-300 transition active:bg-white/10"
              >
                <span className="flex items-center gap-2.5">
                  <User className="h-4.5 w-4.5" />
                  {accountUser ? accountUser.nombre : 'Mi cuenta'}
                </span>
                <ChevronRight className="h-4 w-4 text-zinc-600" />
              </NavLink>
              <MagneticButton
                className="mt-2 w-full rounded-xl bg-acid px-5 py-3.5 text-sm font-black uppercase tracking-widest text-ink"
                onClick={() => {
                  setMobile(false)
                  navigate('/tienda')
                }}
              >
                Comprar drops
              </MagneticButton>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
