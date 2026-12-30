import type { Product } from '../types'

export interface GuiaTallas {
  columnas: [string, string]
  filas: { talla: string; medidas: [string, string] }[]
  nota: string
}

/**
 * Medidas REFERENCIALES en centímetros. Son valores genéricos de tabla de tallas:
 * reemplazarlos por las medidas reales de cada prenda antes de publicar.
 */
const NOTA = 'Medidas referenciales en centímetros. Si tienes dudas, escríbenos por WhatsApp.'

const TORSO: GuiaTallas = {
  columnas: ['Pecho', 'Largo'],
  filas: [
    { talla: 'S', medidas: ['96 – 100', '68'] },
    { talla: 'M', medidas: ['100 – 104', '70'] },
    { talla: 'L', medidas: ['108 – 112', '72'] },
    { talla: 'XL', medidas: ['116 – 120', '74'] },
  ],
  nota: NOTA,
}

const PANTALON: GuiaTallas = {
  columnas: ['Cintura', 'Largo'],
  filas: [
    { talla: 'S', medidas: ['72 – 76', '100'] },
    { talla: 'M', medidas: ['76 – 80', '102'] },
    { talla: 'L', medidas: ['82 – 86', '104'] },
    { talla: 'XL', medidas: ['88 – 92', '106'] },
  ],
  nota: NOTA,
}

const SHORTS: GuiaTallas = {
  columnas: ['Cintura', 'Largo'],
  filas: [
    { talla: 'S', medidas: ['72 – 76', '48'] },
    { talla: 'M', medidas: ['76 – 80', '50'] },
    { talla: 'L', medidas: ['82 – 86', '52'] },
    { talla: 'XL', medidas: ['88 – 92', '54'] },
  ],
  nota: NOTA,
}

/** Guía para ropa: shorts y pantalones usan cintura; polos, hoodies y chaquetas usan pecho. */
export function guiaRopaPara(p: Product): (GuiaTallas & { filas: GuiaTallas['filas'] }) | null {
  if (p.categoria !== 'ropa') return null
  const base = p.id.includes('shorts') ? SHORTS : p.id.includes('pants') ? PANTALON : TORSO
  return { ...base, filas: base.filas.filter((f) => p.tallas?.includes(f.talla)) }
}
