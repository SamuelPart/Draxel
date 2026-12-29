import { useCallback, useEffect, useState, type FormEvent } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase, BUCKET_FOTOS } from '../lib/supabase'
import { fechaLarga } from '../lib/fechas'

type Estado = 'recibido' | 'en_revision' | 'resuelto'

interface Reclamo {
  id: string
  codigo: string
  created_at: string
  fecha_limite: string
  estado: Estado
  tipo: 'queja' | 'reclamo'
  nombre: string
  tipo_documento: string
  documento: string
  domicilio: string
  telefono: string
  whatsapp: string | null
  correo: string
  tipo_bien: string
  descripcion_bien: string
  monto: number | null
  fecha_compra: string | null
  detalle: string
  pedido: string
  fotos: string[]
  respuesta: string | null
  respondido_at: string | null
}

const ESTADOS: { id: Estado; label: string }[] = [
  { id: 'recibido', label: 'Recibido' },
  { id: 'en_revision', label: 'En revisión' },
  { id: 'resuelto', label: 'Resuelto' },
]

const campo = 'w-full rounded-xl border border-white/15 bg-transparent px-3 py-2 text-sm text-white outline-none focus:border-white/50'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setCargando(true)
    const { error: err } = await supabase.auth.signInWithPassword({ email, password })
    setCargando(false)
    if (err) setError('Correo o contraseña incorrectos.')
  }

  return (
    <form onSubmit={onSubmit} className="glass mx-auto mt-40 max-w-sm space-y-4 rounded-2xl p-6">
      <p className="font-display text-lg font-extrabold">Panel de reclamos</p>
      <input required type="email" placeholder="Correo" className={campo} value={email} onChange={(e) => setEmail(e.target.value)} />
      <input required type="password" placeholder="Contraseña" className={campo} value={password} onChange={(e) => setPassword(e.target.value)} />
      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
      <button type="submit" disabled={cargando} className="w-full rounded-xl bg-amber py-2.5 font-display text-xs font-extrabold uppercase tracking-widest text-obsidian disabled:opacity-60">
        {cargando ? 'Entrando…' : 'Entrar'}
      </button>
    </form>
  )
}

