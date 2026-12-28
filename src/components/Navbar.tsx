import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { CATEGORY_LABELS, type Category } from '../types'
import { cn } from '../lib/utils'

export type CategoryFilter = Category | 'todos'

const PILLS: { id: CategoryFilter; label: string }[] = [
  { id: 'todos', label: 'Todo' },
  { id: 'zapatillas', label: CATEGORY_LABELS.zapatillas },
  { id: 'ropa', label: CATEGORY_LABELS.ropa },
  { id: 'gadgets', label: CATEGORY_LABELS.gadgets },
  { id: 'accesorios', label: CATEGORY_LABELS.accesorios },
]

interface Props {
  query: string
  onQuery: (q: string) => void
  category: CategoryFilter
  onCategory: (c: CategoryFilter) => void
}

/** Isla flotante: búsqueda en tiempo real y pestañas con layoutId. */
export function DynamicNavbar({ query, onQuery, category, onCategory }: Props) {
  return (
    <header className="fixed inset-x-0 top-3 z-40 px-3 md:top-5">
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
                    className="absolute inset-0 rounded-full bg-white"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative z-10">{p.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <label className="flex flex-1 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 md:w-56">
            <Search className="h-3.5 w-3.5 shrink-0 text-white/40" />
            <input
              type="search"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
              placeholder="Buscar producto"
              className="w-full bg-transparent text-sm outline-none placeholder:text-white/30"
            />
          </label>
        </div>
      </nav>
    </header>
  )
}
