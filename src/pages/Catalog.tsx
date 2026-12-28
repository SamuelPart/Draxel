import { useEffect, useMemo, useRef, useState } from 'react'
import type { FC } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, SlidersHorizontal, X, Check, ChevronDown } from 'lucide-react'
import { useProducts, ProductGridSkeleton, ProductsError } from '../hooks/useProducts'
import type { Category, Filters, Product, SortOrder } from '../types'
import { CATEGORY_LABELS } from '../types'
import { useFiltersStore } from '../store/filters'
import { ProductCard } from '../components/ProductCard'
import { QuickView } from '../components/QuickView'
import { PageMeta } from '../components/PageMeta'
import { FilterSheet } from '../components/mobile/FilterSheet'
import { useUIStore } from '../store/ui'

const ALL_TALLAS = ['S', 'M', 'L', 'XL', 'US 7', 'US 8', 'US 9', 'US 10', 'US 12']

const ORDER_LABELS: Record<SortOrder, string> = {
  nuevos: 'Nuevos',
  'precio-asc': 'Precio: menor a mayor',
  'precio-desc': 'Precio: mayor a menor',
  rating: 'Mejor valorados',
}

/** Aplica la línea de filtros sobre la lista completa. */
const applyFilters = (f: Filters, products: Product[]): Product[] => {
  let list = products
  if (f.categoria !== 'todas') list = list.filter((p) => p.categoria === f.categoria)
  if (f.soloDisponibles) list = list.filter((p) => p.disponible)
  if (f.tallas.length > 0)
    list = list.filter((p) => (p.tallas ?? []).some((t) => f.tallas.includes(t)))
  if (f.precioMin != null) list = list.filter((p) => p.precio >= (f.precioMin as number))
  if (f.precioMax != null) list = list.filter((p) => p.precio <= (f.precioMax as number))
  const q = f.busqueda.trim().toLowerCase()
  if (q)
    list = list.filter(
      (p) =>
        p.nombre.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q) ||
        (CATEGORY_LABELS[p.categoria] ?? p.categoria).toLowerCase().includes(q),
    )
  const sorted = [...list]
  switch (f.orden) {
    case 'precio-asc':
      sorted.sort((a, b) => a.precio - b.precio)
      break
    case 'precio-desc':
      sorted.sort((a, b) => b.precio - a.precio)
      break
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating)
      break
    case 'nuevos':
      sorted.sort((a, b) => Number(b.nuevo) - Number(a.nuevo) || b.rating - a.rating)
      break
  }
  return sorted
}

