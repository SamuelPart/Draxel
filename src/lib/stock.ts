import type { Product } from '../types'

/** Desde cuántas unidades se muestra el aviso de últimas unidades. */
export const UMBRAL_ULTIMAS_UNIDADES = 10

export type StockStatus =
  | { tipo: 'agotado' }
  | { tipo: 'ultimas'; unidades: number }
  | { tipo: 'disponible' }

/** Estado de stock a partir de `disponible` y `stock`. Sin `stock`, no hay aviso de cantidad. */
export function stockStatus(p: Product): StockStatus {
  if (!p.disponible || p.stock === 0) return { tipo: 'agotado' }
  if (p.stock !== undefined && p.stock <= UMBRAL_ULTIMAS_UNIDADES) {
    return { tipo: 'ultimas', unidades: p.stock }
  }
  return { tipo: 'disponible' }
}

export function etiquetaUltimas(unidades: number): string {
  return unidades === 1 ? 'Última unidad' : `Últimas ${unidades} unidades`
}
