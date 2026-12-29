/**
 * Datos de envío. null = todavía no confirmado: la ficha muestra
 * "Te lo confirmamos por WhatsApp" en lugar de inventar un valor.
 */
export const COSTO_ENVIO: string | null = null

export const ZONAS_ENVIO: { zona: string; plazo: string | null }[] = [
  { zona: 'Trujillo', plazo: null },
  { zona: 'Lima', plazo: null },
  { zona: 'Resto del Perú', plazo: null },
]
