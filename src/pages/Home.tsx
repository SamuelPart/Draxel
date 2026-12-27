import { useEffect, useRef, useState } from 'react'
import type { FC, ElementType } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, RotateCcw, Truck } from 'lucide-react'
import { GlitchText } from '../components/GlitchText'
import { UnmaskPortal } from '../components/ui/unmask-portal'
import { Marquee } from '../components/Marquee'
import { ScrambleText } from '../components/ScrambleText'
import { Reveal } from '../components/Reveal'
import { ProductCard } from '../components/ProductCard'
import { QuickView } from '../components/QuickView'
import { useUIStore } from '../store/ui'
import { useProducts } from '../hooks/useProducts'
import { ProductGridSkeleton, ProductsError } from '../components/ProductsState'
import { PageMeta } from '../components/PageMeta'
import { CATEGORIES } from '../data/products'
import { CATEGORY_LABELS } from '../types'
import { Zap, Flame, Star, Headphones, Shirt, Footprints, Glasses, SquarePen } from 'lucide-react'

const MARQUEE_ITEMS = [
  'GADGETS', 'STREETWEAR', 'SNEAKERS', 'ACCESORIOS', 'NUEVOS DROPS', 'ENVÍO GRATIS + S/ 200',
]

/** Cyber-Streetwear: modelo urbano (máscara) y versión con brillo/rayos X (revelado). Mismo encuadre. */

/**
 * Variantes del hero, para comparar A/B:
 *  - 'categorias' (3)  → selector de categoría sobre el portal; shatter navega al drop.
 */
type HeroVariant = 'categorias' | string
const HERO_VARIANT: HeroVariant = 'categorias'

/** Glow por categoría: cada mundo lleva su acento sobre el mismo par robot → humano. */
const HERO_CAT_GLOW: Record<string, string> = {
  gadgets: '#00F0FF', // volt
  ropa: '#FFFFFF',
  zapatillas: '#CCFF00', // acid
  accesorios: '#FF6B00', // ámbar
}

const HERO_CAT_ORDER = ['gadgets', 'ropa', 'zapatillas', 'accesorios'] as const
type HeroCat = (typeof HERO_CAT_ORDER)[number]

/** Demo del teaser: el auto-reveal pasa a los 90 s. En producción, la fecha real del drop. */
const DROP_TEASER_SECONDS = 20

/** Cuenta regresiva HH:MM:SS a partir de milisegundos. */
const fmtCountdown = (ms: number) => {
  const s = Math.ceil(ms / 1000)
  const h = String(Math.floor(s / 3600)).padStart(2, '0')
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, '0')
  return `${h}:${m}:${String(s % 60).padStart(2, '0')}`
}

/** Iconos por categoría para el bento. */
const CAT_ICONS: Record<string, ElementType> = {
  gadgets: Headphones,
  ropa: Shirt,
  zapatillas: Footprints,
  accesorios: Glasses,
}

