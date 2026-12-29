import { MEDIOS_PAGO, ZONAS_ENVIO } from '../data/envio'

const PREGUNTA = 'font-display text-sm font-bold'

/** Preguntas frecuentes de la ficha: envío, pagos y cambios. */
export function EnvioFaq() {
  return (
    <div className="divide-y divide-white/10 rounded-2xl border border-white/10">
      <details className="group p-4">
        <summary className={`${PREGUNTA} flex cursor-pointer list-none items-center justify-between`}>
          Envío y tiempos de entrega
          <span aria-hidden className="font-mono text-white/40 transition group-open:rotate-45">+</span>
        </summary>
        <ul className="mt-3 space-y-2 text-sm text-white/70">
          {ZONAS_ENVIO.map((z) => (
            <li key={z.zona} className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-3">
              <span>{z.zona}</span>
              <span className="font-mono text-xs text-amber sm:text-right">{z.costo}</span>
            </li>
          ))}
        </ul>
      </details>

      <details className="group p-4">
        <summary className={`${PREGUNTA} flex cursor-pointer list-none items-center justify-between`}>
          Medios de pago
          <span aria-hidden className="font-mono text-white/40 transition group-open:rotate-45">+</span>
        </summary>
        <div className="mt-3 space-y-2 text-sm text-white/70">
          <ul className="flex flex-wrap gap-2">
            {MEDIOS_PAGO.map((m) => (
              <li key={m} className="rounded-full border border-white/15 px-3 py-1 font-mono text-xs">
                {m}
              </li>
            ))}
          </ul>
          <p>Te indicamos los datos para pagar al confirmar tu pedido por WhatsApp.</p>
        </div>
      </details>

      <details className="group p-4">
        <summary className={`${PREGUNTA} flex cursor-pointer list-none items-center justify-between`}>
          Cambios y devoluciones
          <span aria-hidden className="font-mono text-white/40 transition group-open:rotate-45">+</span>
        </summary>
        <div className="mt-3 space-y-2 text-sm text-white/70">
          <p>Tienes 7 días calendario para solicitar un cambio.</p>
          <a href="#cambios" className="inline-block font-mono text-xs text-cyan underline-offset-4 hover:underline">
            Ver la política completa
          </a>
        </div>
      </details>
    </div>
  )
}
