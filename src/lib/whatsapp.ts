import { CATEGORY_LABELS, type Product } from '../types'
import { WHATSAPP_NUMBER } from './config'
import { formatPEN } from './utils'

export interface ConsultSelection {
  talla: string | null
  color: string | null
  variante: string | null
}

function mensaje(product: Product, sel: ConsultSelection, intro: string, cierre: string): string {
  const detalles = [
    sel.talla && `Talla ${sel.talla}`,
    sel.color && `Color ${sel.color}`,
    sel.variante && sel.variante,
  ].filter(Boolean)
  return [
    intro,
    '',
    `• ${product.nombre}`,
    `  Categoría: ${CATEGORY_LABELS[product.categoria]}`,
    `  Precio: ${formatPEN(product.precio)}`,
    detalles.length ? `  Selección: ${detalles.join(' · ')}` : null,
    '',
    cierre,
  ]
    .filter((l): l is string => l !== null)
    .join('\n')
}

/** Mensaje de consulta: producto, categoría, precio y la combinación elegida. */
export function buildConsultMessage(product: Product, sel: ConsultSelection): string {
  return mensaje(
    product,
    sel,
    'Hola DRAXEL, quisiera consultar por este producto:',
    '¿Me confirman disponibilidad y envío?',
  )
}

/** Mensaje para pedir aviso cuando el producto vuelva a tener stock. */
export function buildRestockMessage(product: Product, sel: ConsultSelection): string {
  return mensaje(
    product,
    sel,
    'Hola DRAXEL, este producto está agotado. ¿Me avisan cuando vuelva a estar disponible?',
    '¡Gracias!',
  )
}

/** Lista de productos guardados para enviar por WhatsApp. */
export function buildFavoritesMessage(products: Product[]): string {
  const lineas = products.map((p) => {
    const agotado = p.disponible ? '' : ' (agotado)'
    return `• ${p.nombre}${agotado}\n  ${CATEGORY_LABELS[p.categoria]} · ${formatPEN(p.precio)}`
  })
  return [
    'Hola DRAXEL, me interesan estos productos:',
    '',
    ...lineas,
    '',
    '¿Me confirman disponibilidad, tallas y envío?',
  ].join('\n')
}

export const whatsappUrl = (message: string) =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
