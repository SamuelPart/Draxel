import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { DynamicNavbar, type CategoryFilter } from './components/Navbar'
import { HeroShowcase } from './components/HeroShowcase'
import { ProductCard } from './components/ProductCard'
import { ProductModal } from './components/ProductModal'
import { PRODUCTS, CATEGORY_ORDER } from './data/catalogData'
import { CATEGORY_LABELS, type Product } from './types'

function matches(p: Product, q: string) {
  if (!q) return true
  const s = q.trim().toLowerCase()
  return (
    p.nombre.toLowerCase().includes(s) ||
    p.descripcion.toLowerCase().includes(s) ||
    CATEGORY_LABELS[p.categoria].toLowerCase().includes(s)
  )
}

export default function App() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CategoryFilter>('todos')
  const [openId, setOpenId] = useState<string | null>(null)

  const openProduct = PRODUCTS.find((p) => p.id === openId) ?? null
  const closeModal = useCallback(() => setOpenId(null), [])

  const visible = useMemo(
    () => PRODUCTS.filter((p) => (category === 'todos' || p.categoria === category) && matches(p, query)),
    [category, query],
  )

  const showSections = category === 'todos' && !query.trim()

  return (
    <div className="min-h-dvh">
      <DynamicNavbar query={query} onQuery={setQuery} category={category} onCategory={setCategory} />

      <main>
        {showSections && <HeroShowcase />}

        <section className={showSections ? 'mx-auto max-w-7xl px-4 pb-24 pt-10 md:px-8' : 'mx-auto max-w-7xl px-4 pb-24 pt-32 md:px-8'}>
          {visible.length === 0 ? (
            <p className="py-24 text-center text-sm text-white/50">No encontramos productos con esa búsqueda.</p>
          ) : showSections ? (
            CATEGORY_ORDER.map((cat) => {
              const list = visible.filter((p) => p.categoria === cat)
              if (list.length === 0) return null
              return (
                <div key={cat} className="mb-16">
                  <div className="mb-6 flex items-end justify-between">
                    <h2 className="font-display text-2xl font-extrabold md:text-3xl">{CATEGORY_LABELS[cat]}</h2>
                    <span className="font-mono text-xs text-white/40">{list.length} piezas</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                    {list.map((p) => (
                      <ProductCard key={p.id} product={p} onOpen={(x) => setOpenId(x.id)} />
                    ))}
                  </div>
                </div>
              )
            })
          ) : (
            <>
              <div className="mb-6 flex items-end justify-between">
                <h2 className="font-display text-2xl font-extrabold md:text-3xl">
                  {category === 'todos' ? 'Resultados' : CATEGORY_LABELS[category]}
                </h2>
                <span className="font-mono text-xs text-white/40">{visible.length} piezas</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                {visible.map((p) => (
                  <ProductCard key={p.id} product={p} onOpen={(x) => setOpenId(x.id)} />
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <footer className="border-t border-white/10 px-4 py-10 text-center font-mono text-[11px] text-white/35">
        DRAXEL · Catálogo digital · Precios en soles (PEN)
      </footer>

      <AnimatePresence>
        {openProduct && <ProductModal key={openProduct.id} product={openProduct} onClose={closeModal} />}
      </AnimatePresence>
    </div>
  )
}
