import { ProductWheelHero, type WheelProduct } from '@/components/ui/product-wheel-hero'
import { PRODUCTS } from '../data/catalogData'
import type { Product } from '../types'

/**
 * Hero con la rueda de productos reales del catálogo. Cada versión usa la foto recortada
 * (fondo transparente) de public/products/wheel y el precio del catálogo.
 */
const VERSIONES: { id: string; nombre: string; image: string; color: string; swatch: string }[] = [
  { id: 'sport-shorts', nombre: 'Short', image: '/products/wheel/short.png', color: '#9fd3ff', swatch: '#2f6fd6' },
  { id: 'mini-fan', nombre: 'Ventilador', image: '/products/wheel/ventilador.png', color: '#ffd08a', swatch: '#f59e0b' },
  { id: 'schubert-all-clean', nombre: 'Limpiador', image: '/products/wheel/limpiador.png', color: '#a7e8cf', swatch: '#34d399' },
  { id: 'organizador-maquillaje', nombre: 'Organizador', image: '/products/wheel/organizador.png', color: '#d2c2ff', swatch: '#a78bfa' },
]

export function HeroWheel({ onOpen }: { onOpen: (p: Product) => void }) {
  const products: WheelProduct[] = VERSIONES.flatMap((v) => {
    const p = PRODUCTS.find((x) => x.id === v.id)
    return p ? [{ id: p.id, name: v.nombre, image: v.image, color: v.color, swatch: v.swatch, price: p.precio }] : []
  })

  return (
    <ProductWheelHero
      className="mx-auto mt-24 w-[calc(100%-2rem)] max-w-7xl rounded-[2rem] md:mt-28 md:h-[calc(100svh-8rem)] md:w-[calc(100%-4rem)]"
      title="Nuevos ingresos"
      description="Cuatro favoritos de la tienda. Gira la rueda y elige el tuyo."
      products={products}
      actionLabel="Ver producto"
      locale="es-PE"
      format={{ style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }}
      autoTurn={4000}
      onAction={(wp) => {
        const p = PRODUCTS.find((x) => x.id === wp.id)
        if (p) onOpen(p)
      }}
    />
  )
}
