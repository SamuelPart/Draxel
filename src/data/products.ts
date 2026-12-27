import type { Product } from '../types'

export const CATEGORIES: { id: Product['categoria']; nombre: string; imagen: string; descripcion: string }[] = [
  {
    id: 'gadgets',
    nombre: 'Gadgets',
    imagen: '/media/oneplus-buds.png',
    descripcion: 'Tech que funciona y se siente bien.',
  },
  {
    id: 'ropa',
    nombre: 'Ropa',
    imagen: '/media/ropa-plaza.png',
    descripcion: 'Streetwear con intención.',
  },
  {
    id: 'zapatillas',
    nombre: 'Zapatillas',
    imagen: '/media/nb-530.png',
    descripcion: 'Del gimnasio a la calle.',
  },
  {
    id: 'accesorios',
    nombre: 'Accesorios',
    imagen: '/media/accesorios-real.png',
    descripcion: 'Los detalles que cierran el look.',
  },
]
