import { useState, type KeyboardEvent } from 'react'
import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { CATEGORY_ACCENT, CATEGORY_LABELS, type Category, type Product } from '../types'
import { cn, formatPEN } from '../lib/utils'
import { PRODUCTS } from '../data/catalogData'

export type CategoryFilter = Category | 'todos'

// Solo aparecen categorías con al menos una pieza publicada.
const PILLS: { id: CategoryFilter; label: string }[] = [
  { id: 'todos', label: 'Todo' },
  ...(['zapatillas', 'ropa', 'gadgets', 'accesorios'] as Category[])
    .filter((c) => PRODUCTS.some((p) => p.categoria === c))
    .map((c) => ({ id: c, label: CATEGORY_LABELS[c] })),
]

interface Props {
  query: string
  onQuery: (q: string) => void
  category: CategoryFilter
  onCategory: (c: CategoryFilter) => void
  sugerencias: Product[]
  onSelectSugerencia: (p: Product) => void
}

/** Isla flotante: búsqueda en tiempo real con sugerencias y pestañas con layoutId. */
export function DynamicNavbar({ query, onQuery, category, onCategory, sugerencias, onSelectSugerencia }: Props) {
  const [abierto, setAbierto] = useState(false)
  const [activo, setActivo] = useState(-1)
  const mostrar = abierto && query.trim().length > 0

  const elegir = (p: Product) => {
    onSelectSugerencia(p)
    setAbierto(false)
    setActivo(-1)
  }

  const teclado = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setAbierto(false)
      setActivo(-1)
    } else if (e.key === 'ArrowDown' && sugerencias.length) {
      e.preventDefault()
      setAbierto(true)
      setActivo((i) => (i + 1) % sugerencias.length)
    } else if (e.key === 'ArrowUp' && sugerencias.length) {
      e.preventDefault()
      setActivo((i) => (i <= 0 ? sugerencias.length - 1 : i - 1))
    } else if (e.key === 'Enter' && mostrar && activo >= 0 && sugerencias[activo]) {
      e.preventDefault()
      elegir(sugerencias[activo])
    }
  }

  return (
    <header className="relative z-40 mt-3 px-3 md:fixed md:inset-x-0 md:top-5 md:mt-0">
      <nav
        aria-label="Catálogo"
        className="glass mx-auto flex max-w-7xl flex-col gap-3 rounded-2xl px-4 py-3 md:flex-row md:items-center md:justify-between md:rounded-full md:px-6"
      >
        <span className="font-display text-lg font-extrabold tracking-[0.3em]">DRAXEL</span>

        <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto md:justify-center" role="tablist">
          {PILLS.map((p) => {
            const active = category === p.id
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategory(p.id)}
                className={cn(
                  'relative shrink-0 rounded-full px-4 py-1.5 text-xs font-medium transition',
                  active ? 'text-obsidian' : 'text-white/60 hover:text-white',
                )}
              >
                {active && (
                  <motion.span
                    layoutId="categoryPill"
                    className={cn("absolute inset-0 rounded-full", p.id === 'todos' ? 'bg-white' : CATEGORY_ACCENT[p.id].pill)}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{p.label}</span>
              </button>
            )
          })}
        </div>

        <div className="relative flex min-w-0 items-center gap-2" onBlur={() => setAbierto(false)}>
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 md:w-56">
            <Search className="h-3.5 w-3.5 shrink-0 text-white/40" />
            <input
              type="search"
              role="combobox"
              aria-label="Buscar producto"
              aria-expanded={mostrar}
              aria-controls="sugerencias-busqueda"
              aria-autocomplete="list"
              aria-activedescendant={mostrar && activo >= 0 ? `sugerencia-${activo}` : undefined}
              autoComplete="off"
              value={query}
              onChange={(e) => {
                onQuery(e.target.value)
                setAbierto(true)
                setActivo(-1)
              }}
              onFocus={() => setAbierto(true)}
              onKeyDown={teclado}
              placeholder="Buscar producto"
              className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
            />
          </label>

          {mostrar && (
            <div className="glass absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl p-1.5 shadow-2xl">
              {sugerencias.length === 0 ? (
                <p className="px-3 py-2.5 font-mono text-xs text-white/50">Sin resultados para «{query.trim()}»</p>
              ) : (
                <ul id="sugerencias-busqueda" role="listbox" aria-label="Sugerencias">
                  {sugerencias.map((p, i) => (
                    <li
                      key={p.id}
                      id={`sugerencia-${i}`}
                      role="option"
                      aria-selected={activo === i}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        elegir(p)
                      }}
                      onMouseEnter={() => setActivo(i)}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-xl p-2 transition',
                        activo === i ? 'bg-white/10' : 'hover:bg-white/5',
                      )}
                    >
                      <img src={p.imagen} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-[9px] uppercase tracking-widest text-cyan">
                          {CATEGORY_LABELS[p.categoria]}
                        </span>
                        <span className="block truncate text-sm font-semibold">{p.nombre}</span>
                      </span>
                      <span className="shrink-0 font-mono text-xs text-amber">{formatPEN(p.precio)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </nav>
    </header>
  )
}
