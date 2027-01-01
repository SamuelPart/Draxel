import { useState } from 'react'
import { ProductWheelHero, type WheelProduct } from '@/components/ui/product-wheel-hero'
import { PRODUCTS } from '../data/catalogData'
import { HERO_VERSIONES } from '../data/heroVersiones'
import type { Product } from '../types'
import { buildConsultMessage, whatsappUrl } from '../lib/whatsapp'
import { etiquetaUltimas, stockStatus } from '../lib/stock'
import { formatPEN } from '../lib/utils'
import { WhatsAppIcon } from './WhatsAppIcon'

/**
 * Hero con la rueda de productos reales del catálogo. La información del producto activo
 * (etiquetas, oferta, stock, dato y "Ver detalles") va en una capa sobre la rueda; el componente
 * de la rueda no se modifica.
 */
export function HeroWheel({ onOpen }: { onOpen: (p: Product) => void }) {
  const products: WheelProduct[] = HERO_VERSIONES.flatMap((v) => {
    const p = PRODUCTS.find((x) => x.id === v.id)
    return p ? [{ id: p.id, name: v.nombre, image: `/${v.image}`, color: v.color, swatch: v.swatch, price: p.precio }] : []
  })
  const [activoId, setActivoId] = useState<string | undefined>(products[0]?.id)
  const version = HERO_VERSIONES.find((v) => v.id === activoId)
  const p = PRODUCTS.find((x) => x.id === activoId)
  const oferta = p?.precioAnterior !== undefined && p.precio !== undefined && p.precioAnterior > p.precio
  const stock = p ? stockStatus(p) : undefined

  return (
    <div className="relative mx-auto mt-24 w-[calc(100%-2rem)] max-w-7xl md:mt-28 md:w-[calc(100%-4rem)]">
      <ProductWheelHero
        className="h-[min(100svh-6rem,900px)] w-full rounded-[2rem] [background-image:radial-gradient(120%_85%_at_50%_0%,color-mix(in_oklab,var(--pwh-color)_55%,white)_0%,transparent_70%)] [&_.pwh-stage]:animate-[pwh-entry_1.6s_cubic-bezier(.2,.8,.2,1)_both] [&_.pwh-title]:font-display [&_.pwh-title]:text-2xl md:h-[calc(100svh-8rem)] md:[&_.pwh-title]:text-3xl"
        title="Nuevos ingresos"
        products={products}
        actionLabel={
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <WhatsAppIcon className="size-4" />
            Consulta por WhatsApp
          </span>
        }
        locale="es-PE"
        format={{ style: 'currency', currency: 'PEN', maximumFractionDigits: 0 }}
        autoTurn={4000}
        onProductChange={(wp) => setActivoId(wp.id)}
        onAction={(wp) => {
          const prod = PRODUCTS.find((x) => x.id === wp.id)
          if (!prod) return
          window.open(whatsappUrl(buildConsultMessage(prod, { talla: null, color: null, variante: null })), '_blank', 'noopener')
        }}
      />

      {p && version && (
        <div
          key={p.id}
          className="pwh-in pointer-events-none absolute top-[5.5rem] left-5 z-20 flex max-w-[min(20rem,58%)] flex-col items-start gap-2 md:top-[7.5rem] md:left-9"
        >
          <div className="flex flex-wrap gap-2">
            {p.nuevo && (
              <span className="rounded-full bg-foreground px-3 py-1 font-mono text-[11px] tracking-widest text-background uppercase">
                Nuevo ingreso
              </span>
            )}
            {oferta && (
              <span className="rounded-full bg-foreground px-3 py-1 font-mono text-[11px] tracking-widest text-background uppercase">
                Oferta
              </span>
            )}
          </div>
          <p className="text-sm leading-snug text-foreground/80">{version.dato}</p>
          {oferta && (
            <p className="text-sm text-foreground/80">
              Antes <s className="tabular-nums">{formatPEN(p.precioAnterior!)}</s>
            </p>
          )}
          {stock?.tipo === 'ultimas' && <p className="text-sm font-semibold">{etiquetaUltimas(stock.unidades)}</p>}
          <button
            type="button"
            onClick={() => onOpen(p)}
            className="pointer-events-auto mt-1 min-h-11 rounded-full border border-foreground px-5 text-sm font-semibold text-foreground transition-colors hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
          >
            Ver detalles
          </button>
        </div>
      )}
    </div>
  )
}
