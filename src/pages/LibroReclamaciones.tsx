import { useState, type FormEvent, type ReactNode } from 'react'
import { LEGAL_INFO } from '../lib/config'

type Tipo = 'queja' | 'reclamo'
type TipoBien = 'producto' | 'servicio'

interface FormState {
  nombre: string
  tipoDocumento: string
  documento: string
  domicilio: string
  telefono: string
  whatsapp: string
  correo: string
  tipoBien: TipoBien
  descripcionBien: string
  monto: string
  fechaCompra: string
  tipo: Tipo
  detalle: string
  pedido: string
  veraz: boolean
}

const INICIAL: FormState = {
  nombre: '',
  tipoDocumento: 'DNI',
  documento: '',
  domicilio: '',
  telefono: '',
  whatsapp: '',
  correo: '',
  tipoBien: 'producto',
  descripcionBien: '',
  monto: '',
  fechaCompra: '',
  tipo: 'reclamo',
  detalle: '',
  pedido: '',
  veraz: false,
}

const input =
  'w-full rounded-xl border border-white/15 bg-transparent px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/50'
const label = 'mb-1.5 block font-mono text-[11px] uppercase tracking-widest text-white/50'

function Campo({ text, children }: { text: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className={label}>{text}</span>
      {children}
    </label>
  )
}

function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="font-display text-base font-extrabold">{titulo}</h2>
      <div className="grid gap-4 md:grid-cols-2">{children}</div>
    </section>
  )
}

/** Plazo de respuesta: 30 días calendario desde el envío. */
const PLAZO_DIAS = 30

