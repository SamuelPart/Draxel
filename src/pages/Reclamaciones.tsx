import type { FC, FormEvent } from 'react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, ShieldCheck, Send, CheckCircle, AlertTriangle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ADMIN_API_BASE } from '../lib/config'

type ClaimDraft = {
  nombre: string
  contacto: string
  tipo: string
  descripcion: string
}

const EMPTY_DRAFT: ClaimDraft = { nombre: '', contacto: '', tipo: 'Reclamo', descripcion: '' }

export const Reclamaciones: FC = () => {
  const [draft, setDraft] = useState<ClaimDraft>(EMPTY_DRAFT)
  const [lastFolio, setLastFolio] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const register = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setLastFolio(null)
    try {
      const res = await fetch(`${ADMIN_API_BASE}/api/reclamaciones`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: draft.nombre.trim(),
          contacto: draft.contacto.trim(),
          tipo: draft.tipo,
          descripcion: draft.descripcion.trim(),
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.success) {
        throw new Error(data.error || `No se pudo registrar el reclamo (código ${res.status}).`)
      }
      setLastFolio(data.folio)
      setDraft(EMPTY_DRAFT)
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
    'w-full rounded-xl bg-card px-4 py-3 text-sm text-white outline-none ring-1 ring-line transition focus:ring-volt'

  return (
    <div className="min-h-screen bg-ink pt-24 pb-16 px-5">
      <div className="mx-auto max-w-3xl">
        {/* Encabezado */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <div className="mb-4 flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-acid/10 ring-1 ring-acid/40">
              <BookOpen className="h-6 w-6 text-acid" />
            </span>
            <div>
              <h1 className="font-display text-3xl font-black tracking-tight text-white">Libro de Reclamaciones</h1>
              <p className="text-sm text-zinc-400">Atención al cliente · DRAXEL</p>
            </div>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-zinc-400">
            Este libro cumple con el <strong className="text-white">D.Leg. N.º 21678</strong> y la
            <strong className="text-white"> Ley de Defensa del Consumidor (N.º 29571)</strong>. Puedes presentar
            reclamos, sugerencias o consultas de forma presencial, por correo o a través de este formulario.
            Todos los registros se atienden de 9:00 a.m. a 6:00 p.m. (horario de Lima) y guardan constancia
            numérica para su seguimiento.
          </p>
        </motion.div>

        {/* Confirmación */}
        {lastFolio && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 flex items-center gap-3 rounded-2xl bg-volt/10 p-4 ring-1 ring-volt/40"
          >
            <CheckCircle className="h-6 w-6 shrink-0 text-volt" />
            <div className="text-sm">
              <p className="font-bold text-white">
                Registro recibido · Folio <span className="text-volt">{lastFolio}</span>
              </p>
              <p className="text-zinc-400">Guarda tu folio. Nuestro equipo te contactará en un máximo de 24 horas hábiles.</p>
            </div>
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
              <p className="font-bold text-white">No pudimos registrar tu caso</p>
              <p className="text-zinc-400">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Formulario */}
        <form onSubmit={register} className="grid gap-4 rounded-2xl bg-panel p-6 ring-1 ring-line">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Nombre completo</span>
              <input
                required
                value={draft.nombre}
                onChange={(e) => setDraft((d) => ({ ...d, nombre: e.target.value }))}
                className={field}
                placeholder="Tu nombre"
              />
            </label>
            <label className="grid gap-1.5">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Correo o WhatsApp</span>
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
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Tipo de registro</span>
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
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Describe tu caso</span>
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
            <p className="flex items-center gap-1.5 text-xs text-zinc-500">
              <ShieldCheck className="h-3.5 w-3.5 text-volt" /> Datos protegidos — Ver política
            </p>
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-2 rounded-xl bg-acid px-6 py-3 text-sm font-bold text-ink transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? 'Enviando…' : 'Registrar'} {submitting ? '' : <Send className="h-4 w-4" />}
            </button>
          </div>
        </form>

        {/* Registro público */}
        <p className="mt-6 text-center text-sm text-zinc-500">
          Más información en nuestras páginas legales:
          <Link to="/terminos" className="ml-1 text-volt underline-offset-2 hover:underline">Términos</Link>
          <span className="mx-1.5 text-zinc-700">·</span>
          <Link to="/privacidad" className="text-volt underline-offset-2 hover:underline">Privacidad</Link>
          <span className="mx-1.5 text-zinc-700">·</span>
          <Link to="/cookies" className="text-volt underline-offset-2 hover:underline">Cookies</Link>
        </p>
      </div>
    </div>
  )
}

export default Reclamaciones
