/**
 * Configuración comercial. Los valores marcados con CONFIRMAR son provisionales
 * y deben revisarse antes de publicar.
 */

/** Número de WhatsApp que recibe las consultas, con código de país y solo dígitos. */
export const WHATSAPP_NUMBER = '51935466580'

/**
 * Datos legales y de contacto que se muestran en el pie de página.
 * Los campos vacíos no se muestran. Lo marcado con CONFIRMAR debe completarse antes de publicar.
 */
export const LEGAL_INFO = {
  razonSocial: '',
  ruc: '',
  direccion: '',
  email: 'slizarraga883@gmail.com',
  telefono: '+51 935 466 580',
  /** Enlace al Libro de Reclamaciones virtual. */
  libroReclamacionesUrl: '[CONFIRMAR enlace Libro de Reclamaciones]',
  /** Política de cambios y devoluciones. Texto genérico: reemplazar por la política propia. */
  politicaCambios:
    'Aceptamos cambio de talla o de producto dentro de los 30 días calendario desde la recepción, siempre que la prenda esté sin uso, con etiquetas y en su empaque original. El costo del envío de la devolución lo asume el cliente, salvo que el producto llegue defectuoso o no corresponda al pedido. Para iniciar un cambio, escríbenos por WhatsApp o correo indicando tu número de pedido.',
} as const
