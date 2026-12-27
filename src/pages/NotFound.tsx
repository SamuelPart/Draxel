import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, Store, Zap } from 'lucide-react'
import { PageMeta } from '../components/PageMeta'

export const NotFound: FC = () => (
  <div className="cyber-grid relative flex min-h-[70vh] items-center justify-center overflow-hidden px-5">
    <PageMeta
      title="Página no encontrada — DRAXEL"
      description="Este drop no existe o ya se fue. Vuelve al inicio o explora el catálogo de DRAXEL."
      noindex
    />
    {/* Glow de fondo */}
    <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-acid/10 blur-[120px]" />

    <div className="relative text-center">
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="font-display text-[9rem] font-bold leading-none text-transparent sm:text-[12rem]"
        style={{ WebkitTextStroke: '2px #26262e' }}
      >
        404
      </motion.p>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.15 }}
        className="mx-auto -mt-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-acid shadow-[0_0_50px_rgba(204,255,0,0.5)]"
      >
        <Zap className="h-6 w-6 text-ink" />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        className="mt-6 font-display text-2xl font-bold text-white"
      >
        Página no encontrada
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.5 }}
        className="mx-auto mt-2 max-w-md text-sm text-zinc-500"
      >
        Este drop no existe o ya se fue. Vuelve al inicio o explora el catálogo:
        siempre hay algo nuevo.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <Link
          to="/"
          className="flex items-center gap-2 rounded-xl bg-acid px-6 py-3 text-sm font-bold text-ink transition hover:opacity-90 active:scale-[0.98]"
        >
          <Home className="h-4 w-4" /> Volver al inicio
        </Link>
        <Link
          to="/tienda"
          className="flex items-center gap-2 rounded-xl bg-white/5 px-6 py-3 text-sm font-bold text-white ring-1 ring-line transition hover:ring-volt"
        >
          <Store className="h-4 w-4 text-volt" /> Ir al catálogo
        </Link>
      </motion.div>
    </div>
  </div>
)
