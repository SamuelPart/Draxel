import type { Product } from '../types'

const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`

export const PRODUCTS: Product[] = [
  // ——— GADGETS ———
  {
    id: 'watch-x1-pro',
    nombre: 'Watch X1 Pro',
    categoria: 'gadgets',
    precio: 429,
    descripcion:
      'Smartwatch de titanio con pantalla AMOLED de 1.9", sensor de ECG y 14 días de batería. Tu pulso, tu métrica, sin depender del teléfono.',
    imagenes: [u('photo-1523275335654-4b4f4a5e425e'), u('photo-1523275335654-4b4f4a5e425e', 700)],
    tallas: null,
    variantes: ['Acero', 'Gris', 'Oro'],
    disponible: true,
    nuevo: true,
    rating: 4.8,
    reviews: 1214,
  },
  {
    id: 'aurora-buds',
    nombre: 'Aurora Buds',
    categoria: 'gadgets',
    precio: 149,
    descripcion:
      'Audífonos inalámbricos con cancelación activa de ruido, drivers de 11 mm y hasta 30 horas de reproducción con el estuche.',
    imagenes: [u('photo-1606758934132-fbc5646a9f1a'), u('photo-1606758934132-fbc5646a9f1a', 700)],
    tallas: null,
    variantes: ['Blanco', 'Negro'],
    disponible: true,
    nuevo: false,
    rating: 4.6,
    reviews: 863,
  },
  {
    id: 'pulse-speaker',
    nombre: 'Pulse Speaker 360',
    categoria: 'gadgets',
    precio: 229,
    descripcion:
      'Altavoz portátil con sonido envolvente 360°, resistencia IP67 y emparejamiento estéreo para llenar cualquier espacio.',
    imagenes: [u('photo-1587077852909-615567451841'), u('photo-1587077852909-615567451841', 700)],
    tallas: null,
    variantes: null,
    disponible: true,
    nuevo: false,
    rating: 4.4,
    reviews: 402,
  },
  {
    id: 'vantage-35',
    nombre: 'Vantage 35',
    categoria: 'gadgets',
    precio: 899,
    descripcion:
      'Cámara mirrorless de 24 MP con lente fijo 35 mm f/1.8, video 6K y sensor de captura con baja luz brutal.',
    imagenes: [u('photo-1516030095099-10c89b45bffd'), u('photo-1516030095099-10c89b45bffd', 700)],
    tallas: null,
    variantes: null,
    disponible: false,
    nuevo: true,
    rating: 4.9,
    reviews: 158,
  },

  // ——— ROPA ———
  {
    id: 'hoodie-static',
    nombre: "Hoodie 'Static'",
    categoria: 'ropa',
    precio: 89,
    descripcion:
      'Hoodie oversize de 480 gsm con corte boxy, capucha estructurada y textura que se ve como estática. Corte unisex.',
    imagenes: [u('photo-1584915925161-9d9cb17e8d4b'), u('photo-1441986300917-664b0298ff79')],
    tallas: ['S', 'M', 'L', 'XL'],
    variantes: null,
    disponible: true,
    nuevo: true,
    rating: 4.7,
    reviews: 640,
  },
  {
    id: 'tee-grid',
    nombre: "Oversized Tee 'Grid'",
    categoria: 'ropa',
    precio: 59,
    descripcion:
      'Camiseta oversize de algodón peina 220 gsm con estampado tipo rejilla y caído amplio. Lavada en frío para un tacto suelto.',
    imagenes: [u('photo-1441986300917-664b0298ff79'), u('photo-1441986300917-664b0298ff79', 700)],
    tallas: ['S', 'M', 'L', 'XL'],
    variantes: null,
    disponible: true,
    nuevo: false,
    rating: 4.5,
    reviews: 987,
  },
  {
    id: 'cargo-urban',
    nombre: "Cargo 'Urban'",
    categoria: 'ropa',
    precio: 119,
    descripcion:
      'Pantalón cargo con bolsillos de acceso rápido, pernera recta y tela técnica con 2% de elastano para movilidad real.',
    imagenes: [u('photo-1483985988355-763728e1935b'), u('photo-1483985988355-763728e1935b', 700)],
    tallas: ['S', 'M', 'L', 'XL'],
    variantes: null,
    disponible: true,
    nuevo: false,
    rating: 4.6,
    reviews: 512,
  },
  {
    id: 'jacket-neon',
    nombre: "Jacket 'Neon'",
    categoria: 'ropa',
    precio: 189,
    descripcion:
      'Chaqueta shell impermeable con costuras reflectivas que se encienden bajo luz. Capa exterior para clima urbano.',
    imagenes: [u('photo-1591046128506-1a8a03b9c647'), u('photo-1591046128506-1a8a03b9c647', 700)],
    tallas: ['S', 'M', 'L', 'XL'],
    variantes: null,
    disponible: true,
    nuevo: true,
    rating: 4.8,
    reviews: 231,
  },

  // ——— ZAPATILLAS ———
  {
    id: 'runner-a1',
    nombre: "Runner 'A1'",
    categoria: 'zapatillas',
    precio: 159,
    descripcion:
      'Zapatilla de corrida con mediasuela de retorno alto y drop de 8 mm. Placa de carbono opcional para ritmos fuertes.',
    imagenes: [
      u('photo-1549298916-b42d590ddf74'),
      u('photo-1514935553325-b69a5be88c0c'),
      u('photo-1549298916-b42d590ddf74', 700),
    ],
    tallas: ['US 7', 'US 8', 'US 9', 'US 10', 'US 12'],
    variantes: null,
    disponible: true,
    nuevo: true,
    rating: 4.9,
    reviews: 1502,
  },
  {
    id: 'hightop-volt',
    nombre: "Hi-Top 'Volt'",
    categoria: 'zapatillas',
    precio: 139,
    descripcion:
      'Silueta street de tobillo alto en gamuza con costuras contrastadas en verde ácido. Suela de goma vulcanizada.',
    imagenes: [
      u('photo-1514935553325-b69a5be88c0c'),
      u('photo-1549298916-b42d590ddf74'),
      u('photo-1514935553325-b69a5be88c0c', 700),
    ],
    tallas: ['US 7', 'US 8', 'US 9', 'US 10', 'US 12'],
    variantes: null,
    disponible: true,
    nuevo: false,
    rating: 4.7,
    reviews: 864,
  },
  {
    id: 'slide-drift',
    nombre: "Slide 'Drift'",
    categoria: 'zapatillas',
    precio: 79,
    descripcion:
      'Pata de espuma de doble densidad para el día a día. Ultra liviana, antideslizante y fácil de limpiar.',
    imagenes: [
      u('photo-1606107557195-0e2d14442e9b'),
      u('photo-1606107557195-0e2d14442e9b', 700),
    ],
    tallas: ['US 7', 'US 8', 'US 9', 'US 10', 'US 12'],
    variantes: null,
    disponible: false,
    nuevo: false,
    rating: 4.2,
    reviews: 318,
  },
  {
    id: 'trainer-zero',
    nombre: "Trainer 'Zero'",
    categoria: 'zapatillas',
    precio: 199,
    descripcion:
      'Híbrida de gimnasio y calle: horma ancha, base estable y tope de agarre multidireccional. Tu entrenadora diaria.',
    imagenes: [
      u('photo-1605348532862-cd0b2a5fafa6'),
      u('photo-1605348532862-cd0b2a5fafa6', 700),
    ],
    tallas: ['US 7', 'US 8', 'US 9', 'US 10', 'US 12'],
    variantes: null,
    disponible: true,
    nuevo: true,
    rating: 4.6,
    reviews: 470,
  },

  // ——— ACCESORIOS ———
  {
    id: 'cap-acid',
    nombre: "Cap 'Acid'",
    categoria: 'accesorios',
    precio: 39,
    descripcion:
      'Gorra 5-panel de algodón orgánico con visera curvada y cierre metálico. Lavada para un acabado gastado intencional.',
    imagenes: [u('photo-1588865709068-7d173ef5187e'), u('photo-1588865709068-7d173ef5187e', 700)],
    tallas: null,
    variantes: ['Negro', 'Gris', 'Verde'],
    disponible: true,
    nuevo: false,
    rating: 4.4,
    reviews: 1203,
  },
  {
    id: 'shades-x2',
    nombre: "Shades 'X2'",
    categoria: 'accesorios',
    precio: 99,
    descripcion:
      'Lentes polarizados de cristal con montura de acetato y protección UV400. Incluye estuche rígido.',
    imagenes: [u('photo-1572635196237-12b92a253015'), u('photo-1572635196237-12b92a253015', 700)],
    tallas: null,
    variantes: ['Negro', 'Cian'],
    disponible: true,
    nuevo: true,
    rating: 4.7,
    reviews: 522,
  },
  {
    id: 'backpack-mod',
    nombre: "Backpack 'Mod'",
    categoria: 'accesorios',
    precio: 129,
    descripcion:
      'Mochila 22 L con compartimento acolchado para portátil, bolsillo antirrobo y tela cortada al agua.',
    imagenes: [u('photo-1547949003-9792a18a2621'), u('photo-1547949003-9792a18a2621', 700)],
    tallas: null,
    variantes: null,
    disponible: true,
    nuevo: false,
    rating: 4.8,
    reviews: 735,
  },
  {
    id: 'tote-draxel',
    nombre: "Tote 'Draxel'",
    categoria: 'accesorios',
    precio: 69,
    descripcion:
      'Tote de lona reforzada con interior forrado y asas largas. El tote para tu drop, tu gimnasio y tu oficina.',
    imagenes: [u('photo-1600185365112-9f92760d11f7'), u('photo-1600185365112-9f92760d11f7', 700)],
    tallas: null,
    variantes: null,
    disponible: true,
    nuevo: false,
    rating: 4.3,
    reviews: 288,
  },
]

export const CATEGORIES: { id: Product['categoria']; nombre: string; imagen: string; descripcion: string }[] = [
  {
    id: 'gadgets',
    nombre: 'Gadgets',
    imagen: u('photo-1523275335654-4b4f4a5e425e', 800),
    descripcion: 'Tech que funciona y se siente bien.',
  },
  {
    id: 'ropa',
    nombre: 'Ropa',
    imagen: u('photo-1584915925161-9d9cb17e8d4b', 800),
    descripcion: 'Streetwear con intención.',
  },
  {
    id: 'zapatillas',
    nombre: 'Zapatillas',
    imagen: u('photo-1549298916-b42d590ddf74', 800),
    descripcion: 'Del gimnasio a la calle.',
  },
  {
    id: 'accesorios',
    nombre: 'Accesorios',
    imagen: u('photo-1572635196237-12b92a253015', 800),
    descripcion: 'Los detalles que cierran el look.',
  },
]

export const getProduct = (id: string | undefined) => PRODUCTS.find((p) => p.id === id)
