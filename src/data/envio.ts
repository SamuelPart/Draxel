/** Envío y pago. Datos confirmados por el negocio. */

export interface ZonaEnvio {
  zona: string
  /** Costo fijo, o texto cuando depende de la app de delivery o de la agencia. */
  costo: string
}

export const ZONAS_ENVIO: ZonaEnvio[] = [
  { zona: 'Zonas céntricas de Trujillo', costo: 'S/ 10 (delivery)' },
  { zona: 'Alrededores del centro de Trujillo', costo: 'S/ 15 (delivery)' },
  { zona: 'Huanchaco, Moche, Laredo y zonas lejanas', costo: 'Según la app de delivery' },
  { zona: 'Fuera de Trujillo (agencia)', costo: 'Plazo según la agencia · costo por WhatsApp' },
]

export const MEDIOS_PAGO = ['Yape', 'Plin', 'Transferencia bancaria'] as const
