import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { Camera, AtSign, Play, CreditCard, Smartphone, Landmark, Banknote } from 'lucide-react'
import { Logo } from './Logo'
import { CATEGORY_LABELS } from '../types'
import { CATEGORIES } from '../data/products'

export const Footer: FC = () => {
  return (
    <footer className="relative border-t border-line bg-panel">
      <div className="mx-auto max-w-7xl px-5 py-14">
        <div className="grid gap-8 sm:grid-cols-2 md:gap-10 md:grid-cols-[2fr_1fr_1fr_1.5fr]">
          {/* Marca */}
          <div>
            <Logo />
            <p className="mt-3 font-display text-base italic text-stone-500">
              Piezas seleccionadas para vivir en la ciudad.
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-500">
              Selección curada de tecnología, moda y calzado.
              Piezas en edición limitada, sin excesos.
            </p>
            <div className="mt-5 flex gap-2">
              {[Camera, AtSign, Play].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  aria-label="Red social"
                  className="grid h-9 w-9 place-items-center rounded-lg ring-1 ring-line text-stone-600 transition hover:bg-accent hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Categorías */}
          <nav aria-label="Categorías">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-accent">Categorías</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CATEGORIES.map((c) => (
                <li key={c.id}>
                  <Link to={`/tienda?cat=${c.id}`} className="text-stone-600 transition hover:text-accent">
                    {CATEGORY_LABELS[c.id]}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/tienda" className="font-medium text-ink transition hover:text-accent">
                  Ver todo
                </Link>
              </li>
            </ul>
          </nav>

          {/* Ayuda */}
          <nav aria-label="Ayuda">
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-accent">Ayuda</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-600">
              <li><Link to="/nosotros" className="transition hover:text-accent">Nosotros</Link></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="transition hover:text-accent">Envíos</a></li>
              <li><a href="#" onClick={(e) => e.preventDefault()} className="transition hover:text-accent">Devoluciones</a></li>
              <li><Link to="/terminos" className="transition hover:text-accent">Términos y Condiciones</Link></li>
              <li><Link to="/privacidad" className="transition hover:text-accent">Política de Privacidad</Link></li>
              <li><Link to="/cookies" className="transition hover:text-accent">Política de Cookies</Link></li>
              <li><Link to="/reclamaciones" className="flex items-center gap-2 transition hover:text-accent">
                Libro de Reclamaciones
                <span className="rounded-sm bg-accent-soft px-1 py-0.5 text-[8px] font-black uppercase text-ink">Perú</span>
              </Link></li>
              <li><a href="https://wa.me/51935466580" target="_blank" rel="noopener noreferrer" className="transition hover:text-accent">Contacto</a></li>
            </ul>
          </nav>

          {/* Boletín + pagos */}
          <div>
            <h3 className="font-display text-xs font-bold uppercase tracking-widest text-accent">
              Novedades exclusivas
            </h3>
            <p className="mt-4 text-sm text-stone-500">
              Recibe primero las nuevas colecciones y lanzamientos.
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
                className="w-full rounded-lg bg-card px-3.5 py-2.5 text-sm text-ink ring-1 ring-line outline-none transition placeholder:text-stone-400 focus:ring-accent"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-white transition hover:brightness-110"
              >
                Unirme
              </button>
            </form>
            <div className="mt-5 flex items-center gap-2 text-stone-500">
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

        <div className="mt-12 flex flex-col gap-2 border-t border-line pt-6 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Draxel. Todos los derechos reservados.</p>
          <p>Hecho en Perú.</p>
        </div>
      </div>
    </footer>
  )
}
