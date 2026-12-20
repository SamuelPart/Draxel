/**
 * Configuración de contacto y pagos de Draxel.
 * Cambia aquí el número de WhatsApp y la cuenta bancaria real.
 */

/** Número de WhatsApp que recibe los pedidos (con código de país, solo dígitos). */
export const WHATSAPP_NUMBER = '51935466580'

/** Datos de la cuenta para transferencias. */
export const BCP_ACCOUNT = '0158-023-123456-78'
export const BCP_ACCOUNT_NAME = 'DRAXEL COMERCIAL S.A.C.'
export const BCP_BANK = 'BCP'

/** URL del backend remoto del administrador de pedidos (cambiar al desplegar en Render/Railway/etc.) */
export const ADMIN_API_BASE = import.meta.env.VITE_ADMIN_API_BASE ?? 'http://localhost:3001'
