import { LEGAL_INFO } from '../lib/config'

interface Section {
  title: string
  body: string[]
}

/** Texto genérico: reemplazar por la política propia antes de publicar. */
const SECTIONS: Section[] = [
  {
    title: '1. Plazo para cambios',
    body: [
      'Puedes solicitar un cambio de talla o de producto dentro de los 30 días calendario contados desde la fecha en que recibiste tu pedido.',
      'El plazo se cuenta desde la entrega confirmada por el servicio de envío o desde el momento en que recoges tu pedido en tienda.',
    ],
  },
  {
    title: '2. Condiciones del producto',
    body: [
      'El producto debe estar sin uso, con todas sus etiquetas, en su empaque original y en buen estado.',
      'No aceptamos prendas con olor a perfume, humo o mascotas, ni con daños causados por el uso o el lavado.',
      'Los accesorios (gorras, lentes, billeteras y similares) deben devolverse completos y sin señales de uso.',
    ],
  },
  {
    title: '3. Cómo iniciar un cambio',
    body: [
      'Paso 1: escríbenos por WhatsApp al +51 935 466 580 o por correo a slizarraga883@gmail.com.',
      'Paso 2: indica tu número de pedido, el producto, la talla o variante que necesitas y el motivo del cambio. Si es posible, adjunta fotos.',
      'Paso 3: te confirmamos por el mismo medio si el cambio procede y cómo enviar el producto.',
      'Paso 4: al recibir el producto lo revisamos y, si cumple las condiciones, te enviamos la talla o el producto nuevo.',
    ],
  },
  {
    title: '4. Costos de envío',
    body: [
      'El costo del envío de la devolución lo asume el cliente, salvo que el producto llegue defectuoso o no corresponda al pedido.',
      'Si el error fue nuestro, cubrimos el envío de la devolución y del reemplazo.',
    ],
  },
  {
    title: '5. Productos defectuosos o incorrectos',
    body: [
      'Si recibes un producto dañado, defectuoso o distinto al que compraste, avísanos lo antes posible, idealmente dentro de las primeras 48 horas.',
      'Envíanos fotos del producto y del empaque. Lo resolveremos con un cambio o un reembolso, según prefieras y según disponibilidad.',
    ],
  },
  {
    title: '6. Reembolsos',
    body: [
      'Si no hay stock de la talla o del producto que necesitas, te ofrecemos un cambio por otro artículo o la devolución del monto pagado.',
      'Los reembolsos se realizan por el mismo medio de pago utilizado en la compra.',
    ],
  },
  {
    title: '7. Artículos no sujetos a cambio',
    body: [
      'No aceptamos cambios de productos personalizados o fabricados a pedido, ni de artículos marcados como liquidación final.',
      'Si un producto no es elegible, te lo indicaremos antes de que envíes la devolución.',
    ],
  },
  {
    title: '8. Dudas y reclamos',
    body: [
      'Si tienes un reclamo, puedes presentarlo en el Libro de Reclamaciones o escribirnos directamente. Te responderemos por el medio que indiques.',
    ],
  },
]

export function PoliticaCambios() {
  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-3 z-40 px-3 md:top-5">
        <nav className="glass mx-auto flex max-w-7xl items-center justify-between rounded-2xl px-5 py-3 md:rounded-full md:px-6">
          <a href="#" className="font-display text-lg font-extrabold tracking-[0.3em]">DRAXEL</a>
          <a href="#" className="font-mono text-xs text-white/70 transition hover:text-white">← Volver al catálogo</a>
        </nav>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-20 pt-36 md:px-8">
        <p className="font-mono text-[11px] uppercase tracking-widest text-cyan">Ayuda</p>
        <h1 className="mt-3 font-display text-3xl font-extrabold md:text-5xl">Cambios y devoluciones</h1>
        <p className="mt-5 text-base leading-relaxed text-white/70">
          Queremos que tu compra te quede bien. Aquí explicamos cómo funcionan los cambios, qué condiciones debe cumplir
          el producto y cómo te devolvemos tu dinero cuando corresponde.
        </p>

        <div className="mt-6 flex flex-wrap gap-3 font-mono text-xs">
          <span className="rounded-full border border-white/15 px-3 py-1.5 text-white/70">30 días calendario</span>
          <span className="rounded-full border border-white/15 px-3 py-1.5 text-white/70">Producto sin uso</span>
          <span className="rounded-full border border-white/15 px-3 py-1.5 text-white/70">Empaque original</span>
        </div>

        <div className="mt-12 space-y-10">
          {SECTIONS.map((s) => (
            <section key={s.title}>
              <h2 className="font-display text-xl font-extrabold">{s.title}</h2>
              <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-white/70">
                {s.body.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="glass mt-14 rounded-2xl p-6">
          <p className="font-display text-base font-extrabold">¿Necesitas ayuda con tu cambio?</p>
          <p className="mt-2 text-sm text-white/70">Escríbenos y te guiamos en el proceso.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <a
              href="https://wa.me/51935466580"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-amber px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-widest text-obsidian transition hover:brightness-110"
            >
              WhatsApp
            </a>
            <a
              href={`mailto:${LEGAL_INFO.email}`}
              className="rounded-xl border border-white/15 px-5 py-2.5 font-display text-xs font-extrabold uppercase tracking-widest transition hover:bg-white/5"
            >
              Correo
            </a>
          </div>
        </div>

        <p className="mt-10 font-mono text-[11px] text-white/35">Última actualización: 28 de diciembre de 2026.</p>
      </main>
    </div>
  )
}
