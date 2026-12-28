import { useEffect, useMemo, useRef, useState } from 'react'
import type { FC } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ChevronRight,
  Check,
  Star,
  Truck,
  RotateCcw,
  ShieldCheck,
  Package,
  ShoppingCart,
  Zap,
  ArrowLeft,
  Heart,
  Box,
  PictureInPicture2,
  X,
} from 'lucide-react'
import { useProducts } from '../hooks/useProducts'
import { CATEGORY_LABELS } from '../types'
import { useCartStore } from '../store/cart'
import { useUIStore } from '../store/ui'
import { useFavoritesStore } from '../store/favorites'
import { ProductCard, formatPrice } from '../components/ProductCard'
import { QuickView } from '../components/QuickView'
import { PageMeta } from '../components/PageMeta'
import { Reveal } from '../components/Reveal'

/** Barra de rating (5 estrellas, llena/partial). */
const RatingStars: FC<{ rating: number; reviews: number }> = ({ rating, reviews }) => (
  <div className="flex items-center gap-2">
    <div className="flex">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`h-3.5 w-3.5 ${i <= Math.round(rating) ? 'fill-accent text-accent' : 'text-line'}`}
        />
      ))}
    </div>
    <span className="text-xs text-stone-500">
      {rating.toFixed(1)} · {reviews} reseñas
    </span>
  </div>
)

