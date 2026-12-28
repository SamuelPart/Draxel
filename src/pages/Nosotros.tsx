import { motion } from 'framer-motion'
import {
  ArrowRight,
  ShieldCheck,
  Zap,
  TrendingUp,
  Globe,
  Award,
  Users,
  CheckCircle
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'

export const Nosotros = () => {
  return (
    <div className="min-h-screen bg-gradient-to-b from-paper to-stone-50">
      <PageMeta
        title="Nosotros — DRAXEL"
        description="Conoce a DRAXEL: streetwear premium con propósito, diseñado en Perú y producido con estándares globales."
        path="/nosotros"
      />
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-30" />

        <div className="relative mx-auto max-w-7xl px-5 py-20 lg:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-accent/10 border border-accent/20 px-4 py-2">
              <Zap className="h-4 w-4 text-accent" />
              <span className="text-xs font-bold uppercase tracking-widest text-accent">Desde 2024</span>
            </div>

            <h1 className="font-display text-5xl font-bold text-ink sm:text-6xl lg:text-7xl">
              DRAXEL
            </h1>

            <p className="mt-6 max-w-2xl mx-auto text-lg text-stone-600">
              Streetwear premium con propósito. Cada prenda cuenta una historia de innovación,
              calidad y expresión personal.
            </p>

            <Link
              to="/tienda"
              className="mt-10 inline-flex items-center gap-2 rounded-xl bg-accent px-8 py-4 text-sm font-black uppercase tracking-widest text-white transition hover:opacity-90 hover:scale-105"
            >
              Explorar el catálogo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="border-y border-ink/5 bg-white/[0.02]">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">
                Nuestra misión
              </h2>
              <p className="mt-6 text-lg text-stone-600 leading-relaxed">
                Crear piezas que van más allá de la moda. Cada diseño DRAXEL es una declaración
                de identidad, diseñada en Perú y producida con estándares globales de calidad.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                { icon: ShieldCheck, label: 'Calidad premium', desc: 'Materiales seleccionados' },
                { icon: TrendingUp, label: 'Diseño único', desc: 'Creado en Perú' },
                { icon: Globe, label: 'Global reach', desc: 'Envíos al mundo' },
                { icon: Award, label: 'Garantía', desc: '12 meses de cobertura' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl bg-card p-6 ring-1 ring-line"
                >
                  <item.icon className="mb-3 h-8 w-8 text-accent" />
                  <h3 className="text-sm font-bold uppercase tracking-widest text-ink">
                    {item.label}
                  </h3>
                  <p className="mt-2 text-xs text-stone-500">{item.desc}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">
            Nuestros valores
          </h2>
          <p className="mt-4 text-stone-600">Lo que nos define</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Users,
              title: 'Comunidad',
              desc: 'Conectamos a amantes de la moda a través de cada colección. Tu voz importa.'
            },
            {
              icon: ShieldCheck,
              title: 'Integridad',
              desc: 'Transparencia en cada paso, desde la creación hasta la entrega.'
            },
            {
              icon: Zap,
              title: 'Innovación',
              desc: 'Siempre buscando lo nuevo, lo mejor y lo más auténtico.'
            }
          ].map((value, idx) => (
            <motion.div
              key={value.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="group rounded-2xl bg-card p-8 ring-1 ring-line transition hover:ring-accent/50 hover:shadow-md"
            >
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent/10 ring-1 ring-accent/20">
                <value.icon className="h-8 w-8 text-accent" />
              </div>

              <h3 className="mb-4 text-xl font-bold text-ink">{value.title}</h3>
              <p className="text-stone-600 leading-relaxed">{value.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="relative overflow-hidden bg-gradient-to-r from-accent/10 to-accent/10 py-20">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvc3ZnPg==')] opacity-40" />

        <div className="relative mx-auto max-w-7xl px-5">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {[
              { value: '500+', label: 'Clientes felices' },
              { value: '50+', label: 'Colecciones lanzadas' },
              { value: '25+', label: 'Países' },
              { value: '100%', label: 'Garantía' }
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <p className="font-display text-4xl font-bold text-ink sm:text-5xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-bold uppercase tracking-widest text-accent">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust */}
      <section className="mx-auto max-w-7xl px-5 py-24">
        <div className="text-center mb-16">
          <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">
            Por qué elegirnos
          </h2>
          <p className="mt-4 text-stone-600">Confianza garantizada</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { check: 'Pago seguro 256-bit SSL', icon: ShieldCheck },
            { check: 'Envío 24–48 horas', icon: Zap },
            { check: 'Devoluciones 30 días', icon: ArrowRight },
            { check: 'Soporte 24/7', icon: Users },
            { check: 'Productos originales', icon: CheckCircle },
            { check: 'Garantía extendida', icon: Award }
          ].map((item, idx) => (
            <motion.div
              key={item.check}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="flex items-center gap-3 rounded-xl bg-card p-5 ring-1 ring-line"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/10 ring-1 ring-accent/20">
                <CheckCircle className="h-3.5 w-3.5 text-accent" />
              </div>
              <span className="text-sm font-bold text-stone-700">{item.check}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-4xl px-5 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent to-accent p-12 text-center sm:p-16"
        >
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvc3ZnPg==')] opacity-20" />

          <div className="relative">
            <h2 className="font-display text-3xl font-bold text-ink sm:text-4xl">
              ¿Listo para unirte?
            </h2>
            <p className="mt-4 max-w-lg mx-auto text-ink/80">
              Únete a la comunidad DRAXEL y recibe acceso anticipado a piezas exclusivas.
            </p>

            <Link
              to="/tienda"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-paper px-8 py-4 text-sm font-black uppercase tracking-widest text-ink transition hover:opacity-90 hover:scale-105"
            >
              Comprar ahora
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-ink/5 py-12">
        <div className="mx-auto max-w-7xl px-5">
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-2">
              <Zap className="h-6 w-6 text-accent" />
              <span className="font-display text-2xl font-bold text-ink">DRAXEL</span>
            </div>

            <p className="text-sm text-stone-500">
              Streetwear premium desde Perú, para el mundo.
            </p>

            <div className="flex items-center gap-6 text-xs text-stone-500">
              <Link to="/terminos" className="transition hover:text-ink">Términos</Link>
              <Link to="/privacidad" className="transition hover:text-ink">Privacidad</Link>
              <Link to="/reclamaciones" className="flex items-center gap-1.5 text-stone-600 transition hover:text-ink">
                <span>Libro de Reclamaciones</span>
                <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-300">Perú</span>
              </Link>
            </div>

            <p className="text-xs text-stone-400">
              © 2024 DRAXEL. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