export const Home: FC = () => {
  const setQuickView = useUIStore((s) => s.setQuickView)
  const { products, loading, error, refetch } = useProducts()
  const drops = products.filter((p) => p.nuevo && p.disponible).slice(0, 4)

  /* ——— Hero: variantes A/B ——— */
  const heroPortalRef = useRef<HTMLDivElement>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Variante 3 — selector de categoría sobre el portal
  const [heroCat, setHeroCat] = useState<HeroCat>('gadgets')
  const activeCat = CATEGORIES.find((c) => c.id === heroCat)

  // Mapeo de imágenes por categoría: [máscara, revelado]
  const HERO_IMAGES: Record<HeroCat, { mask: string; reveal: string }> = {
    gadgets: { mask: '/images/gadgets-mask.jpg', reveal: '/images/gadgets-reveal.jpg' },
    ropa: { mask: '/images/mask.jpg', reveal: '/images/reveal.jpg' },
    zapatillas: { mask: '/images/sneaker-mask.jpg', reveal: '/images/sneaker-reveal.jpg' },
    accesorios: { mask: '/images/acc-mask.jpg', reveal: '/images/acc-reveal.jpg' },
  }
  const currentImages = HERO_IMAGES[heroCat]

  // Variante 1 — teaser de drop: cuenta regresiva + auto-shatter al cero
  const [teaser, setTeaser] = useState(DROP_TEASER_SECONDS * 1000)
  const teaserDone = teaser === 0
  const autoFired = useRef(false)
  useEffect(() => {
    if (HERO_VARIANT !== 'drop') return
    const id = window.setInterval(() => {
      setTeaser((t) => {
        if (t <= 0) {
          window.clearInterval(id)
          return 0
        }
        return t - 1000
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => {
    // Dispara el shatter del componente (pointerdown sintético; el handler solo filtra button !== 0)
    if (HERO_VARIANT !== 'drop' || autoFired.current || !teaserDone) return
    autoFired.current = true
    const root = heroPortalRef.current?.querySelector('[data-slot="unmask-portal"]')
    if (!root) return
    root.dispatchEvent(
      new PointerEvent('pointerdown', { button: 0, bubbles: true, cancelable: true }),
    )
  }, [teaserDone])

  return (
    <div className="pt-0">
      <PageMeta
        title="DRAXEL — Tech · Street · Sneakers"
        description="DRAXEL — tienda de gadgets tecnológicos, streetwear, sneakers y accesorios. Drops de alto impacto con envío a todo el Perú."
        path="/"
        image="https://draxel-kappa.vercel.app/images/reveal.jpg"
      />
      {/* ——— HERO: portal robot → humano full-bleed (filo a filo) ——— */}
      <section className="relative h-[640px] w-full overflow-hidden md:h-[760px]">
        {/* UnmaskPortal: el robot (máscara) se agrieta bajo el cursor y revela al humano */}
        {/* Escritorio: hero portal sin cambios */}
        <div className="hidden lg:block">
          <div ref={heroPortalRef} className="absolute inset-0 z-0">
          <UnmaskPortal
            maskImage={currentImages.mask}
            revealImage={currentImages.reveal}
            alt="Modelo urbano de streetwear que se agrieta al pasar el cursor, revelando la versión holográfica de alta tecnología"
            glowColor={HERO_VARIANT === 'categorias' ? (HERO_CAT_GLOW[heroCat] ?? '#00F0FF') : '#00F0FF'}
            backgroundColor="#09090b"
            hoverEffect="shatter"
            clickToShatter={true}
            sparks={true}
            revealSize={isMobile ? 10 : 14}
          />
        </div>
        </div>

        {/* Móvil: hero en video (solo por debajo de lg) */}
        <div className="absolute inset-0 lg:hidden">
          <video
            src="/media/hero-mobile.mp4"
            className="h-full w-full object-cover object-center"
            autoPlay
            loop
            muted
            playsInline
          />
        </div>

        {/* Velo lateral para legibilidad del texto */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-t from-ink via-ink/45 to-ink/10 md:bg-gradient-to-r md:from-ink md:via-ink/55 md:to-ink/10" />

        {/* Contenido */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full w-full min-w-0 max-w-7xl items-center px-4 md:px-8">
          <div className="pointer-events-auto min-w-0 max-w-lg">
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-7xl">
              <GlitchText text="DRAXEL" intensity="high" />
            </h1>

            {HERO_VARIANT === 'categorias' ? (
              <>
                {/* Variant 3 — el portal es la navegación: categoría activa + CTA de drop */}
                <p className="mt-5 max-w-md text-sm leading-relaxed text-zinc-300 md:text-base">
                  {activeCat && (
                    <>
                      El mundo de <span className="font-semibold text-white">{CATEGORY_LABELS[activeCat.id]}</span>.{' '}
                      {activeCat.descripcion}{' '}
                    </>
                  )}
                  Agrieta la máscara con el cursor y suelta el click para entrar al drop.
                </p>

                <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center md:mt-7 md:flex-wrap">
                  <Link
                    to={`/tienda?cat=${heroCat}`}
                    className="group flex items-center justify-center gap-2 rounded-xl bg-acid px-5 py-3 font-display text-sm font-bold text-ink shadow-[0_0_30px_rgba(204,255,0,0.35)] transition hover:brightness-110 sm:px-6 sm:py-3.5"
                  >
                    Drop {activeCat ? CATEGORY_LABELS[activeCat.id] : 'Destacado'}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                  <Link
                    to="/tienda"
                    className="w-full rounded-xl bg-white/5 px-5 py-3 text-center font-display text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur transition hover:bg-white/10 sm:w-auto sm:px-6 sm:py-3.5"
                  >
                    Todo el catálogo
                  </Link>
                </div>

                {/* Selector de categoría sobre el portal (cambia el glow de las grietas en vivo) */}
                <div className="mt-8 flex gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible">
                  {HERO_CAT_ORDER.map((id) => {
                    const cat = CATEGORIES.find((c) => c.id === id)
                    if (!cat) return null
                    const active = id === heroCat
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setHeroCat(id)}
                        aria-pressed={active}
                        className={
                          active
                            ? 'flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white ring-1 ring-white/40 backdrop-blur transition'
                            : 'flex items-center gap-2 rounded-full bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-wider text-zinc-400 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/10 hover:text-white'
                        }
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: HERO_CAT_GLOW[id] ?? '#00F0FF' }}
                        />
                        {CATEGORY_LABELS[id]}
                      </button>
                    )
                  })}
                </div>
              </>
            ) : (
              <>
                {/* Variant 1 — teaser del próximo drop con cuenta regresiva */}
                <p className="mt-5 max-w-md text-sm leading-relaxed text-zinc-300 md:text-base">
                  El próximo drop ya está en producción. Cuando el contador llegue a cero,
                  la máscara se rompe sola y se revela lo que hay debajo.
                </p>

                <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center md:mt-7 md:flex-wrap">
                  <Link
                    to="/tienda"
                    className="group flex items-center justify-center gap-2 rounded-xl bg-acid px-5 py-3 font-display text-sm font-bold text-ink shadow-[0_0_30px_rgba(204,255,0,0.35)] transition hover:brightness-110 sm:px-6 sm:py-3.5"
                  >
                    {teaserDone ? 'Ver el drop' : 'Reservar acceso'}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </Link>
                  <span
                    className={
                      teaserDone
                        ? 'w-full rounded-xl bg-volt/15 px-4 py-3 text-center font-display text-sm font-bold text-volt ring-1 ring-volt/40 sm:w-auto sm:px-5 sm:py-3.5'
                        : 'w-full rounded-xl bg-white/5 px-4 py-3 text-center font-display text-sm font-semibold tabular-nums text-white ring-1 ring-white/15 backdrop-blur sm:w-auto sm:px-5 sm:py-3.5'
                    }
                  >
                    {teaserDone ? 'REVELADO' : fmtCountdown(teaser)}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>

      </section>

      {/* ——— MARQUEE ——— */}
      <section className="border-y border-line bg-panel py-5">
        <Marquee
          items={MARQUEE_ITEMS.map((t, i) => (
            <span key={i} className="flex items-center gap-6 px-3">
              <span className="font-display text-2xl font-bold tracking-widest text-zinc-600">
                {t}
              </span>
              <Zap className="h-4 w-4 text-acid" fill="currentColor" />
            </span>
          ))}
        />
      </section>

      {/* ——— BENTO CATEGORÍAS ——— */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <Reveal className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-volt">
              <Flame className="h-4 w-4" /> Navega
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
              Cuatro mundos, <span className="text-acid">un drop</span>
            </h2>
          </div>
          <Link to="/tienda" className="hidden text-sm font-medium text-zinc-400 transition hover:text-acid sm:block">
            Ver catálogo completo →
          </Link>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((cat, i) => {
            const Icon = CAT_ICONS[cat.id] ?? SquarePen
            const count = products.filter((p) => p.categoria === cat.id).length
            return (
              <Reveal key={cat.id} delay={i * 0.08}>
                <Link
                  to={`/tienda?cat=${cat.id}`}
                  className="group relative block overflow-hidden rounded-2xl ring-1 ring-white/5"
                >
                  <div className="relative aspect-square overflow-hidden sm:aspect-[4/5]">
                    <img
                      src={cat.imagen}
                      alt={cat.nombre}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
                    <div className="absolute inset-x-4 bottom-4">
                      <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur ring-1 ring-white/15">
                        <Icon className="h-3.5 w-3.5 text-acid" />
                        {CATEGORY_LABELS[cat.id]}
                      </span>
                      <h3 className="font-display text-lg font-bold text-white sm:text-2xl">{cat.nombre}</h3>
                      <p className="mt-1 text-xs text-zinc-400 sm:text-sm">{cat.descripcion}</p>
                      <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-acid md:opacity-0 md:transition md:group-hover:opacity-100">
                        Explorar {loading ? '…' : `${count} productos`}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </p>
                    </div>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>
      </section>

      {/* ——— DROPS DESTACADOS ——— */}
      <section className="border-y border-line bg-panel/50 py-20">
        <div className="mx-auto max-w-7xl px-5">
          <Reveal className="mb-10">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-volt">
              <Star className="h-4 w-4" /> Lo más caliente
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
              <ScrambleText text="Drops destacados" />
            </h2>
          </Reveal>

          {loading ? (
            <ProductGridSkeleton count={4} />
          ) : error ? (
            <ProductsError message={error} onRetry={refetch} />
          ) : drops.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line py-20 text-center">
              <p className="font-display text-lg font-semibold text-white">Sin drops por ahora</p>
              <p className="mt-1 text-sm text-zinc-400">Vuelve pronto o explora el catálogo completo.</p>
              <Link
                to="/tienda"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-acid px-5 py-2.5 text-sm font-bold text-ink transition hover:brightness-110"
              >
                Ver tienda <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
              {drops.map((p) => (
                <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
              ))}
            </div>
          )}

          <Reveal className="mt-12 text-center">
            <Link
              to="/tienda"
              className="group inline-flex items-center gap-2 rounded-xl bg-white/5 px-7 py-3.5 font-display text-sm font-bold text-white ring-1 ring-white/15 transition hover:bg-acid hover:text-ink"
            >
              Explorar catálogo completo
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* ——— PROMESA / VALOR ——— */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <div className="flex snap-x gap-3 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible">
          {[
            { icon: Truck, titulo: 'Envío 24–48h', texto: 'Entrega express a todo el país para pedidos antes de las 12pm.' },
            { icon: RotateCcw, titulo: '30 días de cambios', texto: 'Cambio de talla o devolución sin preguntas, sin letras pequeñas.' },
            { icon: ShieldCheck, titulo: 'Pago seguro', texto: 'Tarjeta, Yape, Plin o transferencia — cifrado de punta a punta.' },
          ].map((f, i) => (
            <Reveal key={i} delay={i * 0.1} className="glass min-w-[75%] snap-start rounded-2xl p-5 sm:min-w-0 sm:p-6">
              <f.icon className="h-6 w-6 text-acid" />
              <h3 className="mt-4 font-display text-lg font-bold text-white">{f.titulo}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{f.texto}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Quick view global */}
      <QuickView />
    </div>
  )
}
