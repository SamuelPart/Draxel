import type { FC } from 'react'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  CheckCircle,
  Clock,
  CircleAlert,
  Lock,
  MapPin,
  MessageCircle,
  Package,
  Truck,
  PackageCheck,
} from 'lucide-react'
import { useOrderStore, ORDER_STATUS_LABELS, type Order, type OrderStatus } from '../store/orders'
import { useAuthStore } from '../store/auth'
import { formatPrice } from '../components/ProductCard'
import { ScanlineLoader } from '../components/ScanlineLoader'
import { ADMIN_API_BASE, WHATSAPP_NUMBER } from '../lib/config'
import { PageMeta } from '../components/PageMeta'

/** Etapas de la línea de tiempo tal como la ve el cliente (el estado `verificado` del
    backend se agrupa en "Pagado"). */
const STAGES = [
  { key: 'pendiente', label: 'Pendiente', desc: 'Esperando tu comprobante de pago', Icon: Clock },
  { key: 'pagado', label: 'Pagado', desc: 'Pago recibido y verificado', Icon: CheckCircle },
  { key: 'enviado', label: 'En camino', desc: 'Tu pedido está en tránsito', Icon: Truck },
  { key: 'entregado', label: 'Entregado', desc: 'Recibido: ¡disfrútalo!', Icon: PackageCheck },
] as const

function stageIndexOf(status: OrderStatus): number {
  switch (status) {
    case 'pagado':
    case 'verificado':
      return 1
    case 'enviado':
      return 2
    case 'entregado':
      return 3
    default:
      return 0
  }
}

/** Convierte la fila del backend (snake_case) al tipo `Order` del frontend. */
function normalizeRow(r: Record<string, unknown>): Order {
  return {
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
  }
}

const statusBadgeClass = (status: string) => {
  switch (status) {
    case 'pendiente':
      return 'bg-amber-900/30 border border-amber-500/40 text-amber-300'
    case 'pagado':
      return 'bg-blue-900/30 border border-blue-500/40 text-blue-300'
    case 'verificado':
      return 'bg-purple-900/30 border border-purple-500/40 text-purple-300'
    case 'enviado':
      return 'bg-indigo-900/30 border border-indigo-500/40 text-indigo-300'
    case 'entregado':
      return 'bg-green-900/30 border border-green-500/40 text-green-300'
    case 'cancelado':
      return 'bg-red-900/30 border border-red-500/40 text-red-300'
    default:
      return 'bg-stone-100/30 border border-stone-400/50 text-stone-600'
  }
}

/**
 * Seguimiento de pedido en vivo: `draxel-kappa.vercel.app/pedido/DRX-xxxx`.
 * El cliente ve la línea de tiempo pendiente → pagado → en camino → entregado
 * y se refresca sola cada 10 s (tolera el arranque frío del servidor remoto).
 * El estado lo actualiza el equipo de DRAXEL desde el panel admin.
 */
