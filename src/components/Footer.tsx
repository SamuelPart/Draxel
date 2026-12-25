import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { Zap, Camera, AtSign, Play, CreditCard, Smartphone, Landmark, Banknote } from 'lucide-react'
import { CATEGORY_LABELS } from '../types'
import { CATEGORIES } from '../data/products'

export const Footer: FC = () => {
  return (
    <footer className="relative border-t border-line bg-panel">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-8 sm:grid-cols-2 md:gap-10 md:grid-cols-[2fr_1fr_1fr_1.5fr]">
          {/* Marca */}
          <div>
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-acid text-ink">
                <Zap className="h-5 w-5" fill="currentColor" />
              </span>
              <span className="font-display text-xl font-bold tracking-[0.2em] text-white">DRAXEL</span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-500">
              Tech, street y sneakers para la ciudad que nunca duerme. Drops nuevos cada semana,
              sin reabastes — cuando se va, se va.
            </p>
            <div className="mt-5 flex gap-2">
              {[Camera, AtSign, Play].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label="Red social"
                  className="grid h-9 w-9 place-items-center rounded-lg ring-1 ring-line text-zinc-400 transition hover:bg-acid hover:text-ink"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Categorías */}
          <nav aria-label="Categorías">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-volt">Categorías</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <Link to={`/tienda?cat=${c.id}`} className="text-zinc-400 transition hover:text-acid">
                    {CATEGORY_LABELS[c.id]}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/tienda" className="font-medium text-white transition hover:text-acid">
                  Ver todo
                </Link>
              </li>
            </ul>
          </nav>

          {/* Ayuda */}
          <nav aria-label="Ayuda">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-volt">Ayuda</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li><Link to="/nosotros" className="transition hover:text-acid">Nosotros</Link></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="transition hover:text-acid">Envíos</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="transition hover:text-acid">Devoluciones</a></li>
              <li><Link to="/terminos" className="transition hover:text-acid">Términos y Condiciones</Link></li>
              <li><Link to="/privacidad" className="transition hover:text-acid">Política de Privacidad</Link></li>
              <li><Link to="/cookies" className="transition hover:text-acid">Política de Cookies</Link></li>
              <li><Link to="/reclamaciones" className="flex items-center gap-2 transition hover:text-acid">
                Libro de Reclamaciones
                <span className="rounded-sm bg-white/10 px-1 py-0.5 text-[8px] font-black uppercase text-white">Perú</span>
              </Link></li>
              <li><a href="https://wa.me/51935466580" target="_blank" rel="noopener noreferrer" className="transition hover:text-acid">Contacto</a></li>
            </ul>
          </nav>

          {/* Boletín + pagos */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-volt">
              Alerta de drops
            </h3>
            <p className="mt-4 text-sm text-zinc-500">
              Únete a la lista y sé el primero en saber cuándo cae.
            </p>
            <form
              className="mt-3 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                const input = e.currentTarget.querySelector('input')
                if (input) input.value = ''
              }}
            >
              <input
                type="email"
                required
                placeholder="tu@correo.com"
                className="w-full rounded-lg bg-card px-3.5 py-2.5 text-sm text-white ring-1 ring-line outline-none transition placeholder:text-zinc-600 focus:ring-volt"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-volt px-4 py-2.5 text-sm font-bold text-ink transition hover:brightness-110"
              >
                Unirme
              </button>
            </form>
            <div className="mt-5 flex items-center gap-2 text-zinc-500">
              <span className="text-xs">Pagos:</span>
              <span className="grid h-7 w-7 place-items-center rounded-md ring-1 ring-line">
                <CreditCard className="h-3.5 w-3.5" />
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-md ring-1 ring-line">
                <Smartphone className="h-3.5 w-3.5" />
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-md ring-1 ring-line">
                <Banknote className="h-3.5 w-3.5" />
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-md ring-1 ring-line">
                <Landmark className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Draxel. Todos los derechos reservados.</p>
          <p>Hecho en la calle, para la calle.</p>
        </div>
      </div>
    </footer>
  )
}
