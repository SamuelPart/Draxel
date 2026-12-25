export type Category = 'gadgets' | 'ropa' | 'zapatillas' | 'accesorios'

export const CATEGORY_LABELS: Record<Category, string> = {
  gadgets: 'Gadgets',
  ropa: 'Ropa',
  zapatillas: 'Zapatillas',
  accesorios: 'Accesorios',
}

/**
 * Un producto: `variantes` se usa según la categoría.
 *  - Ropa / Zapatillas  → lista de tallas
 *  - Gadgets           → variantes de color o capacidad
 *  - Accesorios        → opcional (null)
 */
export interface Product {
  id: string
  nombre: string
  categoria: Category
  precio: number
  descripcion: string
  imagenes: string[]
  tallas: string[] | null
  variantes: string[] | null
  disponible: boolean
  nuevo: boolean
  rating: number
  reviews: number
  /** Unidades disponibles; opcional (solo se muestra si está definido). */
  stock?: number
}

export interface CartItem {
  productId: string
  cantidad: number
  talla: string | null
  variante: string | null
}

export type SortOrder = 'nuevos' | 'precio-asc' | 'precio-desc' | 'rating'

export interface Filters {
  categoria: Category | 'todas'
  tallas: string[]
  precioMin: number | null
  precioMax: number | null
  soloDisponibles: boolean
  busqueda: string
  orden: SortOrder
}

export type PaymentMethod = 'yape' | 'plin' | 'transferencia'

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  yape: 'Yape',
  plin: 'Plin',
  transferencia: 'Transferencia BCP',
}