/** Controles de filtros compartidos entre el sidebar de escritorio y el panel móvil. */
const FilterControls: FC<{
  minText: string
  maxText: string
  onMinText: (v: string) => void
  onMaxText: (v: string) => void
  onApplyPrecio: () => void
  onCatChange: (c: Category | 'todas') => void
  anyFilter: boolean
  onClear: () => void
  showCategorias?: boolean
  categories: { id: Category | 'todas'; nombre: string }[]
  products: Product[]
}> = ({
  minText,
  maxText,
  onMinText,
  onMaxText,
  onApplyPrecio,
  onCatChange,
  anyFilter,
  onClear,
  showCategorias = true,
  categories,
  products,
}) => {
  const { filters, toggleTalla, setPrecio, setSoloDisponibles, setBusqueda } = useFiltersStore()

  return (
    <>
      {/* Búsqueda instantánea */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
        <input
          type="search"
          value={filters.busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar en el catálogo…"
          className="w-full rounded-xl bg-card py-3 pl-10 pr-3.5 text-sm text-ink ring-1 ring-line outline-none transition placeholder:text-stone-400 focus:ring-accent"
        />
      </div>

      {showCategorias && (
        /* Categorías */
        <fieldset>
          <legend className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-500">
            <SlidersHorizontal className="h-3.5 w-3.5" /> Categoría
          </legend>
          <div className="space-y-1.5">
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onCatChange(c.id)}
                className={`flex w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm transition ${
                  filters.categoria === c.id
                    ? 'bg-accent font-bold text-white'
                    : 'text-stone-600 ring-1 ring-line hover:bg-ink/5 hover:text-ink'
                }`}
              >
                {c.nombre}
                <span className="text-[11px] opacity-60">
                  {c.id === 'todas'
                    ? products.length
                    : products.filter((p) => p.categoria === c.id).length}
                </span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {/* Precio */}
      <fieldset>
        <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">
          Precio (S/)
        </legend>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            value={minText}
            onChange={(e) => onMinText(e.target.value)}
            onBlur={onApplyPrecio}
            onKeyDown={(e) => e.key === 'Enter' && onApplyPrecio()}
            placeholder="Mín"
            className="w-full rounded-lg bg-card px-3 py-2.5 text-sm text-ink ring-1 ring-line outline-none focus:ring-accent"
          />
          <span className="text-stone-400">–</span>
          <input
            type="number"
            min={0}
            value={maxText}
            onChange={(e) => onMaxText(e.target.value)}
            onBlur={onApplyPrecio}
            onKeyDown={(e) => e.key === 'Enter' && onApplyPrecio()}
            placeholder="Máx"
            className="w-full rounded-lg bg-card px-3 py-2.5 text-sm text-ink ring-1 ring-line outline-none focus:ring-accent"
          />
        </div>
        {(filters.precioMin != null || filters.precioMax != null) && (
          <button
            type="button"
            onClick={() => {
              setPrecio(null, null)
              onMinText('')
              onMaxText('')
            }}
            className="mt-2 text-xs font-medium text-accent hover:underline"
          >
            Quitar rango
          </button>
        )}
      </fieldset>

      {/* Tallas */}
      <fieldset>
        <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">Talla</legend>
        <div className="flex flex-wrap gap-1.5">
          {ALL_TALLAS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => toggleTalla(t)}
              aria-pressed={filters.tallas.includes(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                filters.tallas.includes(t)
                  ? 'bg-accent text-white'
                  : 'text-stone-600 ring-1 ring-line hover:bg-ink/5 hover:text-ink'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>

      {/* Disponibilidad */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl bg-card p-3.5 ring-1 ring-line">
        <span className="text-sm font-medium text-stone-700">Solo disponibles</span>
        <input
          type="checkbox"
          checked={filters.soloDisponibles}
          onChange={(e) => setSoloDisponibles(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className="relative h-5.5 w-10 shrink-0 rounded-full bg-line transition peer-checked:bg-accent"
          style={{ height: 22, width: 40 }}
        >
          <span
            className={`absolute top-0.5 h-4.5 w-4.5 rounded-full bg-white transition-all ${
              filters.soloDisponibles ? 'left-5' : 'left-0.5'
            }`}
            style={{ width: 18, height: 18, left: filters.soloDisponibles ? 18 : 2, top: 2 }}
          />
        </span>
      </label>

      {anyFilter && (
        <button
          type="button"
          onClick={onClear}
          className="flex items-center gap-1.5 text-xs font-bold text-stone-600 transition hover:text-accent"
        >
          <X className="h-3.5 w-3.5" /> Limpiar filtros
        </button>
      )}
    </>
  )
}

export const Catalog: FC = () => {
  const [params, setParams] = useSearchParams()
  const {
    filters,
    setCategoria,
    setPrecio,
    setOrden,
    setBusqueda,
    reset,
  } = useFiltersStore()
  const setQuickView = useUIStore((s) => s.setQuickView)
  const { products, loading, error, refetch } = useProducts()

  const searchQuery = (params.get('q') ?? '').trim()

  // Sincroniza ?q= del URL (búsqueda del navbar) con el store de filtros.
  // Solo actúa cuando `q` cambia (p. ej. al entrar con ?q= o al quitarlo):
  // así no borra la búsqueda instantánea del sidebar al cambiar ?cat=.
  const prevUrlQ = useRef('')
  useEffect(() => {
    const q = (params.get('q') ?? '').trim()
    if (q !== prevUrlQ.current) {
      prevUrlQ.current = q
      setBusqueda(q)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params])

  const categories: { id: Category | 'todas'; nombre: string }[] = useMemo(() => {
    const found = new Map<Category, string>()
    products.forEach((p) => {
      if (!found.has(p.categoria)) found.set(p.categoria, CATEGORY_LABELS[p.categoria] ?? p.categoria)
    })
    return [
      { id: 'todas' as const, nombre: 'Todo' },
      ...[...found.entries()].map(([id, nombre]) => ({ id: id as Category | 'todas', nombre })),
    ]
  }, [products])

  const [minText, setMinText] = useState(filters.precioMin?.toString() ?? '')
  const [maxText, setMaxText] = useState(filters.precioMax?.toString() ?? '')
  const [ordenOpen, setOrdenOpen] = useState(false)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  // Sincroniza ?cat= del URL con el store (bento de Home y footer)
  useEffect(() => {
    const cat = (params.get('cat') as Category | null) ?? 'todas'
    if (cat !== filters.categoria)
      setCategoria(cat === 'todas' || products.some((p) => p.categoria === cat) ? cat : 'todas')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, products])

  const onCatChange = (c: Category | 'todas') => {
    setCategoria(c)
    if (c === 'todas') params.delete('cat')
    else params.set('cat', c)
    setParams(params, { replace: true })
  }

  const onApplyPrecio = () => {
    const min = minText === '' ? null : Math.max(0, Number(minText))
    const max = maxText === '' ? null : Math.max(0, Number(maxText))
    setPrecio(Number.isNaN(min) ? null : min, Number.isNaN(max) ? null : max)
  }

  const results = useMemo(() => applyFilters(filters, products), [filters, products])
  const activeTallaFilter = filters.tallas.length > 0
  const anyFilter =
    filters.categoria !== 'todas' || activeTallaFilter ||
    filters.precioMin != null || filters.precioMax != null ||
    filters.soloDisponibles || filters.busqueda !== ''

  const catalogTitle = searchQuery
    ? `Resultados para «${searchQuery}» — DRAXEL`
    : filters.categoria === 'todas'
      ? 'Catálogo — DRAXEL'
      : `${CATEGORY_LABELS[filters.categoria]} — Catálogo DRAXEL`
  const catalogDesc = searchQuery
    ? `${results.length} producto${results.length === 1 ? '' : 's'} para «${searchQuery}» en DRAXEL.`
    : `Explora la colección de DRAXEL: tecnología, moda, calzado y accesorios. ${products.length} piezas disponibles.`

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28">
      <PageMeta title={catalogTitle} description={catalogDesc} path={`/tienda${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`} />
      <AnimatePresence mode="wait">
        <motion.div
          key={filters.categoria}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-accent">Colección</p>
          <h1 className="mt-3 font-display text-5xl font-light leading-none text-ink md:text-6xl">
            {filters.categoria === 'todas' ? 'Todas las piezas' : CATEGORY_LABELS[filters.categoria]}
          </h1>
          <div className="hairline mt-8" aria-hidden="true" />
          {searchQuery && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <p className="text-sm text-stone-600">
                Resultados para <span className="font-bold text-ink">«{searchQuery}»</span>{' '}
                <span className="font-bold text-accent">({results.length})</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  const next = new URLSearchParams(params)
                  next.delete('q')
                  setParams(next, { replace: true })
                  setBusqueda('')
                }}
                className="flex items-center gap-1.5 text-xs font-bold text-stone-600 transition hover:text-accent"
              >
                <X className="h-3.5 w-3.5" /> Limpiar búsqueda
              </button>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* ——— BARRA MÓVIL: chips de categoría + botón de filtros ——— */}
      <div className="mb-6 flex flex-col gap-3 lg:hidden">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onCatChange(c.id)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${
                filters.categoria === c.id
                  ? 'bg-accent text-white'
                  : 'bg-card text-stone-700 ring-1 ring-line'
              }`}
            >
              {c.nombre}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            aria-expanded={mobileFiltersOpen}
            className="flex items-center gap-2 rounded-lg bg-card px-3.5 py-2.5 text-xs font-bold text-stone-700 ring-1 ring-line transition hover:text-ink"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filtros
            {anyFilter && <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />}
          </button>
          {anyFilter && (
            <button
              type="button"
              onClick={() => {
                reset()
                setMinText('')
                setMaxText('')
                setParams({}, { replace: true })
              }}
              className="flex items-center gap-1.5 text-xs font-bold text-stone-600 transition hover:text-accent"
            >
              <X className="h-3.5 w-3.5" /> Limpiar
            </button>
          )}
        </div>
      </div>

      {/* Bottom sheet de filtros (móvil): se abre desde el botón "Filtros" de arriba */}
      <FilterSheet
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        minText={minText}
        maxText={maxText}
        onMinText={setMinText}
        onMaxText={setMaxText}
        onApplyPrecio={onApplyPrecio}
        anyFilter={anyFilter}
        resultCount={results.length}
        onClear={() => {
          reset()
          setMinText('')
          setMaxText('')
          setParams({}, { replace: true })
        }}
      />

      <div className="mt-6 grid gap-8 lg:mt-0 lg:grid-cols-[260px_1fr]">
        {/* ——— SIDEBAR DE FILTROS (escritorio) ——— */}
        <aside className="hidden space-y-6 lg:sticky lg:top-24 lg:block lg:self-start">
          <FilterControls
            minText={minText}
            maxText={maxText}
            onMinText={setMinText}
            onMaxText={setMaxText}
            onApplyPrecio={onApplyPrecio}
            onCatChange={onCatChange}
            anyFilter={anyFilter}
            onClear={() => {
              reset()
              setMinText('')
              setMaxText('')
              setParams({}, { replace: true })
            }}
            categories={categories}
            products={products}
          />
        </aside>

        {/* ——— GRID DE PRODUCTOS ——— */}
        <section>
          {/* Barra de orden */}
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-stone-500">
              <span className="font-display text-base font-bold text-ink">{results.length}</span> productos
            </p>
            <div className="relative">
              <button
                type="button"
                onClick={() => setOrdenOpen((o) => !o)}
                aria-expanded={ordenOpen}
                className="flex items-center gap-2 rounded-lg bg-card px-3.5 py-2.5 text-xs font-bold text-stone-700 ring-1 ring-line transition hover:text-ink"
              >
                {ORDER_LABELS[filters.orden]}
                <ChevronDown className={`h-3.5 w-3.5 transition ${ordenOpen ? 'rotate-180' : ''}`} />
              </button>
              <AnimatePresence>
                {ordenOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: -8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 top-full z-20 mt-1.5 w-56 overflow-hidden rounded-xl bg-panel ring-1 ring-line shadow-2xl"
                  >
                    {(Object.keys(ORDER_LABELS) as SortOrder[]).map((o) => (
                      <li key={o}>
                        <button
                          type="button"
                          onClick={() => {
                            setOrden(o)
                            setOrdenOpen(false)
                          }}
                          className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium transition hover:bg-ink/5 ${
                            filters.orden === o ? 'text-accent' : 'text-stone-600'
                          }`}
                        >
                          {ORDER_LABELS[o]}
                          {filters.orden === o && <Check className="h-3.5 w-3.5" />}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* AnimatePresence por resultado, reordenación layout */}
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : error ? (
            <ProductsError message={error} onRetry={refetch} />
          ) : results.length === 0 ? (
            <motion.div
              key="vacio"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line py-24 text-center"
            >
              <p className="font-display text-lg font-bold text-ink">Sin resultados</p>
              <p className="mt-1 text-sm text-stone-500">Prueba con otros filtros o limpia la búsqueda.</p>
            </motion.div>
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 xl:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {results.map((p) => (
                  <motion.div
                    key={p.id}
                    layout
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <ProductCard product={p} onQuickView={setQuickView} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </section>
      </div>

      <QuickView />
    </div>
  )
}
