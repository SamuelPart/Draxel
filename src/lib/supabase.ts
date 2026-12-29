import { createClient } from '@supabase/supabase-js'

/**
 * Cliente de Supabase para el navegador. Solo usa la clave publicable: es pública por diseño.
 * La protección real la dan las políticas RLS de la base de datos. Nunca poner aquí la clave service_role.
 */
const SUPABASE_URL = 'https://iebysubpypxodrazrwra.supabase.co'
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_pNzwgBZwwO9Gzh6SXwOmYA_2EgRQS7s'

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)

export const BUCKET_FOTOS = 'reclamos-fotos'
