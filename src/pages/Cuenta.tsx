import { useEffect, useState } from 'react'
import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LogIn, UserPlus, Package, LogOut, LoaderCircle, ShieldCheck, CircleAlert,
  KeyRound, KeySquare, Trash2, CheckCircle2, Hourglass, Lock,
} from 'lucide-react'
import { useAuthStore } from '../store/auth'
import { ADMIN_API_BASE } from '../lib/config'
import { PageMeta } from '../components/PageMeta'

type Tab = 'login' | 'registro' | 'recuperar'

/** Estado de solicitud de eliminación de la cuenta. */
type DelState =
  | { status: 'loading' }
  | { status: 'none' }
  | { status: 'pending'; requested_at: string | null }

/** Página de cuenta: iniciar sesión / crear cuenta / recuperar contraseña, o panel del usuario. */
export const Cuenta: FC = () => {
  const {
    token, user, error, register, login, logout, validateSession, clearError,
    changePassword, redeemPasswordReset, requestAccountDeletion,
  } = useAuthStore()
  const [tab, setTab] = useState<Tab>('login')
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [aceptaTerminos, setAceptaTerminos] = useState(false)
  const [aceptaPrivacidad, setAceptaPrivacidad] = useState(false)
  const [aceptaCookies, setAceptaCookies] = useState(false)
  const [busy, setBusy] = useState(false)

  // Recuperación de contraseña (código emitido por admin, válido 24 h)
  const [code, setCode] = useState('')
  const [resetErr, setResetErr] = useState<string | null>(null)
  const [resetOk, setResetOk] = useState(false)

  // Cambio de contraseña propio (vista con sesión)
  const [curPass, setCurPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [passMsg, setPassMsg] = useState<string | null>(null)
  const [passOk, setPassOk] = useState(false)

  // Solicitud de eliminación de cuenta
  const [delReason, setDelReason] = useState('')
  const [delBusy, setDelBusy] = useState(false)
  const [delMsg, setDelMsg] = useState<string | null>(null)
  const [del, setDel] = useState<DelState>({ status: 'loading' })

  // Al cargar, valida el token guardado para restaurar la sesión (o limpiarla si expiró).
  useEffect(() => {
    void validateSession()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Estado de la solicitud de eliminación pendiente (solo si hay sesión).
  useEffect(() => {
    if (!token || !user) return
    let alive = true
    fetch(`${ADMIN_API_BASE}/api/account/deletion-request`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : { pending: false }))
      .then((d) => {
        if (alive) setDel(d?.pending ? { status: 'pending', requested_at: d.requested_at } : { status: 'none' })
      })
      .catch(() => alive && setDel({ status: 'none' }))
    return () => { alive = false }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, user])

  const inputCls =
    'w-full rounded-xl bg-paper/60 ring-1 ring-line px-4 py-3 text-sm font-medium text-ink placeholder:text-stone-400 outline-none focus:ring-accent/60 transition'

  const submitLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password || busy) return
    setBusy(true)
    await login(email, password)
    setBusy(false)
  }

  const submitRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nombre || !email || password.length < 6 || !aceptaTerminos || !aceptaPrivacidad || !aceptaCookies || busy) return
    setBusy(true)
    await register(nombre, email, password)
    setBusy(false)
  }

  const submitRecover = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !code.trim() || password.length < 6 || busy) return
    setBusy(true)
    setResetOk(false)
    const err = await redeemPasswordReset(email, code.trim(), password)
    setBusy(false)
    if (err) {
      setResetErr(err)
    } else {
      // Código canjeado: la contraseña ya cambió y todas las sesiones se cerraron.
      setResetErr(null)
      setResetOk(true)
      setPassword('')
      setCode('')
      setTab('login')
    }
  }

  const submitChangePass = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!curPass || newPass.length < 6 || busy) return
    setBusy(true)
    setPassOk(false)
    const err = await changePassword(curPass, newPass)
    setBusy(false)
    if (err) {
      setPassMsg(err)
    } else {
      setPassMsg('Contraseña actualizada. Tus otras sesiones se cerraron.')
      setPassOk(true)
      setCurPass('')
      setNewPass('')
    }
  }

  const submitDelete = async () => {
    if (delBusy || del.status === 'pending') return
    if (!confirm('¿Solicitar la eliminación de tu cuenta? Los administradores aprobarán la solicitud y tus pedidos se conservarán sin tu cuenta. ¿Continuar?')) return
    setDelBusy(true)
    setDelMsg(null)
    const err = await requestAccountDeletion(delReason.trim())
    setDelBusy(false)
    if (err) {
      setDelMsg(err)
    } else {
      setDel({ status: 'pending', requested_at: new Date().toISOString() })
      setDelReason('')
      setDelMsg(null)
    }
  }

  // --- Vista: sesión activa ---
  if (user) {
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 lg:pb-24">
        <PageMeta
          title="Mi cuenta — DRAXEL"
          description="Gestiona tu cuenta DRAXEL: inicia sesión, crea una o cambia tu contraseña."
          path="/cuenta"
          noindex
        />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="rounded-2xl bg-card ring-1 ring-line overflow-hidden">
            <div className="p-5 border-b border-ink/5">
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-white text-xl font-black">
                  {user.nombre.trim().charAt(0).toUpperCase() || 'U'}
                </span>
                <div className="min-w-0">
                  <h1 className="font-display text-lg font-bold text-ink truncate">{user.nombre}</h1>
                  <p className="text-sm text-stone-600 truncate">{user.email}</p>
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
                className="flex items-center gap-3 rounded-xl bg-ink/5 ring-1 ring-line px-4 py-3.5 text-sm font-bold text-ink transition hover:bg-accent-soft"
              >
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white">
                  <Package className="h-4.5 w-4.5" />
                </span>
                Ver mis pedidos
                <span className="ml-auto text-xs text-stone-500">
                  {new Date().toLocaleDateString('es-PE')}
                </span>
              </Link>

              {/* Cambiar contraseña */}
              <div className="rounded-xl bg-ink/5 ring-1 ring-line p-4">
                <div className="flex items-center gap-2 mb-3">
                  <KeyRound className="h-4 w-4 text-accent" />
                  <h2 className="text-sm font-bold text-ink">Cambiar contraseña</h2>
                </div>
                {passOk ? (
                  <p className="text-xs text-green-300 flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4" /> {passMsg}
                  </p>
                ) : (
                  <form onSubmit={submitChangePass} className="grid gap-3">
                    <input
                      type="password"
                      autoComplete="current-password"
                      placeholder="Contraseña actual"
                      value={curPass}
                      onChange={(e) => setCurPass(e.target.value)}
                      className="w-full rounded-xl bg-paper/60 ring-1 ring-line px-4 py-2.5 text-sm font-medium text-ink placeholder:text-stone-400 outline-none focus:ring-accent/60 transition"
                    />
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder="Nueva contraseña (mínimo 6 caracteres)"
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      className="w-full rounded-xl bg-paper/60 ring-1 ring-line px-4 py-2.5 text-sm font-medium text-ink placeholder:text-stone-400 outline-none focus:ring-accent/60 transition"
                    />
                    {passMsg && !passOk && (
                      <p className="text-xs text-red-300 flex items-center gap-1.5">
                        <CircleAlert className="h-4 w-4 flex-shrink-0" /> {passMsg}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={busy || !curPass || newPass.length < 6}
                      className="flex items-center justify-center gap-2 rounded-xl bg-accent-soft ring-1 ring-line px-4 py-2.5 text-xs font-black uppercase tracking-widest text-ink transition hover:bg-paper/20 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {busy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <KeySquare className="h-3.5 w-3.5" />}
                      Actualizar
                    </button>
                  </form>
                )}
              </div>

              {/* Eliminar cuenta */}
              <div className="rounded-xl bg-red-950/30 ring-1 ring-red-500/20 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Trash2 className="h-4 w-4 text-red-300" />
                  <h2 className="text-sm font-bold text-red-200">Eliminar mi cuenta</h2>
                </div>
                {del.status === 'pending' ? (
                  <p className="text-xs text-amber-300 flex items-center gap-1.5">
                    <Hourglass className="h-4 w-4 flex-shrink-0" />
                    Solicitud en espera de aprobación del administrador
                    {del.requested_at ? ` (solicitada el ${new Date(del.requested_at).toLocaleDateString('es-PE')})` : ''}.
                  </p>
                ) : (
                  <div className="grid gap-3">
                    <p className="text-xs text-stone-600 leading-relaxed">
                      Al solicitarla, un administrador revisará y eliminará tu cuenta definitivamente.
                      Tus pedidos se conservarán sin tu cuenta.
                    </p>
                    <textarea
                      rows={2}
                      placeholder="Motivo (opcional)"
                      value={delReason}
                      onChange={(e) => setDelReason(e.target.value)}
                      className="w-full rounded-xl bg-paper/60 ring-1 ring-line px-4 py-2.5 text-sm font-medium text-ink placeholder:text-stone-400 outline-none focus:ring-accent/60 transition resize-none"
                    />
                    {delMsg && (
                      <p className="text-xs text-red-300 flex items-center gap-1.5">
                        <CircleAlert className="h-4 w-4 flex-shrink-0" /> {delMsg}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={submitDelete}
                      disabled={delBusy}
                      className="flex items-center justify-center gap-2 rounded-xl bg-red-900/40 ring-1 border-red-500/40 px-4 py-2.5 text-xs font-black uppercase tracking-widest text-red-200 transition hover:bg-red-900/60 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {delBusy ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      Solicitar eliminación
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={logout}
                className="flex items-center justify-center gap-2 rounded-xl bg-ink/5 ring-1 ring-line px-4 py-3.5 text-sm font-bold text-ink transition hover:bg-accent-soft"
              >
                <LogOut className="h-4 w-4" />
                Cerrar sesión
              </button>
              <p className="text-xs text-stone-500 leading-relaxed">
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
      <PageMeta
        title="Mi cuenta — DRAXEL"
        description="Gestiona tu cuenta DRAXEL: inicia sesión, crea una o cambia tu contraseña."
        path="/cuenta"
        noindex
      />
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <h1 className="font-display text-2xl font-bold text-ink text-center">Mi cuenta</h1>
        <p className="mt-2 text-center text-sm text-stone-600">
          Inicia sesión o crea tu cuenta para seguir el estado real de tus pedidos.
        </p>

        <div className="mt-6 rounded-2xl bg-card ring-1 ring-line overflow-hidden">
          {/* Security Badge */}
          <div className="flex items-center justify-between gap-4 p-5 border-b border-ink/5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 ring-1 ring-green-500/20">
                <ShieldCheck className="h-5 w-5 text-green-500" />
              </div>
              <div>
                <p className="text-sm font-bold text-ink">Sesión segura</p>
                <p className="text-xs text-stone-500">Conexión SSL cifrada</p>
              </div>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent/10 ring-1 ring-accent/20">
              <Lock className="h-5 w-5 text-accent" />
            </div>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-3 border-b border-ink/5">
            <button
              type="button"
              onClick={() => {
                setTab('login')
                clearError()
              }}
              className={`flex items-center justify-center gap-1.5 px-2 py-3.5 text-[13px] font-bold transition ${
                tab === 'login' ? 'text-accent bg-accent/10' : 'text-stone-500 hover:text-stone-700'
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
              className={`flex items-center justify-center gap-1.5 px-2 py-3.5 text-[13px] font-bold transition ${
                tab === 'registro' ? 'text-accent bg-accent/10' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <UserPlus className="h-4 w-4" /> Crear cuenta
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('recuperar')
                clearError()
                setResetErr(null)
                setResetOk(false)
              }}
              className={`flex items-center justify-center gap-1.5 px-2 py-3.5 text-[13px] font-bold transition ${
                tab === 'recuperar' ? 'text-accent bg-accent/10' : 'text-stone-500 hover:text-stone-700'
              }`}
            >
              <KeyRound className="h-4 w-4" /> Recuperar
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
                  className="flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-black uppercase tracking-widest text-white transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
                  Ingresar
                </button>
              </form>
            ) : tab === 'recuperar' ? (
              <div className="grid gap-4">
                {resetOk ? (
                  <div className="flex items-center gap-2 p-3 rounded-xl bg-green-900/30 border border-green-500/40 text-green-200 text-sm">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                    <span>Contraseña actualizada. Inicia sesión con tu nueva contraseña.</span>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-stone-500 leading-relaxed">
                      Si olvidaste tu contraseña, pide a nuestros administradores un código de 6 dígitos
                      (por WhatsApp o en tienda, indicando tu correo) y canjéalo aquí junto con tu nueva
                      contraseña. El código es válido por 24 h.
                    </p>
                    <input
                      type="email"
                      autoComplete="email"
                      placeholder="Tu correo"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={inputCls}
                    />
                    <input
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      placeholder="Código de 6 dígitos"
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                      className={inputCls}
                    />
                    <input
                      type="password"
                      autoComplete="new-password"
                      placeholder="Nueva contraseña (mínimo 6 caracteres)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={inputCls}
                    />
                    {resetErr && (
                      <div className="flex items-center gap-2 p-3 rounded-xl bg-red-900/30 border border-red-500/40 text-red-200 text-sm">
                        <CircleAlert className="h-4 w-4 flex-shrink-0" />
                        <span>{resetErr}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={submitRecover}
                      disabled={busy || !email || code.length !== 6 || password.length < 6}
                      className="flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-black uppercase tracking-widest text-white transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <KeySquare className="h-4 w-4" />}
                      Restablecer contraseña
                    </button>
                  </>
                )}
              </div>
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
                <div className="grid gap-2.5 pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={aceptaTerminos}
                      onChange={(e) => setAceptaTerminos(e.target.checked)}
                      className="mt-0.5 h-4 w-4 flex-shrink-0 accent-accent"
                      required
                    />
                    <span className="text-xs text-stone-600 leading-relaxed">
                      He leído y acepto los{' '}
                      <Link to="/terminos" target="_blank" className="text-accent underline underline-offset-2">
                        Términos y Condiciones
                      </Link>{' '}
                      de compra.
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={aceptaPrivacidad}
                      onChange={(e) => setAceptaPrivacidad(e.target.checked)}
                      className="mt-0.5 h-4 w-4 flex-shrink-0 accent-accent"
                      required
                    />
                    <span className="text-xs text-stone-600 leading-relaxed">
                      He leído y acepto la{' '}
                      <Link to="/privacidad" target="_blank" className="text-accent underline underline-offset-2">
                        Política de Privacidad
                      </Link>{' '}
                      y el tratamiento de mis datos personales.
                    </span>
                  </label>
                  <label className="flex items-start gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={aceptaCookies}
                      onChange={(e) => setAceptaCookies(e.target.checked)}
                      className="mt-0.5 h-4 w-4 flex-shrink-0 accent-accent"
                      required
                    />
                    <span className="text-xs text-stone-600 leading-relaxed">
                      He leído y acepto la{' '}
                      <Link to="/cookies" target="_blank" className="text-accent underline underline-offset-2">
                        Política de Cookies
                      </Link>
                      .
                    </span>
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={busy || !nombre || !email || password.length < 6 || !aceptaTerminos || !aceptaPrivacidad || !aceptaCookies}
                  className="flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-black uppercase tracking-widest text-white transition hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {busy ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                  Crear mi cuenta
                </button>
              </form>
            )}

            {token === null && !user && (
              <p className="mt-4 text-center text-xs text-stone-400">
                ¿Acabaste de pedir sin cuenta? Crea una con el mismo correo del pedido y podrás ver su estado real.
              </p>
            )}

            {/* Trust Badge */}
            <div className="mt-6 flex items-center justify-center gap-3 rounded-xl bg-green-500/5 p-4 border border-green-500/20">
              <ShieldCheck className="h-5 w-5 text-green-500" />
              <div className="text-center">
                <p className="text-[10px] font-bold text-ink">Protegido por Draxel</p>
                <p className="text-[9px] text-stone-500">Tu información está segura</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
