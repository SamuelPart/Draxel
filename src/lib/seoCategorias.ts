import { PRODUCTS } from '../data/catalogData'
import { CATEGORY_LABELS, type Category, type Product } from '../types'
import { formatPEN } from './utils'

/** Dominio público. Las URLs canónicas y el sitemap apuntan aquí. */
export const SITE_URL = 'https://draxel-kappa.vercel.app'

const DESCRIPCION: Record<Category, string> = {
  zapatillas: 'Zapatillas DRAXEL en tallas EU, con precios en soles. Delivery en Trujillo y envíos por agencia fuera de la ciudad.',
  ropa: 'Ropa DRAXEL en tallas S a XL: polos, hoodies, chaquetas y pantalones, con precios en soles.',
  gadgets: 'Gadgets DRAXEL: audífonos, relojes inteligentes, altavoces y cámaras, con precios en soles.',
  accesorios: 'Accesorios DRAXEL: billeteras, mochilas, lentes de sol y gorras, con precios en soles.',
}

export interface PaginaCategoria {
  categoria: Category
  title: string
  description: string
  url: string
  /** Contenido visible sin JavaScript; la app lo reemplaza al cargar. */
  html: string
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const CATEGORIAS: Category[] = ['zapatillas', 'ropa', 'gadgets', 'accesorios']

function contenido(cat: Category, lista: Product[]): string {
  const label = CATEGORY_LABELS[cat]
  const nav = CATEGORIAS.map((c) => `<a href="/${c}">${esc(CATEGORY_LABELS[c])}</a>`).join(' · ')
  const items = lista
    .map((p) => `<li>${esc(p.nombre)} — ${esc(formatPEN(p.precio))}${p.disponible ? '' : ' (agotado)'}</li>`)
    .join('')
  return [
    '<main style="font-family:system-ui,sans-serif;background:#060608;color:#fff;min-height:100vh;padding:24px;max-width:960px;margin:0 auto">',
    `<nav aria-label="Categorías"><a href="/">DRAXEL</a> · ${nav}</nav>`,
    `<h1>${esc(label)}</h1>`,
    `<p>${esc(DESCRIPCION[cat])}</p>`,
    `<h2>${lista.length} piezas</h2>`,
    `<ul>${items}</ul>`,
    `<p><a href="/${cat}">Ver ${esc(label.toLowerCase())} en el catálogo</a></p>`,
    '</main>',
  ].join('')
}

/** Una página por categoría: título, descripción, canónica y contenido en el HTML. */
export function paginasCategoria(products: Product[] = PRODUCTS): PaginaCategoria[] {
  return CATEGORIAS.map((cat) => {
    const lista = products.filter((p) => p.categoria === cat)
    const label = CATEGORY_LABELS[cat]
    return {
      categoria: cat,
      title: `${label} | DRAXEL`,
      description: DESCRIPCION[cat],
      url: `${SITE_URL}/${cat}`,
      html: contenido(cat, lista),
    }
  })
}
