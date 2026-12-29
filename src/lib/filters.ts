import type { Product } from '../types'

export type Orden = 'destacados' | 'nuevos' | 'rating' | 'precio-asc' | 'precio-desc'

export const ORDEN_OPTIONS: { id: Orden; label: string }[] = [
  { id: 'destacados', label: 'Destacados' },
  { id: 'nuevos', label: 'Más nuevos' },
  { id: 'rating', label: 'Mejor calificación' },
  { id: 'precio-asc', label: 'Menor precio' },
  { id: 'precio-desc', label: 'Mayor precio' },
]

/** Rangos de precio en soles: el mínimo entra y el máximo no. */
export const RANGOS = [
  { id: 'todos', label: 'Todos', min: 0, max: Infinity },
  { id: 'hasta-100', label: 'Hasta S/ 100', min: 0, max: 100 },
  { id: '100-250', label: 'S/ 100 – 250', min: 100, max: 250 },
  { id: '250-500', label: 'S/ 250 – 500', min: 250, max: 500 },
  { id: 'mas-500', label: 'Más de S/ 500', min: 500, max: Infinity },
] as const

export type RangoId = (typeof RANGOS)[number]['id']

export interface Filters {
  talla: string | null
  rango: RangoId
  orden: Orden
  /** Oculta las piezas agotadas. */
  soloDisponibles: boolean
}

export const DEFAULT_FILTERS: Filters = { talla: null, rango: 'todos', orden: 'destacados', soloDisponibles: false }

/** Tallas presentes en el catálogo, en el orden en que aparecen. */
export function tallasDisponibles(products: Product[]): string[] {
  return Array.from(new Set(products.flatMap((p) => p.tallas ?? [])))
}

/** Filtra solo por talla y precio; no cambia el orden. */
export function estaFiltrado(f: Filters): boolean {
  return f.talla !== null || f.rango !== 'todos' || f.soloDisponibles
}

export function applyFilters(products: Product[], f: Filters): Product[] {
  const rango = RANGOS.find((r) => r.id === f.rango) ?? RANGOS[0]
  const filtered = products.filter(
    (p) =>
      (f.talla === null || (p.tallas?.includes(f.talla) ?? false)) &&
      (!f.soloDisponibles || p.disponible) &&
      p.precio >= rango.min &&
      p.precio < rango.max,
  )
  const sorted = [...filtered]
  switch (f.orden) {
    case 'nuevos':
      // Sort estable: dentro de cada grupo se mantiene el orden original.
      sorted.sort((a, b) => Number(b.nuevo) - Number(a.nuevo))
      break
    case 'rating':
      sorted.sort((a, b) => b.rating - a.rating)
      break
    case 'precio-asc':
      sorted.sort((a, b) => a.precio - b.precio)
      break
    case 'precio-desc':
      sorted.sort((a, b) => b.precio - a.precio)
      break
  }
  return sorted
}
