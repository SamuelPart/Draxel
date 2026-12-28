import type { FC, FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, ShieldCheck, Send, CheckCircle, AlertTriangle, MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { ADMIN_API_BASE, WHATSAPP_NUMBER } from '../lib/config'

type ClaimDraft = {
  nombre: string
  contacto: string
  tipo: string
  descripcion: string
}

const EMPTY_DRAFT: ClaimDraft = { nombre: '', contacto: '', tipo: 'Reclamo', descripcion: '' }

// Confirmación del registro. `folio/estado/respuesta` vienen del backend
// (GET /api/reclamaciones/ultima, mínimo público sin PII); `full` solo existe
// si el cliente envió el registro en esta sesión (para el mensaje de WhatsApp).
type LastClaim = {
  folio: string
  estado?: string
  respuesta?: string
  full?: ClaimDraft
}

// Mensaje para el botón "Enviar por WhatsApp". Con el registro completo (esta
// sesión) se envía todo; restaurado del backend, solo pide seguimiento por folio.
const whatsAppClaimUrl = (c: LastClaim) => {
  let msg: string
  if (c.full) {
    msg =
      `📝 *NUEVO REGISTRO — LIBRO DE RECLAMACIONES*\n\n` +
      `📋 *Folio:* ${c.folio}\n` +
      `👤 *Cliente:* ${c.full.nombre}\n` +
      `📧 *Contacto:* ${c.full.contacto}\n` +
      `🏷 *Tipo:* ${c.full.tipo}\n\n` +
      `📄 *Detalle:*\n${c.full.descripcion}\n\n` +
      `Atenderemos tu caso en un máximo de 24 horas hábiles.`
  } else {
    msg = `📋 *SEGUIMIENTO — LIBRO DE RECLAMACIONES*\n\nHice un registro con folio *${c.folio}* y quisiera seguimiento de mi caso.`
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`
}

export const Reclamaciones: FC = () => {
  const [draft, setDraft] = useState<ClaimDraft>(EMPTY_DRAFT)
  // Confirmación del último registro, consultada al backend: al volver a la
  // tienda se vuelve a ver sin depender de localStorage del dispositivo.
  const [lastClaim, setLastClaim] = useState<LastClaim | null>(null)
  const [claimRestored, setClaimRestored] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Al montar, si ya existe algún registro en el backend y este no fue el que
  // envió la sesión actual, se muestra la confirmación (folio + estado).
  useEffect(() => {
    if (lastClaim || claimRestored) return
    fetch(`${ADMIN_API_BASE}/api/reclamaciones/ultima`)
      .then((res) => res.json())
      .then((data) => {
        const u = data?.ultima
        if (u && typeof u.folio === 'string' && u.folio) {
          setClaimRestored(true)
          setLastClaim({
            folio: u.folio,
            estado: typeof u.estado === 'string' ? u.estado : undefined,
            respuesta: typeof u.respuesta === 'string' ? u.respuesta : undefined,
          })
        }
      })
      .catch(() => {
        /* el backend está caído: la confirmación no se muestra */
      })
  }, [lastClaim, claimRestored])

  const register = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    const payload: ClaimDraft = {
      nombre: draft.nombre.trim(),
      contacto: draft.contacto.trim(),
      tipo: draft.tipo,
      descripcion: draft.descripcion.trim(),
    }
    try {
      // 1) El panel de admin: el registro llega al backend (Libro de Reclamaciones).
      const res = await fetch(`${ADMIN_API_BASE}/api/reclamaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        throw new Error(data.error || `No se pudo registrar el reclamo (código ${res.status}).`)
      }
      const last: LastClaim = { folio: String(data.folio ?? ''), full: payload }
      setLastClaim(last)
      setDraft(EMPTY_DRAFT)

      // 2) También al WhatsApp oficial para atención inmediata. Mismo patrón
      //    que el Checkout (window.open con respaldo de ancla); si el backend
      //    tardó y el navegador bloqueó el popup, el banner deja un botón
      //    para abrirlo a mano.
      const waUrl = whatsAppClaimUrl(last)
      const waWin = window.open(waUrl, '_blank')
      if (!waWin) {
        const a = document.createElement('a')
        a.href = waUrl
        a.target = '_blank'
        a.rel = 'noopener'
        document.body.appendChild(a)
        a.click()
        a.remove()
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `No se pudo enviar tu registro: ${err.message}. Inténtalo de nuevo en unos minutos o escríbenos por WhatsApp/correo.`
          : 'No se pudo enviar tu registro. Inténtalo de nuevo en unos minutos.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const field =
    'w-full rounded-xl bg-card px-4 py-3 text-sm text-ink outline-none ring-1 ring-line transition focus:ring-accent'

  return (
    <div className="min-h-screen bg-paper pt-24 pb-16 px-5">
      <PageMeta
        title="Libro de Reclamaciones — DRAXEL"
        description="Libro de Reclamaciones de DRAXEL: registra tu reclamo, sugerencia o consulta y recibe respuesta en 24 horas hábiles."
        path="/reclamaciones"
      />
      <div className="mx-auto max-w-3xl">
        {/* Encabezado */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 ring-1 ring-accent/40">
              <BookOpen className="h-6 w-6 text-accent" />
            </span>
            <div>
              <h1 className="font-display text-3xl font-black tracking-tight text-ink">Libro de Reclamaciones</h1>
              <p className="text-sm text-stone-600">Atención al cliente · DRAXEL</p>
            </div>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-stone-600">
            Este libro cumple con el <strong className="text-ink">D.Leg. N.º 21678</strong> y la
            <strong className="text-ink"> Ley de Defensa del Consumidor (N.º 29571)</strong>. Puedes presentar
            reclamos, sugerencias o consultas de forma presencial, por correo o a través de este formulario.
            Todos los registros se atienden de 9:00 a.m. a 6:00 p.m. (horario de Lima) y guardan constancia
            numérica para su seguimiento.
          </p>
        </motion.div>

        {/* Confirmación (persiste al volver a la tienda) */}
        {lastClaim && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 rounded-2xl bg-accent/10 p-4 ring-1 ring-accent/40"
          >
            <div className="flex items-center gap-3">
              <CheckCircle className="h-6 w-6 shrink-0 text-accent" />
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-bold text-ink">
                  Registro recibido · Folio <span className="text-accent">{lastClaim.folio}</span>
                </p>
                {lastClaim.estado ? (
                  <p className="text-stone-600">
                    Estado actual: <span className="text-accent">{lastClaim.estado}</span>
                    {lastClaim.respuesta ? (
                      <span className="block">Respuesta del equipo: {lastClaim.respuesta}</span>
                    ) : null}
                  </p>
                ) : (
                  <p className="text-stone-600">
                    Guarda tu folio. Nuestro equipo te contactará en un máximo de 24 horas hábiles.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setLastClaim(null)}
                aria-label="Cerrar confirmación"
                className="rounded-lg p-1 text-stone-500 transition hover:bg-ink/5 hover:text-stone-700"
              >
                ✕
              </button>
            </div>
            <button
              type="button"
              onClick={() => window.open(whatsAppClaimUrl(lastClaim), '_blank')}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366]/15 px-4 py-2.5 text-sm font-bold text-[#25D366] ring-1 ring-[#25D366]/40 transition hover:bg-[#25D366]/25 active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4" /> Enviar también por WhatsApp oficial
            </button>
          </motion.div>
        )}

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 flex items-start gap-3 rounded-2xl bg-red-500/10 p-4 ring-1 ring-red-500/40"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
            <div className="text-sm">
              <p className="font-bold text-ink">No pudimos registrar tu caso</p>
              <p className="text-stone-600">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Formulario */}
        <form onSubmit={register} className="grid gap-4 rounded-2xl bg-panel p-6 ring-1 ring-line">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600">Nombre completo</span>
              <input
                required
                value={draft.nombre}
                onChange={(e) => setDraft((d) => ({ ...d, nombre: e.target.value }))}
                className={field}
                placeholder="Tu nombre"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-600">Correo o WhatsApp</span>
              <input
                required
                value={draft.contacto}
                onChange={(e) => setDraft((d) => ({ ...d, contacto: e.target.value }))}
                className={field}
                placeholder="tucorreo@ejemplo.com"
              />
            </label>
          </div>
          <label className="grid gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-600">Tipo de registro</span>
            <select
              value={draft.tipo}
              onChange={(e) => setDraft((d) => ({ ...d, tipo: e.target.value }))}
              className={field}
            >
              <option>Reclamo</option>
              <option>Sugerencia</option>
              <option>Consulta</option>
              <option>Queja</option>
            </select>
          </label>
          <label className="grid gap-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-stone-600">Describe tu caso</span>
            <textarea
              required
              rows={5}
              value={draft.descripcion}
              onChange={(e) => setDraft((d) => ({ ...d, descripcion: e.target.value }))}
              className={field}
              placeholder="Cuéntanos qué pasó, incluye número de pedido si aplica…"
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-xs text-stone-500">
              <ShieldCheck className="h-3.5 w-3.5 text-accent" /> Datos protegidos — Ver política
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-accent px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Enviando…' : 'Registrar'} {submitting ? '' : <Send className="h-4 w-4" />}
            </button>
          </div>
        </form>

        {/* Registro público */}
        <p className="mt-6 text-center text-sm text-stone-500">
          Más información en nuestras páginas legales:
          <Link to="/terminos" className="ml-1 text-accent underline-offset-2 hover:underline">Términos</Link>
          <span className="mx-1.5 text-stone-300">·</span>
          <Link to="/privacidad" className="text-accent underline-offset-2 hover:underline">Privacidad</Link>
          <span className="mx-1.5 text-stone-300">·</span>
          <Link to="/cookies" className="text-accent underline-offset-2 hover:underline">Cookies</Link>
        </p>
      </div>
    </div>
  )
}

export default Reclamaciones