function fechaLimite(desde: Date): string {
  const d = new Date(desde)
  d.setDate(d.getDate() + PLAZO_DIAS)
  return d.toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Código de registro: REC-AAAAMMDD-XXXX. */
function codigo(): string {
  const d = new Date()
  const f = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
  const r = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `REC-${f}-${r}`
}

export function LibroReclamaciones() {
  const [f, setF] = useState<FormState>(INICIAL)
  const [enviado, setEnviado] = useState<{ codigo: string; limite: string } | null>(null)

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => setF((s) => ({ ...s, [k]: v }))

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const cod = codigo()
    const limite = fechaLimite(new Date())
    const cuerpo = [
      `Código de registro: ${cod}`,
      `Respuesta antes del: ${limite}`,
      '',
      'IDENTIFICACIÓN DEL CONSUMIDOR',
      `Nombre: ${f.nombre}`,
      `Documento: ${f.tipoDocumento} ${f.documento}`,
      `Domicilio: ${f.domicilio}`,
      `Teléfono: ${f.telefono}`,
      `WhatsApp para responder: ${f.whatsapp || 'no indicado'}`,
      `Correo: ${f.correo}`,
      '',
      'IDENTIFICACIÓN DEL BIEN CONTRATADO',
      `Tipo: ${f.tipoBien === 'producto' ? 'Producto' : 'Servicio'}`,
      `Descripción: ${f.descripcionBien}`,
      `Monto: S/ ${f.monto}`,
      `Fecha de compra: ${f.fechaCompra}`,
      '',
      'DETALLE DEL RECLAMO',
      `Tipo: ${f.tipo === 'queja' ? 'Queja' : 'Reclamo'}`,
      `Detalle: ${f.detalle}`,
      `Pedido del consumidor: ${f.pedido}`,
    ].join('\n')
    const asunto = `Libro de Reclamaciones ${cod}`
    window.location.href = `mailto:${LEGAL_INFO.email}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`
    setEnviado({ codigo: cod, limite })
    setF(INICIAL)
  }

  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-3 z-40 px-3 md:top-5">
        <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3 md:rounded-full md:px-6">
          <a href="#" className="font-display text-lg font-extrabold tracking-[0.3em]">DRAXEL</a>
          <a href="#" className="font-mono text-xs text-white/70 transition hover:text-white">← Volver al catálogo</a>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-20 pt-36 md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-widest text-cyan">Atención al cliente</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold md:text-5xl">Libro de Reclamaciones</h1>
        <p className="mt-5 text-base leading-relaxed text-white/70">
          Tus quejas y reclamos nos ayudan a mejorar. Completa el formulario y te responderemos en un plazo máximo de
          30 días calendario.
        </p>

        {enviado && (
          <div role="status" className="glass mt-8 rounded-2xl p-5">
            <p className="font-display text-base font-extrabold">Reclamo registrado</p>
            <p className="mt-2 text-sm text-white/70">
              Tu código es <span className="font-mono text-amber">{enviado.codigo}</span>. Te responderemos antes del{' '}
              <span className="text-white">{enviado.limite}</span>. Se abrió tu correo con el detalle: revisa que el envío
              esté completo y guarda una copia.
            </p>
          </div>
        )}

        <form onSubmit={onSubmit} className="mt-12 space-y-12">
          <Seccion titulo="1. Identificación del consumidor">
            <div className="md:col-span-2">
              <Campo text="Nombre completo">
                <input required className={input} value={f.nombre} onChange={(e) => set('nombre', e.target.value)} />
              </Campo>
            </div>
            <Campo text="Tipo de documento">
              <select className={input} value={f.tipoDocumento} onChange={(e) => set('tipoDocumento', e.target.value)}>
                <option className="bg-obsidian">DNI</option>
                <option className="bg-obsidian">Carné de extranjería</option>
                <option className="bg-obsidian">Pasaporte</option>
              </select>
            </Campo>
            <Campo text="Número de documento">
              <input required className={input} value={f.documento} onChange={(e) => set('documento', e.target.value)} />
            </Campo>
            <div className="md:col-span-2">
              <Campo text="Domicilio">
                <input required className={input} value={f.domicilio} onChange={(e) => set('domicilio', e.target.value)} />
              </Campo>
            </div>
            <Campo text="Teléfono">
              <input required type="tel" className={input} value={f.telefono} onChange={(e) => set('telefono', e.target.value)} />
            </Campo>
            <Campo text="Correo">
              <input required type="email" className={input} value={f.correo} onChange={(e) => set('correo', e.target.value)} />
            </Campo>
            <div className="md:col-span-2">
              <Campo text="WhatsApp para responderte (opcional)">
                <input
                  type="tel"
                  placeholder="+51 9XX XXX XXX"
                  className={input}
                  value={f.whatsapp}
                  onChange={(e) => set('whatsapp', e.target.value)}
                />
              </Campo>
            </div>
          </Seccion>

          <Seccion titulo="2. Identificación del bien contratado">
            <Campo text="Tipo">
              <select className={input} value={f.tipoBien} onChange={(e) => set('tipoBien', e.target.value as TipoBien)}>
                <option value="producto" className="bg-obsidian">Producto</option>
                <option value="servicio" className="bg-obsidian">Servicio</option>
              </select>
            </Campo>
            <Campo text="Fecha de compra">
              <input required type="date" className={input} value={f.fechaCompra} onChange={(e) => set('fechaCompra', e.target.value)} />
            </Campo>
            <div className="md:col-span-2">
              <Campo text="Descripción del producto o servicio">
                <input required className={input} value={f.descripcionBien} onChange={(e) => set('descripcionBien', e.target.value)} />
              </Campo>
            </div>
            <Campo text="Monto (S/)">
              <input required inputMode="decimal" className={input} value={f.monto} onChange={(e) => set('monto', e.target.value)} />
            </Campo>
          </Seccion>

          <Seccion titulo="3. Detalle del reclamo">
            <Campo text="Tipo">
              <select className={input} value={f.tipo} onChange={(e) => set('tipo', e.target.value as Tipo)}>
                <option value="reclamo" className="bg-obsidian">Reclamo: disconformidad con el producto o servicio</option>
                <option value="queja" className="bg-obsidian">Queja: malestar o insatisfacción en la atención</option>
              </select>
            </Campo>
            <div className="md:col-span-2">
              <Campo text="Detalle">
                <textarea required rows={4} className={input} value={f.detalle} onChange={(e) => set('detalle', e.target.value)} />
              </Campo>
            </div>
            <div className="md:col-span-2">
              <Campo text="Pedido del consumidor">
                <textarea required rows={3} className={input} value={f.pedido} onChange={(e) => set('pedido', e.target.value)} />
              </Campo>
            </div>
          </Seccion>

          <label className="flex items-start gap-3 text-sm text-white/70">
            <input
              required
              type="checkbox"
              checked={f.veraz}
              onChange={(e) => set('veraz', e.target.checked)}
              className="mt-1 accent-amber"
            />
            Declaro que la información es veraz y acepto que se use para atender mi reclamo.
          </label>

          <button
            type="submit"
            className="w-full rounded-xl bg-amber py-3.5 font-display text-sm font-extrabold uppercase tracking-widest text-obsidian transition hover:brightness-110"
          >
            Enviar reclamo
          </button>
        </form>
      </main>
    </div>
  )
}
