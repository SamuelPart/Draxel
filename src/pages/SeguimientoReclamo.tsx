import { useState, type FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { fechaLarga } from '../lib/fechas'

interface Resultado {
  codigo: string
  estado: 'recibido' | 'en_revision' | 'resuelto'
  fecha_limite: string
  respuesta: string | null
  respondido_at: string | null
  created_at: string
}

const ESTADO: Record<Resultado['estado'], string> = {
  recibido: 'Recibido',
  en_revision: 'En revisión',
  resuelto: 'Resuelto',
}

export function SeguimientoReclamo() {
  const [codigo, setCodigo] = useState('')
  const [buscando, setBuscando] = useState(false)
  const [resultado, setResultado] = useState<Resultado | null>(null)
  const [noEncontrado, setNoEncontrado] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setResultado(null)
    setNoEncontrado(false)
    setBuscando(true)
    const { data, error: err } = await supabase.rpc('consultar_reclamo', { p_codigo: codigo.trim() })
    setBuscando(false)
    if (err) {
      setError('No pudimos consultar en este momento. Intenta de nuevo en unos minutos.')
      return
    }
    const fila = (data as Resultado[] | null)?.[0]
    if (!fila) setNoEncontrado(true)
    else setResultado(fila)
  }

  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-3 z-40 px-3 md:top-5">
        <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3 md:rounded-full md:px-6">
          <a href="#" className="font-display text-lg font-extrabold tracking-[0.3em]">DRAXEL</a>
          <a href="#" className="font-mono text-xs text-white/70 transition hover:text-white">← Volver al catálogo</a>
        </nav>
      </header>

      <main className="mx-auto max-w-2xl px-5 pb-20 pt-36 md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-widest text-cyan">Atención al cliente</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold md:text-4xl">Seguimiento de mi reclamo</h1>
        <p className="mt-4 text-sm leading-relaxed text-white/70">
          Ingresa el código que recibiste al registrar tu reclamo, con el formato REC-AAAAMMDD-XXXX.
        </p>

        <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <input
            required
            value={codigo}
            onChange={(e) => setCodigo(e.target.value.toUpperCase())}
            placeholder="REC-20261229-AB12"
            className="w-full rounded-xl border border-white/15 bg-transparent px-4 py-3 font-mono text-sm text-white outline-none placeholder:text-white/30 focus:border-white/50"
          />
          <button
            type="submit"
            disabled={buscando}
            className="rounded-xl bg-amber px-6 py-3 font-display text-xs font-extrabold uppercase tracking-widest text-obsidian transition hover:brightness-110 disabled:opacity-60"
          >
            {buscando ? 'Buscando…' : 'Consultar'}
          </button>
        </form>

        {error && <p role="alert" className="mt-6 text-sm text-red-300">{error}</p>}
        {noEncontrado && (
          <p role="status" className="mt-6 text-sm text-white/60">
            No encontramos un reclamo con ese código. Revisa que esté bien escrito.
          </p>
        )}

        {resultado && (
          <div role="status" className="glass mt-8 space-y-4 rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-sm text-amber">{resultado.codigo}</span>
              <span className="rounded-full border border-white/20 px-3 py-1 font-mono text-xs text-white/80">
                {ESTADO[resultado.estado]}
              </span>
            </div>
            <p className="text-sm text-white/70">
              Presentado el {fechaLarga(resultado.created_at)}. Respuesta antes del{' '}
              <span className="text-white">{fechaLarga(resultado.fecha_limite)}</span>.
            </p>
            {resultado.respuesta ? (
              <div className="border-t border-white/10 pt-4">
                <p className="font-mono text-[11px] uppercase tracking-widest text-white/50">Respuesta de DRAXEL</p>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/80">{resultado.respuesta}</p>
              </div>
            ) : (
              <p className="border-t border-white/10 pt-4 text-sm text-white/50">Todavía no hay una respuesta registrada.</p>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
