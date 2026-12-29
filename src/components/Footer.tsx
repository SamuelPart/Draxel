import { LEGAL_INFO } from '../lib/config'
import { WhatsAppIcon } from './WhatsAppIcon'

const waLink = (tel: string) => `https://wa.me/${tel.replace(/\D/g, '')}`

function PhoneRow({ tel }: { tel: string }) {
  return (
    <a href={waLink(tel)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 transition hover:text-white">
      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
      {tel}
    </a>
  )
}

/** Pie con datos legales, política de cambios y contacto. */
export function Footer() {
  return (
    <footer className="border-t border-white/10 px-4 py-12 md:px-8">
      <div className="mx-auto grid max-w-7xl gap-8 text-sm text-white/60 md:grid-cols-3">
        <div className="space-y-2">
          <p className="font-display text-base font-extrabold tracking-[0.3em] text-white">DRAXEL</p>
          {LEGAL_INFO.razonSocial && <p>{LEGAL_INFO.razonSocial}</p>}
          {LEGAL_INFO.ruc && <p className="font-mono text-xs">RUC {LEGAL_INFO.ruc}</p>}
          {LEGAL_INFO.direccion && <p>{LEGAL_INFO.direccion}</p>}
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/40">Contacto</p>
          <p>{LEGAL_INFO.email}</p>
          <PhoneRow tel={LEGAL_INFO.telefono} />
          {LEGAL_INFO.telefonoSecundario && <PhoneRow tel={LEGAL_INFO.telefonoSecundario} />}
          <a href="#reclamaciones" className="inline-block text-cyan underline-offset-4 hover:underline">
            Libro de Reclamaciones
          </a>
          <a href="#seguimiento" className="inline-block text-cyan underline-offset-4 hover:underline">
            Seguimiento de mi reclamo
          </a>
        </div>

        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-widest text-white/40">Ayuda</p>
          <a href="#cambios" className="inline-block text-cyan underline-offset-4 hover:underline">
            Política de cambios y devoluciones →
          </a>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-7xl border-t border-white/10 pt-6 font-mono text-[11px] text-white/40">
        Precios en soles (PEN) · © {new Date().getFullYear()} DRAXEL
      </p>
    </footer>
  )
}
