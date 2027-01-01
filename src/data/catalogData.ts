import type { Category, ColorOption, Product } from '../types'

/**
 * Catálogo de ejemplo (16 productos, 4 por categoría) según el brief.
 * Nombres, precios y textos son ficticios: reemplázalos con el catálogo real.
 */

const EU = ['38', '39', '40', '41', '42', '43']
const ROPA = ['S', 'M', 'L', 'XL']

const NEGRO: ColorOption = { nombre: 'Negro', hex: '#0b0b0d' }
const GRIS: ColorOption = { nombre: 'Gris jaspe', hex: '#b9bdc6' }
const AZUL: ColorOption = { nombre: 'Azul marino', hex: '#1f2a4d' }
const GRAFITO: ColorOption = { nombre: 'Grafito', hex: '#3a3d44' }
const MARFIL: ColorOption = { nombre: 'Marfil', hex: '#ede8dd' }
const CARBON: ColorOption = { nombre: 'Carbón', hex: '#2b2b2f' }
const COGNAC: ColorOption = { nombre: 'Cognac', hex: '#7a4a2a' }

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
  {
    ...base,
    id: 'volt-runner-x1', nombre: 'Volt Runner X1', categoria: 'zapatillas', precio: 389,
    descripcion: 'Zapatilla de running con mediasuela de espuma reactiva y acento ámbar en la suela.',
    imagen: '/products/volt-runner-x1.jpg', tallas: EU, disponible: true, nuevo: true,
    rating: 4.8, reviews: 214, stock: 6,
    callouts: callouts('zapatillas', [['Amortiguación', 'Espuma reactiva'], ['Suela', 'Goma de tracción'], ['Peso', 'Ligera para entrenar']]),
  },
  {
    ...base,
    id: 'obsidian-high-top', nombre: 'Obsidian High-Top', categoria: 'zapatillas', precio: 459,
    descripcion: 'Bota de tobillo alto en cuero negro con suela vulcanizada y acabado mate.',
    imagen: '/products/obsidian-high-top.jpg', tallas: EU, disponible: true, nuevo: true,
    rating: 4.7, reviews: 128,
    callouts: callouts('zapatillas', [['Material', 'Cuero premium'], ['Suela', 'Vulcanizada'], ['Acabado', 'Mate hidrofugado']]),
  },
  {
    ...base,
    id: 'ember-court', nombre: 'Ember Court', categoria: 'zapatillas', precio: 329,
    descripcion: 'Zapatilla baja de cuero color crema con detalles ámbar y plantilla de espuma viscoelástica.',
    imagen: '/products/ember-court.jpg', tallas: EU, disponible: true, nuevo: false,
    rating: 4.5, reviews: 96,
    callouts: callouts('zapatillas', [['Piel', 'Curtido vegetal'], ['Plantilla', 'Espuma viscoelástica'], ['Suela', 'Caucho de 6 mm']]),
  },
  {
    ...base,
    id: 'mono-trail', nombre: 'Mono Trail', categoria: 'zapatillas', precio: 419,
    descripcion: 'Zapatilla técnica de trail con suela de tacos y puntera reforzada.',
    imagen: '/products/mono-trail.jpg', tallas: EU, disponible: false, nuevo: false,
    rating: 4.6, reviews: 73,
    callouts: callouts('zapatillas', [['Tracción', 'Tacos de 5 mm'], ['Protección', 'Puntera reforzada'], ['Peso', 'Estabilidad técnica']]),
  },

  // ——— Ropa
  {
    ...base,
    id: 'carbon-oversize-hoodie', nombre: 'Hoodie Carbón Oversize', categoria: 'ropa', precio: 189,
    descripcion: 'Hoodie oversize de algodón pesado con corte boxy y capucha estructurada.',
    imagen: '/products/carbon-oversize-hoodie.jpg', tallas: ROPA, colores: [CARBON, NEGRO, MARFIL],
    disponible: true, nuevo: true, rating: 4.7, reviews: 310,
    callouts: callouts('ropa', [['Gramaje', 'Algodón pesado'], ['Corte', 'Boxy oversize'], ['Capucha', 'Estructurada']]),
  },
  {
    ...base,
    id: 'shell-jacket', nombre: 'Shell Jacket Tech', categoria: 'ropa', precio: 359,
    descripcion: 'Chaqueta shell con costuras termoselladas y cuello alto para clima urbano.',
    imagen: '/products/shell-jacket.jpg', tallas: ROPA, colores: [NEGRO, GRAFITO],
    disponible: true, nuevo: true, rating: 4.8, reviews: 231,
    callouts: callouts('ropa', [['Costura', 'Termosellada'], ['Cuello', 'Alto y ajustable'], ['Capa', 'Shell de dos capas']]),
  },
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
  {
    ...base,
    id: 'ivory-essential-tee', nombre: 'Essential Tee Marfil', categoria: 'ropa', precio: 89,
    descripcion: 'Camiseta oversize de algodón peinado con caída amplia y lavado en frío.',
    imagen: '/products/ivory-essential-tee.jpg', tallas: ROPA, colores: [MARFIL, NEGRO],
    disponible: true, nuevo: false, rating: 4.5, reviews: 987,
    callouts: callouts('ropa', [['Algodón', 'Peinado 220 gsm'], ['Caída', 'Oversize'], ['Lavado', 'En frío']]),
  },

  // ——— Gadgets
  {
    ...base,
    id: 'aura-wireless-buds', nombre: 'Aura Wireless Buds', categoria: 'gadgets', precio: 249,
    descripcion: 'Audífonos inalámbricos con cancelación activa de ruido y estuche de carga.',
    imagen: '/products/aura-wireless-earbuds.jpg', variantes: ['Estándar', 'Pro'],
    disponible: true, nuevo: true, rating: 4.7, reviews: 402,
    callouts: callouts('gadgets', [['Autonomía', '30 h con estuche'], ['Audio', 'Cancelación activa'], ['Conexión', 'Bluetooth 5.3']]),
  },
  {
    ...base,
    id: 'pulse-smartwatch-pro', nombre: 'Pulse Smartwatch Pro', categoria: 'gadgets', precio: 459,
    descripcion: 'Smartwatch con caja de aluminio aeroespacial, resistencia IP68 y autonomía de 7 días.',
    imagen: '/products/pulse-smartwatch-pro.jpg', variantes: ['Estándar', 'Pro'],
    disponible: true, nuevo: true, rating: 4.6, reviews: 189,
    callouts: callouts('gadgets', [['Resistencia', 'IP68'], ['Material', 'Aluminio aeroespacial'], ['Batería', '7 días']]),
  },
  {
    ...base,
    id: 'orbit-speaker', nombre: 'Orbit Speaker', categoria: 'gadgets', precio: 229,
    descripcion: 'Altavoz portátil compacto con batería de 6000 mAh y resistencia IP68.',
    imagen: '/products/orbit-speaker.jpg', variantes: ['Estándar', 'Pro'],
    disponible: true, nuevo: false, rating: 4.4, reviews: 156,
    callouts: callouts('gadgets', [['Batería', '6000 mAh'], ['Potencia', '20 W'], ['Resistencia', 'IP68']]),
  },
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
    id: 'obsidian-leather-wallet', nombre: 'Billetera Obsidiana', categoria: 'accesorios', precio: 129,
    descripcion: 'Billetera bifold de cuero curtido con costuras enceradas.',
    imagen: '/products/obsidian-leather-wallet.jpg', colores: [NEGRO, COGNAC],
    disponible: true, nuevo: false, rating: 4.6, reviews: 88,
    callouts: callouts('accesorios', [['Piel', 'Cuero curtido'], ['Compartimentos', '8 tarjetas'], ['Costura', 'Hilo encerado']]),
  },
  {
    ...base,
    id: 'urban-sling-bag', nombre: 'Sling Urban', categoria: 'accesorios', precio: 179,
    descripcion: 'Bolso bandolera técnico con tela resistente al agua y cierre antirrobo.',
    imagen: '/products/urban-sling-bag.jpg', colores: [NEGRO, GRAFITO],
    disponible: true, nuevo: true, rating: 4.5, reviews: 140,
    callouts: callouts('accesorios', [['Capacidad', '6 L'], ['Tela', 'Resistente al agua'], ['Cierre', 'Antirrobo']]),
  },
  {
    ...base,
    id: 'ember-sunglasses', nombre: 'Ember Sunglasses', categoria: 'accesorios', precio: 199,
    descripcion: 'Gafas de sol de acetato con lentes polarizados y protección UV400.',
    imagen: '/products/ember-sunglasses.jpg', variantes: ['Lente ámbar', 'Lente gris'],
    disponible: true, nuevo: false, rating: 4.7, reviews: 204,
    callouts: callouts('accesorios', [['Protección', 'UV400'], ['Montura', 'Acetato'], ['Lente', 'Polarizado']]),
  },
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