export const Pedido: FC = () => {
  const { folio: folioParam } = useParams<{ folio: string }>()
  const key = (folioParam ?? '').toUpperCase()

  const [order, setOrder] = useState<Order | null>(null)
  const [notFound, setNotFound] = useState(false)
  const [needLogin, setNeedLogin] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<number | null>(null)
  const inflight = useRef(false)

  const authToken = useAuthStore((s) => s.token)

  // Respaldo local por si el servidor no está disponible (el pedido también se guarda en el dispositivo).
  const localOrders = useOrderStore((s) => s.orders)
  const localOrder = useMemo(
    () => localOrders.find((o) => o.folio.toUpperCase() === key),
    [localOrders, key]
  )

  const load = useCallback(async () => {
    if (inflight.current) return // no encimar peticiones si el arranque frío tardó más del intervalo
    inflight.current = true
    try {
      const res = await fetch(`${ADMIN_API_BASE}/api/orders/${encodeURIComponent(key)}`, {
        cache: 'no-store',
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      })
      // El seguimiento ya no es público: si el servidor lo rechaza por falta/fin de sesión
      // se pide iniciar sesión (salvo que el pedido sea local y el usuario sea su dueño).
      if (res.status === 401) {
        setNeedLogin(true)
        setError(null)
        return
      }
      if (res.status === 404) {
        setNotFound(true)
        setError(null)
        return
      }
      if (!res.ok) throw new Error(`código ${res.status}`)
      const data = await res.json()
      if (!data?.order) throw new Error('respuesta inválida')
      setOrder(normalizeRow(data.order as Record<string, unknown>))
      setNotFound(false)
      setNeedLogin(false)
      setError(null)
      setLastUpdated(Date.now())
    } catch {
      setError('Reintentando…')
    } finally {
      inflight.current = false
    }
  }, [key, authToken])

  const shown = order ?? localOrder
  const isTerminal = shown ? shown.status === 'entregado' || shown.status === 'cancelado' : false

  // Polling cada 10 s para que los cambios del admin se vean en vivo.
  useEffect(() => {
    if (isTerminal) return
    load()
    const id = window.setInterval(load, 10_000)
    return () => window.clearInterval(id)
  }, [load, isTerminal])

  // —— Estado: todavía no hay nada del servidor ni local ——
  if (!shown) {
    const isNotFound = notFound && !localOrder
    return (
      <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 lg:pb-24">
        <PageMeta
          title={`Seguimiento ${key} — DRAXEL`}
          description="Seguimiento en vivo de tu pedido DRAXEL: línea de tiempo de pendiente a entregado."
          path={`/pedido/${encodeURIComponent(key)}`}
          noindex
        />
        <div className="mb-6 flex items-center gap-3">
          <Link
            to="/mis-pedidos"
            className="flex items-center gap-2 rounded-xl bg-card ring-1 ring-line px-3.5 py-2 text-sm font-bold text-ink transition hover:bg-accent-soft"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </Link>
          <h1 className="font-display text-xl font-bold text-ink">Seguimiento en vivo</h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-card ring-1 ring-line p-8 text-center"
        >
          {needLogin ? (
            <>
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-ink/5 ring-1 ring-line">
                <Lock className="h-8 w-8 text-stone-500" />
              </div>
              <h2 className="text-lg font-bold text-ink">Este seguimiento es privado</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
                El pedido <span className="font-mono font-bold text-ink">{key}</span> solo se
                ve desde la cuenta de su dueño. Inicia sesión o crea tu cuenta para ver su estado
                en tiempo real.
              </p>
            </>
          ) : isNotFound ? (
            <>
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-ink/5 ring-1 ring-line">
                <Package className="h-9 w-9 text-stone-500" />
              </div>
              <h2 className="text-lg font-bold text-ink">No encontramos el pedido</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
                Revisa el folio <span className="font-mono font-bold text-ink">{key}</span>. Si
                recién hiciste la compra, el servidor puede tardar unos segundos en registrarlo:
                esta página se revisa sola cada 10 segundos.
              </p>
            </>
          ) : (
            <>
              <div className="mx-auto mb-6 max-w-xs">
                <ScanlineLoader isIndeterminate color="accent" label="CONECTANDO CON SERVIDOR" />
              </div>
              <h2 className="text-lg font-bold text-ink">Conectando con el servidor…</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
                Buscando el pedido <span className="font-mono font-bold text-ink">{key}</span>.
                La primera conexión puede tardar hasta un minuto.
              </p>
            </>
          )}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`¡Hola! Tengo una duda sobre mi pedido ${key}`)}`}
              target="_blank"
              rel="noopener"
              className="flex items-center gap-2 rounded-xl bg-[#25d366] px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" /> Escríbenos por WhatsApp
            </a>
            <Link
              to="/cuenta"
              className="flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
            >
              Ingresar a mi cuenta
            </Link>
            <Link
              to="/mis-pedidos"
              className="flex items-center gap-2 rounded-xl bg-card ring-1 ring-line px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-accent-soft"
            >
              Ir a mis pedidos
            </Link>
          </div>
        </motion.div>
      </div>
    )
  }

  const currentStage = isTerminal && shown.status === 'cancelado' ? -1 : stageIndexOf(shown.status)
  const usingLocalOnly = !order && !!localOrder

  return (
    <div className="mx-auto max-w-3xl px-5 pb-24 pt-28 lg:pb-24">
      <PageMeta
        title={`Seguimiento ${key} — DRAXEL`}
        description="Seguimiento en vivo de tu pedido DRAXEL: línea de tiempo de pendiente a entregado."
        path={`/pedido/${encodeURIComponent(key)}`}
        noindex
      />
      <div className="mb-6 flex items-center gap-3">
        <Link
          to="/mis-pedidos"
          className="flex items-center gap-2 rounded-xl bg-card ring-1 ring-line px-3.5 py-2 text-sm font-bold text-ink transition hover:bg-accent-soft"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver
        </Link>
        <h1 className="font-display text-xl font-bold text-ink">Seguimiento en vivo</h1>
      </div>

      {/* Indicador de estado de la conexión + folio */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <span className="rounded-xl bg-card px-3 py-1.5 font-mono text-sm font-bold text-ink ring-1 ring-line">
          {key}
        </span>
        <span
          className={`flex items-center gap-2 rounded-full px-2.5 py-1 text-xs font-bold ${
            order ? 'bg-green-900/30 border border-green-500/40 text-green-300' : 'bg-amber-900/30 border border-amber-500/40 text-amber-300'
          }`}
        >
          <span
            className={`relative flex h-2 w-2 ${order ? '' : 'opacity-70'}`}
            aria-hidden="true"
          >
            {order && (
              <span className="absolute inset-0 animate-ping rounded-full bg-green-400/60 [animation-duration:2s]" />
            )}
            <span
              className={`relative h-2 w-2 rounded-full ${order ? 'bg-green-400' : 'bg-amber-400'}`}
            />
          </span>
          {order ? 'EN VIVO' : 'RECONECTANDO'}
          <span className="font-medium opacity-80">
            {order
              ? `se actualiza cada 10 s${lastUpdated ? ` · última: ${new Date(lastUpdated).toLocaleTimeString('es-PE')}` : ''}`
              : ' cada 10 s'}
          </span>
        </span>
      </div>

      {error && !isTerminal && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-900/30 p-3 text-sm text-amber-200">
          <CircleAlert className="h-4 w-4 shrink-0" />
          <span>
            {order
              ? 'No se pudo actualizar en vivo por el momento. Reintentando cada 10 segundos; lo que ves es el último estado conocido.'
              : usingLocalOnly
                ? 'El servidor no está disponible ahora; mostrando la copia guardada en tu dispositivo.'
                : ''}
          </span>
        </div>
      )}

      {shown.status === 'entregado' && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-500/40 bg-green-900/30 p-3 text-sm text-green-200">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span>¡Pedido entregado! Gracias por comprar en DRAXEL. 💚</span>
        </div>
      )}
      {shown.status === 'cancelado' && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-900/30 p-3 text-sm text-red-200">
          <CircleAlert className="h-4 w-4 shrink-0" />
          <span>
            Tu pedido fue cancelado. Si tienes dudas, escríbenos por WhatsApp y con gusto te
            ayudamos.
          </span>
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden rounded-2xl bg-card ring-1 ring-line"
      >
        {/* Línea de tiempo */}
        <div className="border-b border-ink/5 p-5">
          {shown.status === 'cancelado' ? (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500/20 ring-2 ring-red-500/50 text-red-400">
                <CircleAlert className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-bold text-red-300">Pedido cancelado</p>
                <p className="text-xs text-stone-500">La línea de tiempo ya no aplica.</p>
              </div>
            </div>
          ) : (
            <div className="flex w-full">
              {STAGES.map((stage, i) => {
                const done = i < currentStage
                const active = i === currentStage
                const Icon = stage.Icon
                return (
                  <Fragment key={stage.key}>
                    {i > 0 && (
                      <div
                        aria-hidden="true"
                        className={`relative top-4 left-[-50%] right-1/2 h-0.5 ${
                          i <= currentStage ? 'bg-accent/70' : 'bg-line'
                        }`}
                      />
                    )}
                    <div className="relative flex flex-1 flex-col items-center">
                      <div
                        className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ${
                          done
                            ? 'bg-accent text-white'
                            : active
                              ? 'bg-card text-accent ring-2 ring-accent'
                              : 'bg-ink/5 text-stone-400 ring-1 ring-line'
                        }`}
                      >
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute -inset-1 animate-ping rounded-full bg-accent/20 [animation-duration:2s]"
                          />
                        )}
                        {done ? (
                          <Check className="relative h-4 w-4" strokeWidth={3} />
                        ) : (
                          <Icon className="relative h-4 w-4" />
                        )}
                      </div>
                      <p
                        className={`mt-2 text-[11px] font-bold ${
                          done ? 'text-ink' : active ? 'text-accent' : 'text-stone-500'
                        }`}
                      >
                        {stage.label}
                      </p>
                      <p className="mt-0.5 max-w-24 px-1 text-center text-[10px] leading-tight text-stone-500">
                        {stage.desc}
                      </p>
                    </div>
                  </Fragment>
                )
              })}
            </div>
          )}

          {shown.status === 'verificado' && (
            <p className="mt-3 flex items-center gap-1.5 text-xs font-bold text-purple-300">
              <Check className="h-3.5 w-3.5" /> Pagado verificado por el equipo DRAXEL
            </p>
          )}
        </div>

        {/* Estado + datos */}
        <div className="border-b border-ink/5 bg-paper/3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-500">
              Estado del pedido
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${statusBadgeClass(shown.status)}`}
            >
              {ORDER_STATUS_LABELS[shown.status] ?? shown.status}
            </span>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs uppercase text-stone-500">Fecha</p>
              <p className="text-stone-700">{new Date(shown.createdAt).toLocaleString('es-PE')}</p>
            </div>
            <div>
              <p className="text-xs uppercase text-stone-500">Método de pago</p>
              <p className="text-stone-700">{shown.paymentMethod}</p>
            </div>
            <div className="col-span-2">
              <p className="flex items-center gap-1.5 text-xs uppercase text-stone-500">
                <MapPin className="h-3 w-3" /> Envío a
              </p>
              <p className="text-stone-700">
                {shown.customer.direccion}, {shown.customer.distrito}, {shown.customer.ciudad}
              </p>
            </div>
          </div>
        </div>

        {/* Productos */}
        <div className="border-b border-ink/5 p-5">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-stone-500">
            Productos ({shown.items.length})
          </p>
          <div className="grid gap-3">
            {shown.items.map((item) => (
              <div
                key={`${item.productId}-${item.talla}-${item.variante}`}
                className="flex gap-3 rounded-xl bg-ink/5 p-2.5 border border-ink/5"
              >
                <img
                  src={item.imagen}
                  alt={item.nombre}
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">{item.nombre}</p>
                  <p className="text-xs text-stone-600">
                    {[item.variante, item.talla].filter(Boolean).join(' · ')} · x{item.cantidad}
                  </p>
                </div>
                <span className="text-sm font-bold text-ink">
                  {formatPrice(item.precio * item.cantidad)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-6 text-right">
            <div>
              <p className="text-xs text-stone-500">Envío</p>
              <p className="text-sm text-ink">
                {shown.shipping === 0 ? 'Gratis' : formatPrice(shown.shipping)}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">Total</p>
              <p className="text-base font-bold text-accent">{formatPrice(shown.total)}</p>
            </div>
          </div>
        </div>

        {/* Ayuda */}
        <div className="p-5">
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`¡Hola! Quiero una duda sobre mi pedido ${key}`)}`}
              target="_blank"
              rel="noopener"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-4 py-2.5 text-sm font-bold text-white transition hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              Consultar sobre mi pedido
            </a>
            <Link
              to="/mis-pedidos"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-card ring-1 ring-line px-4 py-2.5 text-sm font-bold text-ink transition hover:bg-accent-soft"
            >
              Todos mis pedidos
            </Link>
          </div>
          <p className="mt-4 text-center text-xs text-stone-400">
            El estado lo actualiza el equipo DRAXEL y esta página se refresca sola cada 10
            segundos. No necesitas recargar.
          </p>
        </div>
      </motion.div>
    </div>
  )
}
