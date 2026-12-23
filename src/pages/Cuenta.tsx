import { useEffect, useState } from 'react'
import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, UserPlus, Package, LogOut, LoaderCircle, ShieldCheck, CircleAlert } from 'lucide-react'
import { useAuthStore } from '../store/auth'

type Tab = 'login' | 'registro'

/** Página de cuenta: iniciar sesión / crear cuenta, o panel del usuario cuando hay sesión. */
export const Cuenta: FC = () => {
  const { token, user, error, register, login, logout, validateSession, clearError } = useAuthStore()
  const [tab, setTab] = useState<Tab>('login')
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)

  // Al cargar, valida el token guardado para restaurar la sesión (o limpiarla si expiró).
  useEffect(() => {
    void validateSession()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const inputCls =
    'w-full rounded-xl bg-ink/60 ring-1 ring-line px-4 py-3 text-sm font-medium text-white placeholder:text-zinc-600 outline-none focus:ring-acid/60 transition'

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password || busy) return
    setBusy(true)
    await login(email, password)
    setBusy(false)
  }

  const submitRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre || !email || password.length < 6 || busy) return
    setBusy(true)
    await register(nombre, email, password)
    setBusy(false)
  }

  // --- Vista: sesión activa ---
  if (user) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 lg:pb-24">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="rounded-2xl bg-card ring-1 ring-line overflow-hidden">
            <div className="p-5 border-b border-white/5">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-acid text-ink text-xl font-black">
                  {user.nombre.trim().charAt(0).toUpperCase() || 'U'}
                </span>
                <div className="min-w-0">
                  <h1 className="font-display text-lg font-bold text-white truncate">{user.nombre}</h1>
                  <p className="text-sm text-zinc-400 truncate">{user.email}</p>
                </div>
                <span className="ml-auto flex items-center gap-1.5 rounded-full bg-green-900/30 border border-green-500/40 px-2.5 py-1 text-[11px] font-bold text-green-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Sesión activa
                </span>
              </div>
            </div>

            <div className="p-5 grid gap-3">
              <Link
                to="/mis-pedidos"
                className="flex items-center gap-3 rounded-xl bg-white/5 ring-1 ring-line px-4 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-acid text-ink">
                  <Package className="h-4.5 w-4.5" />
                </span>
                Ver mis pedidos
                <span className="ml-auto text-xs text-zinc-500">
                  {new Date().toLocaleDateString('es-PE')}
                </span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-900/30 ring-1 border-red-500/40 px-4 py-3.5 text-sm font-bold text-red-300 transition hover:bg-red-900/50"
              >
                <LogOut className="h-4 w-4" />
                Cerrar sesión
              </button>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Tus pedidos se guardan en tu cuenta: verás su estado real en «Mis pedidos» y en el seguimiento en vivo.
                Si tienes dudas, escríbenos por WhatsApp desde cualquier pantalla.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    )
  }

  // --- Vista: sin sesión (login / registro) ---
  return (
    <div className="mx-auto max-w-md px-5 pb-24 pt-28 lg:pb-24">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="font-display text-2xl font-bold text-white text-center">Mi cuenta</h1>
        <p className="mt-2 text-center text-sm text-zinc-400">
          Inicia sesión o crea tu cuenta para seguir el estado real de tus pedidos.
        </p>

        <div className="mt-6 rounded-2xl bg-card ring-1 ring-line overflow-hidden">
          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-white/5">
            <button
              type="button"
              onClick={() => {
                setTab('login')
                clearError()
              }}
              className={`flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-bold transition ${
                tab === 'login' ? 'text-acid bg-acid/10' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <LogIn className="h-4 w-4" /> Ingresar
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('registro')
                clearError()
              }}
              className={`flex items-center justify-center gap-2 px-4 py-3.5 text-sm font-bold transition ${
                tab === 'registro' ? 'text-acid bg-acid/10' : 'text-zinc-500 hover:text-zinc-300'
              }`}
            >
              <UserPlus className="h-4 w-4" /> Crear cuenta
            </button>
          </div>

          <div className="p-5">
            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-900/30 border border-red-500/40 text-red-200 text-sm flex items-center gap-2">
                <CircleAlert className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {tab === 'login' ? (
              <form onSubmit={submitLogin} className="grid gap-4">
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="Tu correo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder="Contraseña"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="submit"
                  disabled={busy || !email || !password}
                  className="flex items-center justify-center gap-2 rounded-xl bg-acid px-5 py-3.5 text-sm font-black uppercase tracking-widest text-ink transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                  Ingresar
                </button>
              </form>
            ) : (
              <form onSubmit={submitRegister} className="grid gap-4">
                <input
                  type="text"
                  autoComplete="name"
                  placeholder="Tu nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className={inputCls}
                />
                <input
                  type="email"
                  autoComplete="email"
                  placeholder="Tu correo"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputCls}
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder="Contraseña (mínimo 6 caracteres)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="submit"
                  disabled={busy || !nombre || !email || password.length < 6}
                  className="flex items-center justify-center gap-2 rounded-xl bg-acid px-5 py-3.5 text-sm font-black uppercase tracking-widest text-ink transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                  Crear mi cuenta
                </button>
              </form>
            )}

            {token === null && !user && (
              <p className="mt-4 text-center text-xs text-zinc-600">
                ¿Acabaste de pedir sin cuenta? Crea una con el mismo correo del pedido y podrás ver su estado real.
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  )
}
