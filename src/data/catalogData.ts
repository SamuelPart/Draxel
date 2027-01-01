import type { Category, ColorOption, Product } from '../types'

/**
 * Catálogo de ejemplo (16 productos, 4 por categoría) según el brief.
 * Nombres, precios y textos son ficticios: reemplázalos con el catálogo real.
 */

const ROPA = ['S', 'M', 'L', 'XL']

const NEGRO: ColorOption = { nombre: 'Negro', hex: '#0b0b0d' }
const GRIS: ColorOption = { nombre: 'Gris jaspe', hex: '#b9bdc6' }
const AZUL: ColorOption = { nombre: 'Azul marino', hex: '#1f2a4d' }

/** Posiciones de los tres callouts sobre la foto, por categoría. */
const POS: Record<Category, [number, number][]> = {
  zapatillas: [[30, 65], [70, 40], [50, 20]],
  ropa: [[35, 25], [65, 55], [40, 85]],
  gadgets: [[30, 30], [70, 45], [45, 80]],
  accesorios: [[35, 35], [65, 65], [50, 85]],
}

type Pair = [label: string, value: string]
const callouts = (categoria: Category, items: [Pair, Pair, Pair]): Product['callouts'] => {
  const p = POS[categoria]
  return items.map(([label, value], i) => ({ label, value, x: p[i][0], y: p[i][1] })) as Product['callouts']
}

const base = { colores: null, variantes: null, tallas: null, stock: undefined } as const

export const PRODUCTS: Product[] = [
  // ——— Zapatillas

  // ——— Ropa
  {
    ...base,
    id: 'sport-shorts', nombre: 'Short Deportivo', categoria: 'ropa', precio: 40, precioAnterior: 60,
    descripcion: 'Luce un estilo deportivo y moderno sin dejar de lado la comodidad. Ideal para entrenar, salir o usarlo en tu día a día. Cintura elástica con cordón ajustable, tela cómoda, ligera y resistente, y bolsillos laterales.',
    imagen: '/products/sport-shorts.png',
    galeria: ['/products/sport-shorts-2.jpg', '/products/sport-shorts-3.jpg', '/products/sport-shorts-4.jpg'],
    tallas: ROPA, colores: [GRIS, NEGRO, AZUL],
    disponible: true, nuevo: true, rating: 0, reviews: 0,
    callouts: callouts('ropa', [['Cintura', 'Elástica con cordón'], ['Bolsillos', 'Laterales'], ['Uso', 'Entreno y día a día']]),
  },

  // ——— Gadgets
  {
    ...base,
    id: 'mini-fan', nombre: 'Ventilador de mano recargable', categoria: 'gadgets', precio: 25,
    descripcion: 'Ventilador de mano recargable, elegante y con diseño. Viene presentado en caja.',
    imagen: '/products/mini-fan-2.jpg', galeria: ['/products/mini-fan.jpg', '/products/mini-fan-perfil.jpg', '/products/mini-fan-detalle.jpg'],
    variantes: ['Verde', 'Blanco', 'Lila'],
    disponible: true, nuevo: true, rating: 0, reviews: 0,
    callouts: callouts('gadgets', [['Tipo', 'De mano recargable'], ['Diseño', 'Elegante'], ['Presentación', 'En caja']]),
  },

  // ——— Accesorios
  {
    ...base,
    id: 'schubert-all-clean', nombre: 'Schubert All Clean', categoria: 'accesorios', precio: 15,
    descripcion: 'Limpiador multiusos en aerosol con cepillo incorporado. Ayuda a eliminar grasa y suciedad pegada, y devuelve el brillo en carro, hogar y oficina.',
    imagen: '/products/schubert-all-clean.jpg',
    galeria: ['/products/schubert-all-clean-3.jpg', '/products/schubert-all-clean-4.jpg'],
    disponible: true, nuevo: true, rating: 0, reviews: 0,
    callouts: callouts('accesorios', [['Contenido', '650 ml'], ['Uso', 'Carro, hogar y oficina'], ['Cepillo', 'Incorporado']]),
  },
  {
    ...base,
    id: 'organizador-maquillaje', nombre: 'Organizador de maquillaje', categoria: 'accesorios', precio: 24,
    descripcion: 'Mantén todo en orden y a la mano. Espejo redondo incorporado, amplios compartimentos para tus cosméticos, cajoncitos para accesorios y cajón con llave. Diseño bonito y moderno, ideal para tu tocador o dormitorio.',
    imagen: '/products/organizador-maquillaje.jpg',
    galeria: ['/products/organizador-maquillaje-angulo-2.jpg', '/products/organizador-maquillaje-angulo-3.jpg', '/products/organizador-maquillaje-angulo-4.jpg', '/products/organizador-maquillaje-angulo-5.jpg'],
    disponible: true, nuevo: true, rating: 0, reviews: 0,
    callouts: callouts('accesorios', [['Espejo', 'Redondo, incluido'], ['Cajón', 'Con llave'], ['Uso', 'Tocador o dormitorio']]),
  },
]

export const CATEGORY_ORDER: Category[] = ['zapatillas', 'ropa', 'gadgets', 'accesorios']
