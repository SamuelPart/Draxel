export type Category = 'zapatillas' | 'ropa' | 'gadgets' | 'accesorios'

/** Punto de anotación técnica: x/y en % sobre la imagen del producto. */
export interface Callout {
  label: string
  value: string
  x: number
  y: number
}

export interface ColorOption {
  nombre: string
  hex: string
  /** Foto de la pieza en ese color. Opcional; si existe, reemplaza la foto principal al elegirlo. */
  foto?: string
}

export interface Product {
  id: string
  nombre: string
  categoria: Category
  /** Precio en soles (PEN). */
  precio: number
  /** Precio anterior para mostrar la promoción (tachado). Opcional. */
  precioAnterior?: number
  descripcion: string
  /** Ruta bajo /public/products/ */
  imagen: string
  /** Fotos adicionales (frente, lado, detalle). Opcional; mismas rutas que imagen. */
  galeria?: string[]
  /** Tallas: EU para zapatillas, S–XL para ropa, null si no aplica. */
  tallas: string[] | null
  /** Círculos cromáticos (ropa y accesorios). */
  colores: ColorOption[] | null
  /** Capacidad, versión o acabado (gadgets). */
  variantes: string[] | null
  disponible: boolean
  nuevo: boolean
  rating: number
  reviews: number
  /** Unidades restantes; undefined = sin aviso. */
  stock?: number
  callouts: [Callout, Callout, Callout]
}

/** Acento de cada categoría: texto, barra de sección y pastilla activa. */
export const CATEGORY_ACCENT: Record<Category, { text: string; bar: string; pill: string }> = {
  zapatillas: { text: 'text-amber', bar: 'bg-amber', pill: 'bg-amber' },
  ropa: { text: 'text-mint', bar: 'bg-mint', pill: 'bg-mint' },
  gadgets: { text: 'text-cyan', bar: 'bg-cyan', pill: 'bg-cyan' },
  accesorios: { text: 'text-lilac', bar: 'bg-lilac', pill: 'bg-lilac' },
}

export const CATEGORY_LABELS: Record<Category, string> = {
  zapatillas: 'Zapatillas',
  ropa: 'Ropa',
  gadgets: 'Gadgets',
  accesorios: 'Accesorios',
}