function Tarjeta({ r, onGuardado }: { r: Reclamo; onGuardado: () => void }) {
  const [abierto, setAbierto] = useState(false)
  const [estado, setEstado] = useState<Estado>(r.estado)
  const [respuesta, setRespuesta] = useState(r.respuesta ?? '')
  const [guardando, setGuardando] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)
  const [urls, setUrls] = useState<string[]>([])

  useEffect(() => {
    if (!abierto || r.fotos.length === 0) return
    Promise.all(r.fotos.map((p) => supabase.storage.from(BUCKET_FOTOS).createSignedUrl(p, 3600))).then((res) =>
      setUrls(res.map((x) => x.data?.signedUrl ?? '').filter(Boolean)),
    )
  }, [abierto, r.fotos])

  const guardar = async () => {
    setGuardando(true)
    setMsg(null)
    const { error } = await supabase
      .from('reclamos')
      .update({
        estado,
        respuesta: respuesta.trim() || null,
        respondido_at: respuesta.trim() ? new Date().toISOString() : null,
      })
      .eq('id', r.id)
    setGuardando(false)
    if (error) setMsg('No se pudo guardar. Revisa tu sesión.')
    else {
      setMsg('Guardado.')
      onGuardado()
    }
  }

  const textoRespuesta = `Hola ${r.nombre}, respecto a tu reclamo ${r.codigo}:\n\n${respuesta.trim()}`
  const wa = r.whatsapp ? `https://wa.me/${r.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(textoRespuesta)}` : null
  const mail = `mailto:${r.correo}?subject=${encodeURIComponent(`Respuesta a tu reclamo ${r.codigo}`)}&body=${encodeURIComponent(textoRespuesta)}`

  return (
    <article className="glass rounded-2xl p-5">
      <button type="button" onClick={() => setAbierto((v) => !v)} className="flex w-full flex-wrap items-center justify-between gap-3 text-left">
        <span className="font-mono text-sm text-amber">{r.codigo}</span>
        <span className="font-mono text-xs text-white/60">
          {r.tipo === 'queja' ? 'Queja' : 'Reclamo'} · {ESTADOS.find((e) => e.id === r.estado)?.label} · {fechaLarga(r.created_at)}
        </span>
      </button>

      {abierto && (
        <div className="mt-5 space-y-5 text-sm">
          <dl className="grid gap-2 md:grid-cols-2">
            <div><dt className="text-white/40">Nombre</dt><dd>{r.nombre}</dd></div>
            <div><dt className="text-white/40">Documento</dt><dd>{r.tipo_documento} {r.documento}</dd></div>
            <div><dt className="text-white/40">Correo</dt><dd>{r.correo}</dd></div>
            <div><dt className="text-white/40">Teléfono</dt><dd>{r.telefono}{r.whatsapp ? ` · WhatsApp ${r.whatsapp}` : ''}</dd></div>
            <div className="md:col-span-2"><dt className="text-white/40">Domicilio</dt><dd>{r.domicilio}</dd></div>
            <div className="md:col-span-2">
              <dt className="text-white/40">Bien</dt>
              <dd>{r.tipo_bien === 'producto' ? 'Producto' : 'Servicio'}: {r.descripcion_bien}{r.monto !== null ? ` · S/ ${r.monto}` : ''}{r.fecha_compra ? ` · comprado el ${r.fecha_compra}` : ''}</dd>
            </div>
            <div className="md:col-span-2"><dt className="text-white/40">Detalle</dt><dd className="whitespace-pre-line">{r.detalle}</dd></div>
            <div className="md:col-span-2"><dt className="text-white/40">Pedido del consumidor</dt><dd className="whitespace-pre-line">{r.pedido}</dd></div>
            <div className="md:col-span-2">
              <dt className="text-white/40">Fotos</dt>
              <dd>
                {r.fotos.length === 0 && 'Sin fotos'}
                <div className="mt-2 flex flex-wrap gap-2">
                  {urls.map((u, i) => (
                    <a key={u} href={u} target="_blank" rel="noopener noreferrer" className="text-cyan underline-offset-4 hover:underline">Foto {i + 1}</a>
                  ))}
                </div>
              </dd>
            </div>
            <div className="md:col-span-2 text-white/40">Responder antes del {fechaLarga(r.fecha_limite)}</div>
          </dl>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <label className="block">
              <span className="mb-1 block font-mono text-[11px] uppercase tracking-widest text-white/50">Estado</span>
              <select className={campo} value={estado} onChange={(e) => setEstado(e.target.value as Estado)}>
                {ESTADOS.map((s) => <option key={s.id} value={s.id} className="bg-obsidian">{s.label}</option>)}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-mono text-[11px] uppercase tracking-widest text-white/50">Respuesta al cliente</span>
              <textarea rows={4} className={campo} value={respuesta} onChange={(e) => setRespuesta(e.target.value)} />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={guardar} disabled={guardando} className="rounded-xl bg-amber px-5 py-2 font-display text-xs font-extrabold uppercase tracking-widest text-obsidian disabled:opacity-60">
                {guardando ? 'Guardando…' : 'Guardar'}
              </button>
              {respuesta.trim() && (
                <>
                  {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-white/20 px-4 py-2 font-mono text-xs hover:bg-white/5">Enviar por WhatsApp</a>}
                  <a href={mail} className="rounded-xl border border-white/20 px-4 py-2 font-mono text-xs hover:bg-white/5">Enviar por correo</a>
                </>
              )}
              {msg && <span className="font-mono text-xs text-white/60">{msg}</span>}
            </div>
          </div>
        </div>
      )}
    </article>
  )
}

export function AdminReclamos() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [reclamos, setReclamos] = useState<Reclamo[]>([])
  const [filtro, setFiltro] = useState<Estado | 'todos'>('todos')
  const [errorCarga, setErrorCarga] = useState<string | null>(null)

  const cargar = useCallback(async () => {
    setErrorCarga(null)
    const { data, error } = await supabase.from('reclamos').select('*').order('created_at', { ascending: false })
    if (error) {
      setErrorCarga('Tu cuenta no tiene acceso a los reclamos.')
      setReclamos([])
      return
    }
    setReclamos((data as Reclamo[]) ?? [])
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session) cargar()
  }, [session, cargar])

  if (session === undefined) return null
  if (!session) return <Login />

  const visibles = filtro === 'todos' ? reclamos : reclamos.filter((r) => r.estado === filtro)

  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-3 z-40 px-3 md:top-5">
        <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3 md:rounded-full md:px-6">
          <span className="font-display text-lg font-extrabold tracking-[0.3em]">DRAXEL · RECLAMOS</span>
          <button type="button" onClick={() => supabase.auth.signOut()} className="font-mono text-xs text-white/70 hover:text-white">Salir</button>
        </nav>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-5 pb-20 pt-36 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-extrabold">Reclamos ({visibles.length})</h1>
          <select className="rounded-xl border border-white/15 bg-obsidian px-3 py-2 font-mono text-xs" value={filtro} onChange={(e) => setFiltro(e.target.value as Estado | 'todos')}>
            <option value="todos">Todos</option>
            {ESTADOS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
        {errorCarga && <p role="alert" className="text-sm text-red-300">{errorCarga}</p>}
        {visibles.map((r) => (
          <Tarjeta key={r.id} r={r} onGuardado={cargar} />
        ))}
        {!errorCarga && visibles.length === 0 && <p className="text-sm text-white/50">No hay reclamos en esta vista.</p>}
      </main>
    </div>
  )
}
