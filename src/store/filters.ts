import { create } from 'zustand'
import type { Filters, Category, SortOrder } from '../types'

export const INITIAL_FILTERS: Filters = {
  categoria: 'todas',
  tallas: [],
  precioMin: null,
  precioMax: null,
  soloDisponibles: false,
  busqueda: '',
  orden: 'nuevos',
}

interface FiltersState {
  filters: Filters
  setCategoria: (c: Category | 'todas') => void
  toggleTalla: (t: string) => void
  setPrecio: (min: number | null, max: number | null) => void
  setSoloDisponibles: (v: boolean) => void
  setBusqueda: (q: string) => void
  setOrden: (o: SortOrder) => void
  reset: () => void
}

export const useFiltersStore = create<FiltersState>((set) => ({
  filters: INITIAL_FILTERS,
  setCategoria: (categoria) => set((s) => ({ filters: { ...s.filters, categoria } })),
  toggleTalla: (t) =>
    set((s) => ({
      filters: {
        ...s.filters,
        tallas: s.filters.tallas.includes(t)
          ? s.filters.tallas.filter((x) => x !== t)
          : [...s.filters.tallas, t],
      },
    })),
  setPrecio: (precioMin, precioMax) => set((s) => ({ filters: { ...s.filters, precioMin, precioMax } })),
  setSoloDisponibles: (soloDisponibles) => set((s) => ({ filters: { ...s.filters, soloDisponibles } })),
  setBusqueda: (busqueda) => set((s) => ({ filters: { ...s.filters, busqueda } })),
  setOrden: (orden) => set((s) => ({ filters: { ...s.filters, orden } })),
  reset: () => set({ filters: INITIAL_FILTERS }),
}))
