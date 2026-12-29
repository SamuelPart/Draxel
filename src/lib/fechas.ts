/** Día local en formato AAAA-MM-DD (para columnas de tipo date). */
export function diaISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

/** Fecha legible en español: "28 de enero de 2027". */
export function fechaLarga(iso: string | Date): string {
  const d = typeof iso === 'string' ? new Date(iso.length <= 10 ? `${iso}T12:00:00` : iso) : iso
  return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Plazo de respuesta: 30 días calendario desde el envío. */
export function plazoDesde(desde: Date, dias = 30): Date {
  const d = new Date(desde)
  d.setDate(d.getDate() + dias)
  return d
}
