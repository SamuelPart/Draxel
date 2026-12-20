import { useEffect } from 'react'
import type { FC } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useFiltersStore } from '../../store/filters'

/** Tallas posibles en todo el catálogo (copias del panel móvil; la lista vive en Catalog). */
const ALL_TALLAS = ['S', 'M', 'L', 'XL', 'US 7', 'US 8', 'US 9', 'US 10', 'US 12']

interface FilterSheetProps {
  open: boolean
  onClose: () => void
  minText: string
  maxText: string
  onMinText: (v: string) => void
  onMaxText: (v: string) => void
  onApplyPrecio: () => void
  anyFilter: boolean
  onClear: () => void
  resultCount: number
}

/**
 * Bottom sheet de filtros (estilo app nativa) para la vista móvil.
 * Se arrastra hacia abajo para cerrarla (drag="y"); el escritorio no la ve
 * porque su disparador solo existe en la barra móvil de Catalog.
 */
export const FilterSheet: FC<FilterSheetProps> = ({
  open,
  onClose,
  minText,
  maxText,
  onMinText,
  onMaxText,
  onApplyPrecio,
  anyFilter,
  onClear,
  resultCount,
}) => {
  const { filters, toggleTalla, setPrecio, setSoloDisponibles, setBusqueda } = useFiltersStore()

  // Bloquear el scroll del body y cerrar con Escape mientras esté abierta
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const clearPrecio = () => {
    setPrecio(null, null)
    onMinText('')
    onMaxText('')
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
          {/* Fondo */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-ink/70 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Hoja: arrastrable hacia abajo */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.55 }}
            dragSnapToOrigin
            onDragEnd={(_e, info) => {
              if (info.offset.y > 140 || info.velocity.y > 500) onClose()
            }}
            className="absolute inset-x-0 bottom-0 mx-auto flex max-h-[85vh] flex-col rounded-t-3xl bg-panel shadow-[0_-20px_60px_rgba(0,0,0,0.6)] ring-1 ring-line"
            role="dialog"
            aria-modal="true"
            aria-label="Filtros del catálogo"
          >
            {/* Asa de arrastre */}
            <div className="flex shrink-0 cursor-grab touch-none justify-center pt-3 active:cursor-grabbing">
              <div className="h-1.5 w-12 rounded-full bg-line" aria-hidden="true" />
            </div>

            {/* Encabezado */}
            <div className="flex shrink-0 items-center justify-between px-5 pb-3 pt-2">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-acid" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">Filtros</h2>
                {anyFilter && <span className="h-2 w-2 rounded-full bg-acid" aria-hidden="true" />}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar filtros"
                className="grid h-9 w-9 place-items-center rounded-full bg-card text-zinc-400 ring-1 ring-line transition hover:text-white active:scale-95"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            {/* Cuerpo scrollable */}
            <div className="-mx-5 min-h-0 flex-1 space-y-5 overflow-y-auto px-5 pb-4">
              {/* Búsqueda */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="search"
                  inputMode="search"
                  value={filters.busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  placeholder="Buscar en el catálogo…"
                  className="w-full rounded-xl bg-card py-3 pl-10 pr-3.5 text-sm text-white ring-1 ring-line outline-none transition placeholder:text-zinc-600 focus:ring-volt"
                  onPointerDown={(e) => e.stopPropagation()}
                />
              </div>

              {/* Precio */}
              <fieldset>
                <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-zinc-500">
                  Precio (US$)
                </legend>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={minText}
                    onChange={(e) => onMinText(e.target.value)}
                    onBlur={onApplyPrecio}
                    onKeyDown={(e) => e.key === 'Enter' && onApplyPrecio()}
                    placeholder="Mín"
                    className="w-full rounded-lg bg-card px-3 py-3 text-sm text-white ring-1 ring-line outline-none focus:ring-volt"
                  />
                  <span className="text-zinc-600">–</span>
                  <input
                    type="number"
                    min={0}
                    inputMode="numeric"
                    value={maxText}
                    onChange={(e) => onMaxText(e.target.value)}
                    onBlur={onApplyPrecio}
                    onKeyDown={(e) => e.key === 'Enter' && onApplyPrecio()}
                    placeholder="Máx"
                    className="w-full rounded-lg bg-card px-3 py-3 text-sm text-white ring-1 ring-line outline-none focus:ring-volt"
                  />
                </div>
                {(filters.precioMin != null || filters.precioMax != null) && (
                  <button
                    type="button"
                    onClick={clearPrecio}
                    className="mt-2 text-xs font-medium text-volt"
                  >
                    Quitar rango
                  </button>
                )}
              </fieldset>

              {/* Tallas */}
              <fieldset>
                <legend className="mb-3 text-xs font-bold uppercase tracking-widest text-zinc-500">
                  Talla
                </legend>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_TALLAS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTalla(t)}
                      aria-pressed={filters.tallas.includes(t)}
                      className={`rounded-lg px-3.5 py-2.5 text-xs font-bold transition active:scale-95 ${
                        filters.tallas.includes(t)
                          ? 'bg-acid text-ink'
                          : 'text-zinc-400 ring-1 ring-line active:bg-white/5'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </fieldset>

              {/* Disponibilidad */}
              <label className="flex cursor-pointer items-center justify-between rounded-xl bg-card p-4 ring-1 ring-line">
                <span className="text-sm font-medium text-zinc-300">Solo disponibles</span>
                <input
                  type="checkbox"
                  checked={filters.soloDisponibles}
                  onChange={(e) => setSoloDisponibles(e.target.checked)}
                  className="peer sr-only"
                />
                <span
                  className="relative shrink-0 rounded-full bg-line transition peer-checked:bg-acid"
                  style={{ height: 22, width: 40 }}
                >
                  <span
                    className={`absolute top-0.5 rounded-full bg-white transition-all ${
                      filters.soloDisponibles ? 'left-5' : 'left-0.5'
                    }`}
                    style={{ width: 18, height: 18, left: filters.soloDisponibles ? 18 : 2, top: 2 }}
                  />
                </span>
              </label>

              {anyFilter && (
                <button
                  type="button"
                  onClick={() => {
                    onClear()
                    onClose()
                  }}
                  className="flex items-center gap-1.5 text-xs font-bold text-zinc-400 transition hover:text-acid"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" /> Limpiar filtros
                </button>
              )}
            </div>

            {/* Pie fijo: aplicar y cerrar */}
            <div className="shrink-0 border-t border-line bg-panel/90 px-5 pb-[max(env(safe-area-inset-bottom),1rem)] pt-3">
              <button
                type="button"
                onClick={onClose}
                className="flex h-12 w-full items-center justify-center rounded-xl bg-acid font-display text-sm font-bold text-ink shadow-[0_0_24px_rgba(204,255,0,0.35)] transition active:scale-[0.98]"
              >
                Ver {resultCount} producto{resultCount === 1 ? '' : 's'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
