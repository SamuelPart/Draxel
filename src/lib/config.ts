/**
 * Configuración comercial. Los valores marcados con CONFIRMAR son provisionales
 * y deben revisarse antes de publicar.
 */

/** Número de WhatsApp que recibe las consultas, con código de país y solo dígitos. */
export const WHATSAPP_NUMBER = '51935466580'

/**
 * Datos legales y de contacto que se muestran en el pie de página.
 * Todo lo marcado con CONFIRMAR debe completarse antes de publicar.
 */
export const LEGAL_INFO = {
  razonSocial: '[CONFIRMAR razón social]',
  ruc: '[CONFIRMAR RUC]',
  direccion: '[CONFIRMAR dirección]',
  email: '[CONFIRMAR correo]',
  telefono: '[CONFIRMAR teléfono]',
  /** Enlace al Libro de Reclamaciones virtual. */
  libroReclamacionesUrl: '[CONFIRMAR enlace Libro de Reclamaciones]',
  /** Política de cambios y devoluciones. CONFIRMAR el texto final. */
  politicaCambios:
    '[CONFIRMAR política de cambios y devoluciones: plazo, condiciones y quién asume el costo del envío]',
} as const
