import type { FC } from 'react'
import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, CheckCircle, Package, X, Eye, CircleAlert, User, Truck, MapPin, ShieldCheck, RefreshCw } from 'lucide-react'
import { useOrderStore, type Order } from '../store/orders'
import { useAuthStore } from '../store/auth'
import { formatPrice } from '../components/ProductCard'
import { ADMIN_API_BASE } from '../lib/config'

export const MisPedidos: FC = () => {
  const orders = useOrderStore((s) => s.customerOrders())
  const { pathname } = useLocation()
  const authUser = useAuthStore((s) => s.user)
  const authToken = useAuthStore((s) => s.token)
  const [backendOrders, setBackendOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)

  const folioParam = new URLSearchParams(pathname.split('?')[1] ?? '').get('folio')

  // Con sesión: carga los pedidos del cliente desde el backend (estado real del admin).
  // Sin sesión: no hay qué pedir — se muestran los pedidos locales como previsualización.
  useEffect(() => {
    const fetchOrders = async () => {
      setApiError(null)
      if (!authToken || !authUser) {
        setBackendOrders([])
        setLoading(false)
        return
      }
      try {
        setLoading(true)
        const res = await fetch(`${ADMIN_API_BASE}/api/me/orders`, {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${authToken}` },
        })
        if (res.status === 401) {
          // Sesión inválida o expirada: mostrar solo locales y pedir reingresar.
          setApiError('Tu sesión expiró. Inicia sesión para ver tus pedidos.')
          setBackendOrders([])
          return
        }
        if (!res.ok) throw new Error('No se pudo cargar el estado de tus pedidos')
        const data = await res.json()
        // El backend devuelve campos en snake_case; los normalizamos a la forma del frontend
        const mapped = (Array.isArray(data?.orders) ? data.orders : []).map((r: Record<string, unknown>) => ({
          id: String(r.id),
          folio: String(r.folio),
          status: String(r.status) as Order['status'],
          createdAt: String(r.created_at),
          subtotal: Number(r.subtotal),
          shipping: Number(r.shipping ?? 0),
          total: Number(r.total),
          paymentMethod: String(r.payment_method),
          paymentReference: r.payment_reference ? String(r.payment_reference) : undefined,
          customer: {
            nombre: String(r.customer_nombre ?? ''),
            dni: String(r.customer_dni ?? ''),
            email: String(r.customer_email ?? ''),
            telefono: String(r.customer_telefono ?? ''),
            direccion: String(r.customer_direccion ?? ''),
            distrito: String(r.customer_distrito ?? ''),
            ciudad: String(r.customer_ciudad ?? ''),
            metodo: String(r.payment_method ?? ''),
          },
          items: Array.isArray(r.items) ? (r.items as Order['items']) : [],
        }))
        setBackendOrders(mapped)
      } catch (err) {
        setApiError(err instanceof Error ? err.message : 'Error al conectar con el servidor')
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [authToken, authUser])

  // Con sesión: solo se muestran los pedidos reales del backend (los de TU cuenta).
  // Sin sesión: se muestran los pedidos locales de esta sesión como previsualización.
  // Nunca mezclamos pedidos locales con la vista de cuenta: evita que aparezcan
  // compras antiguas de otros dispositivos en "Mis pedidos".
  const loggedIn = Boolean(authUser)
  const displayOrders = loggedIn ? backendOrders : orders
  const showLoading = loggedIn && loading

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-28 lg:pb-24">
      <div className="flex items-center gap-3 mb-6">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="flex items-center gap-2 rounded-xl bg-card ring-1 ring-line px-3.5 py-2 text-sm font-bold text-white transition hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </button>
        <h1 className="font-display text-xl font-bold text-white">Mis pedidos</h1>
        {authUser && (
          <span className="ml-auto text-xs text-zinc-500 truncate max-w-40">
            {authUser.nombre}
          </span>
        )}
      </div>

      {apiError && (
        <div className="mb-4 p-3 rounded-xl bg-red-900/30 border border-red-500/40 text-red-200 text-sm flex items-center gap-2">
          <CircleAlert className="h-4 w-4 flex-shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {/* Sin cuenta: CTA para crearla y ver el estado real de los pedidos */}
      {!loggedIn && !loading && (
        <div className="mb-6 rounded-2xl bg-card ring-1 ring-line p-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-acid/15 text-acid">
              <User className="h-5.5 w-5.5" />
            </span>
            <div className="flex-1">
              <h2 className="text-sm font-bold text-white">Tu cuenta te da más</h2>
              <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                Crea tu cuenta (gratis) o inicia sesión para ver el estado real de cada pedido:
                verificado, en camino, entregado… y solo los tuyos.
              </p>
            </div>
            <Link
              to="/cuenta"
              className="shrink-0 flex items-center justify-center gap-2 rounded-xl bg-acid px-4 py-2.5 text-xs font-black uppercase tracking-wider text-ink transition hover:opacity-90"
            >
              <User className="h-4 w-4" />
              {apiError ? 'Ingresar' : 'Crear cuenta'}
            </Link>
          </div>
        </div>
      )}

      {showLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-card ring-1 ring-line"
          >
            <RefreshCw className="h-10 w-10 animate-spin text-zinc-500" />
          </motion.div>
          <h2 className="text-lg font-bold text-white">Cargando tus pedidos…</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Recuperamos el estado real de tu cuenta.
          </p>
        </div>
      ) : displayOrders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-card ring-1 ring-line"
          >
            <Package className="h-10 w-10 text-zinc-500" />
          </motion.div>
          <h2 className="text-lg font-bold text-white">Todavía no tienes pedidos</h2>
          <p className="mt-2 text-sm text-zinc-400">
            Realiza tu primera compra y aquí verás el estado de cada pedido.
          </p>
          <Link
            to="/tienda"
            className="mt-8 flex items-center gap-2 rounded-xl bg-acid px-6 py-3 text-sm font-bold text-ink transition hover:opacity-90"
          >
            Ir a la tienda
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {displayOrders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl bg-card ring-1 ring-line overflow-hidden"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 border-b border-white/5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Folio</p>
                  <p className="font-mono text-sm font-bold text-white">{order.folio}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Fecha</p>
                  <p className="text-sm text-zinc-400">{new Date(order.createdAt).toLocaleDateString('es-PE')}</p>
                </div>
                <div className="sm:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Método de pago</p>
                  <p className="text-sm text-zinc-400">{order.paymentMethod}</p>
                </div>
                <div className="sm:col-span-2 text-right">
                  <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">Total</p>
                  <p className="text-sm font-bold text-white">{formatPrice(order.total)}</p>
                </div>
              </div>

              <div className="p-4 border-b border-white/5 bg-white/3">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-zinc-500 uppercase">Estado del pedido</span>
                  <span
                    className={`flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-bold ${
                      order.status === 'pendiente'
                        ? 'bg-amber-900/30 border border-amber-500/40 text-amber-300'
                        : order.status === 'pagado'
                          ? 'bg-blue-900/30 border border-blue-500/40 text-blue-300'
                          : order.status === 'verificado'
                            ? 'bg-purple-900/30 border border-purple-500/40 text-purple-300'
                            : order.status === 'enviado'
                              ? 'bg-indigo-900/30 border border-indigo-500/40 text-indigo-300'
                              : order.status === 'entregado'
                                ? 'bg-green-900/30 border border-green-500/40 text-green-300'
                                : 'bg-red-900/30 border border-red-500/40 text-red-300'
                    }`}
                  >
                    {order.status === 'pendiente' ? (
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" /> Esperando pago
                      </span>
                    ) : order.status === 'verificado' || order.status === 'pagado' ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" /> Verificado
                      </span>
                    ) : order.status === 'enviado' ? (
                      <span className="flex items-center gap-1">
                        <Truck className="h-3 w-3" /> En camino
                      </span>
                    ) : order.status === 'entregado' ? (
                      <span className="flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" /> Entregado
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <X className="h-3 w-3" /> Cancelado
                      </span>
                    )}
                  </span>
                </div>

                {/* Stepper visual */}
                <div className="relative mt-2 flex justify-between">
                  {/* Línea de fondo */}
                  <div className="absolute top-4 left-0 h-0.5 w-full bg-zinc-800" />

                  {/* Línea de progreso activa */}
                  <div
                    className="absolute top-4 left-0 h-0.5 bg-volt transition-all duration-500"
                    style={{
                      width: order.status === 'pendiente' ? '0%' :
                             order.status === 'pagado' || order.status === 'verificado' ? '33.33%' :
                             order.status === 'enviado' ? '66.66%' :
                             order.status === 'entregado' ? '100%' : '0%'
                    }}
                  />

                  {[
                    { label: 'Recibido', icon: Clock, key: 'pendiente' },
                    { label: 'Verificado', icon: ShieldCheck, key: 'verificado' },
                    { label: 'En camino', icon: Truck, key: 'enviado' },
                    { label: 'Entregado', icon: MapPin, key: 'entregado' }
                  ].map((step, idx) => {
                    const isCompleted =
                      (order.status === 'pagado' && idx <= 1) ||
                      (order.status === 'verificado' && idx <= 1) ||
                      (order.status === 'enviado' && idx <= 2) ||
                      (order.status === 'entregado' && idx <= 3) ||
                      (order.status === 'pendiente' && idx === 0);

                    const isActive =
                      (order.status === 'pendiente' && idx === 0) ||
                      ((order.status === 'pagado' || order.status === 'verificado') && idx === 1) ||
                      (order.status === 'enviado' && idx === 2) ||
                      (order.status === 'entregado' && idx === 3);

                    return (
                      <div key={step.label} className="relative flex flex-col items-center">
                        <div className={`z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
                          isCompleted ? 'bg-ink border-volt text-volt' : 'bg-card border-zinc-800 text-zinc-600'
                        } ${isActive ? 'ring-4 ring-volt/20' : ''}`}>
                          <step.icon className="h-4 w-4" />
                        </div>
                        <span className={`mt-2 text-[10px] font-bold uppercase tracking-tighter ${
                          isCompleted ? 'text-white' : 'text-zinc-600'
                        }`}>
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
                  Productos ({order.items.length})
                </p>
                <div className="grid gap-3">
                  {order.items.map((item: Order['items'][number]) => (
                    <div
                      key={`${item.productId}-${item.talla}-${item.variante}`}
                      className="flex gap-3 rounded-xl bg-white/5 p-2.5 border border-white/5"
                    >
                      <img
                        src={item.imagen}
                        alt={item.nombre}
                        className="h-16 w-16 shrink-0 rounded-lg object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-white truncate">{item.nombre}</p>
                        <p className="text-xs text-zinc-400">
                          {[item.variante, item.talla].filter(Boolean).join(' · ')} · x{item.cantidad}
                        </p>
                        <span className="text-sm font-bold text-white">
                          {formatPrice(item.precio * item.cantidad)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-4 pb-4 grid grid-cols-2 gap-3 text-right">
                <div>
                  <p className="text-xs text-zinc-500">Subtotal</p>
                  <p className="text-sm text-white">{formatPrice(order.subtotal)}</p>
                </div>
                <div>
                  <p className="text-xs text-zinc-500">Envío</p>
                  <p className="text-sm text-white">{order.shipping === 0 ? 'Gratis' : formatPrice(order.shipping)}</p>
                </div>
                <div className="col-span-2 border-t border-white/10 pt-3 flex justify-end text-base font-bold text-acid">
                  {formatPrice(order.total)}
                </div>
              </div>

              {folioParam === order.folio && (
                <div className="px-4 pb-4 border-t border-white/10 flex gap-3">
                  <button
                    type="button"
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-card ring-1 ring-line px-3 py-2.5 text-sm font-bold text-white transition hover:bg-white/10"
                  >
                    <Eye className="h-4 w-4" />
                    Detalles
                  </button>
                  <Link
                    to="/tienda"
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-acid px-3 py-2.5 text-sm font-black text-ink transition hover:opacity-90"
                  >
                    Seguir comprando
                  </Link>
                </div>
              )}

              <div className="px-4 pb-4 flex gap-3">
                <Link
                  to={`/pedido/${order.folio}`}
                  className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-acid px-3 py-2.5 text-sm font-bold text-ink transition hover:opacity-90"
                >
                  <Package className="h-4 w-4" />
                  Ver seguimiento en vivo
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}