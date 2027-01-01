import { useCallback, useEffect, useMemo, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import { DynamicNavbar, type CategoryFilter } from './components/Navbar'
import { HeroWheel } from './components/HeroWheel'
import { ProductCard } from './components/ProductCard'
import { ProductModal } from './components/ProductModal'
import { Footer } from './components/Footer'
import { WhatsAppFloat } from './components/WhatsAppFloat'
import { FavoritesBar } from './components/FavoritesBar'
import { useFavorites } from './lib/favorites'
import { useRecientes } from './lib/recientes'
import { VistosRecientemente } from './components/VistosRecientemente'
import { PoliticaCambios } from './pages/PoliticaCambios'
import { LibroReclamaciones } from './pages/LibroReclamaciones'
import { SeguimientoReclamo } from './pages/SeguimientoReclamo'
import { AdminReclamos } from './pages/AdminReclamos'
import { FilterBar } from './components/FilterBar'
import { DEFAULT_FILTERS, applyFilters, estaFiltrado, tallasDisponibles, type Filters } from './lib/filters'
import { PRODUCTS, CATEGORY_ORDER } from './data/catalogData'
import { CATEGORY_ACCENT, CATEGORY_LABELS, type Category, type Product } from './types'
import { puntuar } from './lib/search'

const CATEGORY_IDS: Category[] = ['zapatillas', 'ropa', 'gadgets', 'accesorios']

export default function App() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const onHash = () => setHash(window.location.hash)
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const [query, setQuery] = useState('')
  // Categoría por ruta (/zapatillas) o, si no, por hash (#zapatillas).
  const [category, setCategory] = useState<CategoryFilter>(() => {
    const segmento = window.location.pathname.replace(/^\/+|\/+$/g, '')
    return CATEGORY_IDS.find((c) => c === segmento) ?? 'todos'
  })

  // Páginas por categoría con el hash: #zapatillas, #ropa, #gadgets, #accesorios.
  const categoriaDeHash = CATEGORY_IDS.find((c) => `#${c}` === hash)
  useEffect(() => {
    if (categoriaDeHash) setCategory(categoriaDeHash)
  }, [categoriaDeHash])
  useEffect(() => {
    document.title = category === 'todos' ? 'DRAXEL · Catálogo' : `${CATEGORY_LABELS[category]} · DRAXEL`
  }, [category])
  const elegirCategoria = useCallback((c: CategoryFilter) => {
    setCategory(c)
    const url = c === 'todos' ? '/' : `/${c}`
    window.history.replaceState(null, '', url)
  }, [])
  // Ficha por ruta: /producto/<id> abre ese producto al cargar.
  const [openId, setOpenId] = useState<string | null>(() => {
    const m = window.location.pathname.match(/^\/producto\/([^/]+)\/?$/)
    return m && PRODUCTS.some((p) => p.id === m[1]) ? m[1] : null
  })
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const tallas = useMemo(() => tallasDisponibles(PRODUCTS), [])
  const favs = useFavorites()
  const [soloGuardados, setSoloGuardados] = useState(false)
  // Los guardados se muestran en el orden del catálogo; ids obsoletos se ignoran.
  const productosGuardados = useMemo(() => PRODUCTS.filter((p) => favs.set.has(p.id)), [favs.set])
  const soloActivo = soloGuardados && productosGuardados.length > 0

  const recientes = useRecientes()
  const vistos = useMemo(
    () => recientes.ids.map((id) => PRODUCTS.find((p) => p.id === id)).filter((p): p is Product => Boolean(p)),
    [recientes.ids],
  )
  const abrirProducto = useCallback(
    (p: Product) => {
      recientes.registrar(p.id)
      setOpenId(p.id)
      window.history.replaceState(null, '', `/producto/${p.id}`)
    },
    [recientes.registrar],
  )

  const openProduct = PRODUCTS.find((p) => p.id === openId) ?? null
  // Al cerrar, la URL vuelve a la categoría activa.
  const closeModal = useCallback(() => {
    setOpenId(null)
    window.history.replaceState(null, '', category === 'todos' ? '/' : `/${category}`)
  }, [category])

  // Relevancia de la búsqueda (tolera errores de escritura y sinónimos). Vacío = sin búsqueda.
  const relevancia = useMemo(() => puntuar(PRODUCTS, query), [query])
  const sugerencias = useMemo(() => {
    const ids = [...relevancia.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => id)
    return ids.map((id) => PRODUCTS.find((p) => p.id === id)!).filter(Boolean)
  }, [relevancia])

  const visible = useMemo(() => {
    const base = applyFilters(
      PRODUCTS.filter(
        (p) =>
          (category === 'todos' || p.categoria === category) &&
          (!query.trim() || relevancia.has(p.id)) &&
          (!soloActivo || favs.set.has(p.id)),
      ),
      filters,
    )
    // Con búsqueda y orden "Destacados", lo más relevante va primero.
    if (!query.trim() || filters.orden !== 'destacados') return base
    return [...base].sort((a, b) => (relevancia.get(b.id) ?? 0) - (relevancia.get(a.id) ?? 0))
  }, [category, query, filters, soloActivo, favs.set, relevancia])

  // Vista por categorías solo con orden "Destacados" y sin filtros; si no, una sola lista ordenada.
  const showSections =
    category === 'todos' && !query.trim() && !estaFiltrado(filters) && filters.orden === 'destacados' && !soloActivo

  if (hash === '#cambios') return <PoliticaCambios />
  if (hash === '#reclamaciones') return <LibroReclamaciones />
  if (hash === '#seguimiento') return <SeguimientoReclamo />
  if (hash === '#admin') return <AdminReclamos />

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-dvh">
      <DynamicNavbar
        query={query}
        onQuery={setQuery}
        category={category}
        onCategory={elegirCategoria}
        sugerencias={query.trim() ? sugerencias : []}
        onSelectSugerencia={abrirProducto}
      />

      <main>
        {showSections && <HeroWheel onOpen={abrirProducto} />}

        <section className={showSections ? 'mx-auto max-w-7xl px-4 pb-24 pt-4 md:px-8 md:pt-10' : 'mx-auto max-w-7xl px-4 pb-24 pt-6 md:px-8 md:pt-32'}>
          <FilterBar filters={filters} onChange={setFilters} tallas={tallas} count={visible.length} />

          <FavoritesBar
            productos={productosGuardados}
            soloGuardados={soloActivo}
            onSoloGuardados={setSoloGuardados}
            onClear={() => {
              favs.clear()
              setSoloGuardados(false)
            }}
          />

          {visible.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-sm text-white/50">
                {category !== 'todos' && !PRODUCTS.some((p) => p.categoria === category) && !query.trim()
                  ? 'Pronto publicaremos piezas en esta categoría.'
                  : 'No encontramos productos con esos filtros.'}
              </p>
              {(estaFiltrado(filters) || query.trim()) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilters(DEFAULT_FILTERS)
                    setQuery('')
                  }}
                  className="mt-4 font-mono text-xs text-cyan underline-offset-4 hover:underline"
                >
                  Limpiar filtros y búsqueda
                </button>
              )}
            </div>
          ) : showSections ? (
            CATEGORY_ORDER.map((cat) => {
              const list = visible.filter((p) => p.categoria === cat)
              if (list.length === 0) return null
              return (
                <div key={cat} className="mb-16">
                  <div className="mb-6 flex items-end justify-between">
                    <h2 className="flex items-center gap-3 font-display text-2xl font-extrabold md:text-3xl">
                      <span aria-hidden className={`h-7 w-1.5 rounded-full ${CATEGORY_ACCENT[cat].bar}`} />
                      {CATEGORY_LABELS[cat]}
                    </h2>
                    <span className="font-mono text-xs text-white/40">{list.length} piezas</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    <AnimatePresence>
                      {list.map((p) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          onOpen={abrirProducto}
                          guardado={favs.set.has(p.id)}
                          onToggleGuardado={favs.toggle}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              )
            })
          ) : (
            <>
              <div className="mb-6 flex items-end justify-between">
                <h2 className="flex items-center gap-3 font-display text-2xl font-extrabold md:text-3xl">
                  {category !== 'todos' && (
                    <span aria-hidden className={`h-7 w-1.5 rounded-full ${CATEGORY_ACCENT[category].bar}`} />
                  )}
                  {category === 'todos' ? 'Resultados' : CATEGORY_LABELS[category]}
                </h2>
                <span className="font-mono text-xs text-white/40">{visible.length} piezas</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                <AnimatePresence>
                  {visible.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onOpen={abrirProducto}
                      guardado={favs.set.has(p.id)}
                      onToggleGuardado={favs.toggle}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </>
          )}

          <VistosRecientemente
            productos={vistos}
            guardados={favs.set}
            onToggleGuardado={favs.toggle}
            onOpen={abrirProducto}
          />
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />

      <AnimatePresence>
        {openProduct && <ProductModal key={openProduct.id} product={openProduct} onClose={closeModal} onOpenRelated={abrirProducto} />}
      </AnimatePresence>
    </div>
    </MotionConfig>
  )
}
