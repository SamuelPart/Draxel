import { CATEGORY_LABELS, type Product } from '../types'

/** Minúsculas y sin acentos: "Zapatilla" y "zapatillás" quedan iguales. */
export function normalizar(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

/** Distancia de Levenshtein (cantidad de letras a insertar, borrar o cambiar). */
export function distancia(a: string, b: string): number {
  if (a === b) return 0
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      const costo = a[i - 1] === b[j - 1] ? 0 : 1
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + costo)
    }
    prev = cur
  }
  return prev[b.length]
}

/** Errores tolerados según la longitud de la palabra buscada. */
function tolerancia(palabra: string): number {
  if (palabra.length <= 3) return 0
  if (palabra.length <= 6) return 1
  return 2
}

interface Campo {
  texto: string
  peso: number
}

function camposDe(p: Product): Campo[] {
  return [
    { texto: normalizar(p.nombre), peso: 3 },
    { texto: normalizar(CATEGORY_LABELS[p.categoria]), peso: 2 },
    { texto: normalizar(p.descripcion), peso: 1 },
  ]
}

/** Puntaje de un término en un campo: coincidencia exacta de subcadena o palabra parecida. */
function puntajeTermino(termino: string, campo: Campo): number {
  if (campo.texto.includes(termino)) return campo.peso
  const palabras = campo.texto.split(/[^a-z0-9]+/).filter(Boolean)
  const tol = tolerancia(termino)
  if (tol === 0) return 0
  const cercana = palabras.some((w) => distancia(termino, w.slice(0, termino.length + tol)) <= tol || distancia(termino, w) <= tol)
  return cercana ? campo.peso * 0.6 : 0
}

/** Palabras que la gente usa para lo mismo que el catálogo llama de otra forma. */
const SINONIMOS: Record<string, string[]> = {
  polo: ['camiseta', 'tee'],
  camiseta: ['polo', 'tee'],
  reloj: ['smartwatch'],
  lentes: ['gafas', 'sunglasses'],
  gafas: ['lentes', 'sunglasses'],
  mochila: ['bolso', 'sling'],
  bolso: ['mochila', 'sling'],
  billetera: ['cartera', 'wallet'],
  cartera: ['billetera', 'wallet'],
  audifonos: ['buds', 'auriculares'],
  auriculares: ['audifonos', 'buds'],
  bocina: ['parlante', 'speaker'],
  parlante: ['bocina', 'speaker'],
  pantalon: ['pantalones', 'cargo'],
  pantalones: ['pantalon', 'cargo'],
  chompa: ['hoodie', 'buzo', 'sudadera'],
  buzo: ['hoodie', 'chompa'],
}

/**
 * Puntaje de relevancia de cada producto para la búsqueda.
 * Cada palabra de la búsqueda debe coincidir con algún campo; si no, el producto queda fuera (0).
 */
export function puntuar(products: Product[], query: string): Map<string, number> {
  const terminos = normalizar(query).split(/\s+/).filter(Boolean)
  const mapa = new Map<string, number>()
  if (terminos.length === 0) return mapa

  for (const p of products) {
    const campos = camposDe(p)
    let total = 0
    let todos = true
    for (const t of terminos) {
      const variantes = [t, ...(SINONIMOS[t] ?? [])].map(normalizar)
      const mejor = Math.max(...variantes.flatMap((v) => campos.map((c) => puntajeTermino(v, c))))
      if (mejor === 0) {
        todos = false
        break
      }
      total += mejor
    }
    if (todos) mapa.set(p.id, total)
  }
  return mapa
}
