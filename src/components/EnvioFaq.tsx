import { COSTO_ENVIO, ZONAS_ENVIO } from '../data/envio'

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
        <div className="mt-3 space-y-3 text-sm text-white/70">
          <p>{COSTO_ENVIO ?? 'Te confirmamos el costo de envío por WhatsApp según tu zona.'}</p>
          <ul className="space-y-1.5 font-mono text-xs">
            {ZONAS_ENVIO.map((z) => (
              <li key={z.zona} className="flex justify-between gap-3">
                <span className="text-white/50">{z.zona}</span>
                <span>{z.plazo ?? 'Te lo confirmamos por WhatsApp'}</span>
              </li>
            ))}
          </ul>
        </div>
      </details>

      <details className="group p-4">
        <summary className={`${PREGUNTA} flex cursor-pointer list-none items-center justify-between`}>
          Medios de pago
          <span aria-hidden className="font-mono text-white/40 transition group-open:rotate-45">+</span>
        </summary>
        <p className="mt-3 text-sm text-white/70">Te indicamos los medios de pago por WhatsApp al confirmar tu pedido.</p>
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
