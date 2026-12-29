import { cn } from '../lib/utils'
import { DEFAULT_FILTERS, ORDEN_OPTIONS, RANGOS, estaFiltrado, type Filters } from '../lib/filters'

interface Props {
  filters: Filters
  onChange: (next: Filters) => void
  tallas: string[]
  count: number
}

const chip = (active: boolean) =>
  cn(
    'shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-xs transition',
    active ? 'border-white bg-white text-obsidian' : 'border-white/15 text-white/70 hover:border-white/40',
  )

/** Barra de filtros: talla, precio y orden. En móvil se desplaza en horizontal. */
export function FilterBar({ filters, onChange, tallas, count }: Props) {
  const activo = estaFiltrado(filters) || filters.orden !== 'destacados'

  return (
    <div className="mb-8 space-y-4 rounded-2xl border border-white/10 p-4 md:p-5">
      <div role="group" aria-label="Filtrar por talla" className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 pr-1 font-mono text-[11px] uppercase tracking-widest text-white/40">Talla</span>
        {tallas.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={filters.talla === t}
            onClick={() => onChange({ ...filters, talla: filters.talla === t ? null : t })}
            className={chip(filters.talla === t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div role="group" aria-label="Filtrar por precio" className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        <span className="shrink-0 pr-1 font-mono text-[11px] uppercase tracking-widest text-white/40">Precio</span>
        {RANGOS.map((r) => (
          <button
            key={r.id}
            type="button"
            aria-pressed={filters.rango === r.id}
            onClick={() => onChange({ ...filters, rango: r.id })}
            className={chip(filters.rango === r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <p className="font-mono text-xs text-white/50">{count} piezas</p>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <button
            type="button"
            aria-pressed={filters.soloDisponibles}
            onClick={() => onChange({ ...filters, soloDisponibles: !filters.soloDisponibles })}
            className={chip(filters.soloDisponibles)}
          >
            Solo disponibles
          </button>
          {activo && (
            <button
              type="button"
              onClick={() => onChange(DEFAULT_FILTERS)}
              className="font-mono text-xs text-cyan underline-offset-4 hover:underline"
            >
              Limpiar
            </button>
          )}
          <label className="flex items-center gap-2 font-mono text-xs text-white/50">
            Ordenar
            <select
              value={filters.orden}
              onChange={(e) => onChange({ ...filters, orden: e.target.value as Filters['orden'] })}
              className="rounded-lg border border-white/15 bg-obsidian px-3 py-1.5 font-mono text-xs text-white outline-none focus:border-white/50"
            >
              {ORDEN_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  )
}