export const ProductDetail: FC = () => {
  const { id } = useParams<{ id: string }>()
  const { products, loading, error, refetch } = useProducts()
const product = products.find(p => p.id === id)

  const addItem = useCartStore((s) => s.addItem)
  const openCart = useUIStore((s) => s.openCart)
  const setQuickView = useUIStore((s) => s.setQuickView)
  const toggleFavorite = useFavoritesStore((s) => s.toggle)
  const favIds = useFavoritesStore((s) => s.ids)
  const isFavorite = (pid: string) => favIds.includes(pid)

  const [imgIdx, setImgIdx] = useState(0)
  const [talla, setTalla] = useState<string | null>(null)
  const [variante, setVariante] = useState<string | null>(null)
  const [justAdded, setJustAdded] = useState(false)
  const [showVideoOverlay, setShowVideoOverlay] = useState(false)
  const [currentVideoSrc, setCurrentVideoSrc] = useState<string | null>(null)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const addedTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mobileScrollRef = useRef<HTMLDivElement | null>(null)

  // Al cambiar de producto (p. ej. desde "relacionados"), re-arma el estado local
  useEffect(() => {
    setImgIdx(0)
    setTalla(product?.tallas?.[0] ?? null)
    setVariante(product?.variantes?.[0] ?? null)
    setJustAdded(false)
    setShowVideoOverlay(false)
    setCurrentVideoSrc(null)
    mobileScrollRef.current?.scrollTo({ left: 0 })
    window.scrollTo(0, 0)
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(
    () => () => {
      if (addedTimer.current) clearTimeout(addedTimer.current)
    },
    [],
  )

  const relacionados = useMemo(
    () =>
      product
        ? products.filter((p) => p.categoria === product.categoria && p.id !== product.id).slice(0, 4)
        : [],
    [product, products],
  )

  // ——— Skeleton / error mientras la API responde ———
  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-5 pt-28">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-2xl bg-card ring-1 ring-line" />
          <div className="space-y-4 pt-2">
            <div className="h-4 w-32 animate-pulse rounded bg-card" />
            <div className="h-9 w-2/3 animate-pulse rounded bg-card" />
            <div className="h-4 w-40 animate-pulse rounded bg-card" />
            <div className="h-10 w-36 animate-pulse rounded bg-card" />
            <div className="h-24 w-full animate-pulse rounded bg-card/60" />
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center px-5 pb-24 pt-32 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-card ring-1 ring-line"
        >
          <Zap className="h-7 w-7 text-accent" />
        </motion.div>
        <h1 className="font-display text-3xl font-bold text-ink">No pudimos cargar el producto</h1>
        <p className="mt-2 max-w-md text-sm text-stone-500">{error}</p>
        <button
          type="button"
          onClick={refetch}
          className="mt-8 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
        >
          Reintentar
        </button>
        <Link
          to="/tienda"
          className="mt-4 text-xs text-stone-500 underline underline-offset-4 transition hover:text-ink"
        >
          Volver al catálogo
        </Link>
      </div>
    )
  }

  // ——— id desconocida → estado "no encontrado" ———
  if (!product) {
    return (
      <div className="mx-auto flex max-w-7xl flex-col items-center px-5 pb-24 pt-32 text-center">
        <PageMeta title="Producto no encontrado — DRAXEL" description="Este producto ya no está disponible o el link está roto." path="/producto/no-encontrado" noindex />
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-card ring-1 ring-line"
        >
          <Zap className="h-7 w-7 text-accent" />
        </motion.div>
        <h1 className="font-display text-3xl font-bold text-ink">Producto no encontrado</h1>
        <p className="mt-2 max-w-md text-sm text-stone-500">
          El producto que buscas ya no está disponible o el link está roto. Vuelve a la colección y descubre tu próxima pieza.
        </p>
        <Link
          to="/tienda"
          className="mt-8 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition hover:opacity-90"
        >
          Volver al catálogo
        </Link>
      </div>
    )
  }

  const addToCart = () => {
    addItem({ productId: product.id, talla, variante })
    setJustAdded(true)
    addedTimer.current = setTimeout(() => openCart(), 850)
  }

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.nombre,
    description: product.descripcion,
    image: ['https://draxel-kappa.vercel.app' + product.imagenes[0]],
    offers: {
      '@type': 'Offer',
      price: product.precio,
      priceCurrency: 'PEN',
      availability: product.disponible
        ? product.stock != null && product.stock === 0
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `https://draxel-kappa.vercel.app/producto/${product.id}`,
    },
    aggregateRating:
      product.reviews > 0
        ? { '@type': 'AggregateRating', ratingValue: product.rating, reviewCount: product.reviews }
        : undefined,
  }

  return (
    <div className="mx-auto max-w-7xl px-5 pb-[9.5rem] pt-28 md:pb-24">
      <PageMeta
        title={`${product.nombre} — DRAXEL`}
        description={product.descripcion}
        path={`/producto/${product.id}`}
        image={`https://draxel-kappa.vercel.app${product.imagenes[0]}`}
        jsonLd={productJsonLd}
      />
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-stone-500">
        <Link to="/" className="transition hover:text-ink">Inicio</Link>
        <ChevronRight className="h-3 w-3" />
        <Link to="/tienda" className="transition hover:text-ink">Tienda</Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-accent">{product.nombre}</span>
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* ——— GALERÍA MULTI-ÁNGULO ——— */}
        <div className="relative">
          {/* Overlay de Video en PiP */}
          <AnimatePresence>
            {showVideoOverlay && currentVideoSrc && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 z-50 overflow-hidden rounded-2xl bg-black/90 ring-1 ring-ink/10"
              >
                <video
                  ref={videoRef}
                  src={currentVideoSrc}
                  autoPlay
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                  onEnded={() => setShowVideoOverlay(false)}
                />
                <button
                  onClick={() => setShowVideoOverlay(false)}
                  className="absolute right-4 top-4 rounded-full bg-black/50 p-2 text-white hover:bg-black/70"
                >
                  <X className="h-5 w-5" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Galería de escritorio (inalterada; se oculta solo en móvil) */}
          <div className="hidden lg:block">
          <div className="group relative aspect-square overflow-hidden rounded-2xl bg-card ring-1 ring-line">
            {/* ... resto del contenido ... */}
            <AnimatePresence mode="wait">
              {product.imagenes[imgIdx]?.endsWith('.mp4') ? (
                <motion.div
                  key={imgIdx}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full w-full"
                >
                  <video
                    src={product.imagenes[imgIdx]}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="h-full w-full object-cover"
                  />
                  {/* Botón flotante para ver en grande (PiP) */}
                  <button
                    onClick={() => {
                      setCurrentVideoSrc(product.imagenes[imgIdx])
                      setShowVideoOverlay(true)
                    }}
                    className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/60 px-4 py-2 text-xs font-bold text-white transition hover:bg-black/80"
                  >
                    <PictureInPicture2 className="h-4 w-4" /> Ver video completo
                  </button>
                </motion.div>
              ) : (
                <motion.img
                  key={imgIdx}
                  src={product.imagenes[imgIdx]}
                  alt={`${product.nombre} — ángulo ${imgIdx + 1}`}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              )}
            </AnimatePresence>

            {/* Badges */}
            <div className="absolute left-4 top-4 flex gap-2">
              {product.nuevo && (
                <span className="rounded-full bg-accent px-3 py-1 text-[10px] font-black uppercase tracking-widest text-white">
                  Nuevo
                </span>
              )}
              {!product.disponible && (
                <span className="rounded-full bg-black/70 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-stone-700 ring-1 ring-line">
                  Agotado
                </span>
              )}
            </div>

            {/* Zoom hint */}
            <div className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-700 opacity-0 transition group-hover:opacity-100">
              Hover para zoom
            </div>

            {/* Favorito */}
            <button
              type="button"
              onClick={() => toggleFavorite(product.id)}
              aria-label="Agregar a favoritos"
              className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 ring-1 ring-line transition hover:scale-110 ${
                isFavorite(product.id) ? 'text-accent' : 'text-stone-700'
              }`}
            >
              <Heart className={`h-4.5 w-4.5 ${isFavorite(product.id) ? 'fill-accent' : ''}`} style={{ width: 18, height: 18 }} />
            </button>
          </div>

          {/* Miniaturas de ángulo */}
          {product.imagenes.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.imagenes.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setImgIdx(i)}
                  aria-label={`Ver ángulo ${i + 1}`}
                  className={`relative aspect-square w-20 overflow-hidden rounded-xl ring-1 transition ${
                    i === imgIdx ? 'ring-accent' : 'ring-line opacity-60 hover:opacity-100'
                  }`}
                >
                  {src.endsWith('.mp4') ? (
                    <video src={src} muted playsInline className="h-full w-full object-cover" />
                  ) : (
                    <img src={src} alt="" className="h-full w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          )}
          </div>

          {/* ——— GALERÍA MÓVIL: carrusel swipeable con snap y dots ——— */}
          <div className="lg:hidden">
            <div
              ref={mobileScrollRef}
              onScroll={(e) => {
                const el = e.currentTarget
                setImgIdx(Math.round(el.scrollLeft / el.clientWidth))
              }}
              className="snap-x snap-mandatory overflow-x-auto scroll-smooth"
              style={{ scrollbarWidth: 'none' }}
            >
              <div className="flex">
                {product.imagenes.map((src, i) => (
                  <div
                    key={src}
                    className="relative aspect-square w-full shrink-0 snap-center overflow-hidden rounded-2xl bg-card ring-1 ring-line"
                  >
                    {src.endsWith('.mp4') ? (
                      <div className="relative h-full w-full">
                        <video
                          src={src}
                          autoPlay
                          loop
                          muted
                          playsInline
                          className="h-full w-full object-cover"
                        />
                        <button
                          onClick={() => {
                            setCurrentVideoSrc(src)
                            setShowVideoOverlay(true)
                          }}
                          className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-[10px] font-bold text-white transition hover:bg-black/80"
                        >
                          <PictureInPicture2 className="h-3.5 w-3.5" /> Ampliar video
                        </button>
                      </div>
                    ) : (
                      <img
                        src={src}
                        alt={`${product.nombre} — ángulo ${i + 1}`}
                        className="h-full w-full object-cover"
                      />
                    )}
                    {i === 0 && product.nuevo && (
                      <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-white">
                        Nuevo
                      </span>
                    )}
                    {i === 0 && !product.disponible && (
                      <span className="absolute left-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-stone-700 ring-1 ring-line">
                        Agotado
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFavorite(product.id)}
                      aria-label="Agregar a favoritos"
                      className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 ring-1 ring-line active:scale-95 ${
                        isFavorite(product.id) ? 'text-accent' : 'text-stone-700'
                      }`}
                    >
                      <Heart
                        className={isFavorite(product.id) ? 'fill-accent' : ''}
                        style={{ width: 18, height: 18 }}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Dots indicadores */}
            {product.imagenes.length > 1 && (
              <div className="mt-3 flex items-center justify-center gap-1.5">
                {product.imagenes.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    aria-label={`Ver ángulo ${i + 1}`}
                    onClick={() => {
                      setImgIdx(i)
                      const el = mobileScrollRef.current
                      if (el) el.scrollTo({ left: el.clientWidth * i, behavior: 'smooth' })
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === imgIdx
                        ? 'w-5 bg-accent shadow-md'
                        : 'w-1.5 bg-line'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-accent">
            {CATEGORY_LABELS[product.categoria] ?? product.categoria}
            {product.nuevo && <span className="text-accent">· Nuevo ingreso</span>}
          </div>
          <h1 className="mt-3 font-display text-4xl font-bold leading-tight text-ink">
            {product.nombre}
          </h1>
          <div className="mt-3">
            <RatingStars rating={product.rating} reviews={product.reviews} />
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold text-accent">
              {formatPrice(product.precio)}
            </span>
            {product.precio >= 150 && (
              <span className="text-xs text-stone-500">o 3 cuotas de {formatPrice(product.precio / 3)}</span>
            )}
          </div>

          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-stone-600">{product.descripcion}</p>

          {/* Talla */}
          {product.tallas && (
            <fieldset className="mt-7">
              <legend className="mb-3 flex w-full items-center justify-between text-xs font-bold uppercase tracking-widest text-stone-500">
                <span>Talla</span>
                <span className="normal-case tracking-normal text-accent">{talla}</span>
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.tallas.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTalla(t)}
                    aria-pressed={talla === t}
                    className={`min-w-11 rounded-lg px-3.5 py-2.5 text-sm font-bold transition ${
                      talla === t
                        ? 'bg-accent text-white shadow-md'
                        : 'bg-card text-stone-600 ring-1 ring-line hover:text-ink'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {/* Variante (color / capacidad) */}
          {product.variantes && (
            <fieldset className="mt-7">
              <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">
                {product.categoria === 'gadgets' ? 'Capacidad' : 'Color'}
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.variantes.map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVariante(v)}
                    aria-pressed={variante === v}
                    className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                      variante === v
                        ? 'bg-accent text-white shadow-md'
                        : 'bg-card text-stone-600 ring-1 ring-line hover:text-ink'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {/* CTA */}
          <div className="mt-8 flex gap-3">
            <button
              type="button"
              onClick={addToCart}
              disabled={!product.disponible}
              className={`relative flex-1 overflow-hidden rounded-xl px-6 py-4 text-sm font-black uppercase tracking-widest transition disabled:cursor-not-allowed disabled:opacity-40 ${
                justAdded ? 'bg-accent text-white' : 'bg-accent text-white hover:opacity-90 active:scale-[0.98]'
              }`}
            >
              <AnimatePresence mode="wait">
                {justAdded ? (
                  <motion.span
                    key="ok"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0, scale: [1, 1.06, 1] }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center justify-center gap-2"
                  >
                    <Check className="h-4 w-4" /> Añadido al carrito
                  </motion.span>
                ) : (
                  <motion.span
                    key="add"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="h-4 w-4" /> Agregar al carrito
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
          {!product.disponible && (
            <p className="mt-3 text-xs text-stone-500">
              Esta pieza está agotada por ahora. Vuelve pronto o mira los relacionados.
            </p>
          )}
          {product.disponible && product.stock !== undefined && (
            <div className="mt-3 flex flex-col gap-2">
              <p className={`flex items-center gap-1.5 text-xs font-bold ${
                product.stock <= 5 ? 'text-red-500' : 'text-accent'
              }`}>
                {product.stock <= 5 ? (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                  </span>
                ) : (
                  <Box className="h-3.5 w-3.5" />
                )}
                {product.stock <= 5 ? `¡Casi agotado! Solo ${product.stock} disponibles` : `${product.stock} unidades disponibles`}
              </p>

              {product.stock <= 5 && (
                <div className="w-full bg-card h-1 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(product.stock / 25) * 100}%` }}
                    className="h-full bg-red-500"
                  />
                </div>
              )}
            </div>
          )}

          {/* Trust */}
          <div className="mt-8 grid grid-cols-3 gap-3 text-center">
            {[
              { icon: Truck, label: 'Envío 24–48h' },
              { icon: RotateCcw, label: 'Devolución 30 días' },
              { icon: ShieldCheck, label: 'Pago seguro' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col items-center gap-2 rounded-xl bg-card p-3.5 ring-1 ring-line"
              >
                <Icon className="h-4 w-4 text-accent" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-600">{label}</span>
              </div>
            ))}
          </div>

          {/* Ficha técnica */}
          <Reveal className="mt-8">
            <div className="rounded-xl bg-card p-5 ring-1 ring-line">
              <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-500">
                <Package className="h-3.5 w-3.5" /> En la caja
              </h3>
              <ul className="mt-3 space-y-1.5 text-sm text-stone-600">
                <li>· {product.nombre} — listo para ti</li>
                <li>· Tarjeta de garantía Draxel (12 meses)</li>
                <li>· Guía de cuidado / setup impreso en foil accent</li>
              </ul>
            </div>
          </Reveal>
        </div>
      </div>

      {/* ——— RELACIONADOS ——— */}
      {relacionados.length > 0 && (
        <section className="mt-20">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">Sigue la colección</p>
              <h2 className="mt-1 font-display text-3xl font-bold text-ink">
                Relacionados en {(CATEGORY_LABELS[product.categoria] ?? product.categoria).toLowerCase()}
              </h2>
            </div>
            <Link
              to="/tienda"
              className="flex items-center gap-1 text-xs font-bold text-stone-600 transition hover:text-accent"
            >
              Ver todo <ArrowLeft className="h-3.5 w-3.5 rotate-180" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {relacionados.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
            ))}
          </div>
        </section>
      )}

      {/* ——— CTA STICKY INFERIOR (solo móvil; queda pegado sobre la barra inferior) ——— */}
      <div
        className="pointer-events-none fixed inset-x-0 z-40 md:hidden"
        style={{ bottom: 'calc(4.25rem + max(env(safe-area-inset-bottom), 0px))' }}
      >
        <div className="pointer-events-auto glass rounded-t-2xl border-t border-line px-4 py-3">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-lg font-bold leading-tight text-accent">
                {formatPrice(product.precio)}
              </p>
              <p className="truncate text-[10px] text-stone-500">
                {product.disponible
                  ? product.precio >= 150
                    ? `o 3 cuotas de ${formatPrice(product.precio / 3)}`
                    : 'Envío gratis desde S/ 200'
                  : 'Agotado por ahora'}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavorite(product.id)}
                aria-label={isFavorite(product.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'}
                className={`flex h-11 w-11 items-center justify-center rounded-xl bg-card ring-1 ring-line active:scale-95 ${
                  isFavorite(product.id) ? 'text-accent' : 'text-stone-700'
                }`}
              >
                <Heart className={isFavorite(product.id) ? 'fill-accent' : ''} style={{ width: 18, height: 18 }} />
              </button>
              <button
                type="button"
                onClick={addToCart}
                disabled={!product.disponible}
                className={`flex h-11 items-center gap-2 rounded-xl px-4 text-xs font-black uppercase tracking-wider transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 ${
                  justAdded ? 'bg-accent text-white' : 'bg-accent text-white'
                }`}
              >
                {justAdded ? <Check style={{ width: 16, height: 16 }} /> : <ShoppingCart style={{ width: 16, height: 16 }} />}
                {justAdded ? 'Listo' : 'Agregar'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <QuickView />
    </div>
  )
}
