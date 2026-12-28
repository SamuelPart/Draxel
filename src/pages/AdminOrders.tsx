import type { FC } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Clock, CheckCircle, Package, X, RefreshCw } from 'lucide-react'
import { useOrderStore } from '../store/orders'
import { formatPrice } from '../components/ProductCard'

export const AdminOrders: FC = () => {
  const orders = useOrderStore((s) => s.customerOrders())
  const updateStatus = useOrderStore((s) => s.updateStatus)

  const STATUS_OPTIONS: { value: import('../store/orders').OrderStatus; label: string }[] = [
    { value: 'pendiente', label: 'Pendiente de pago' },
    { value: 'pagado', label: 'Pago recibido' },
    { value: 'verificado', label: 'Verificado por DRAXEL' },
    { value: 'enviado', label: 'En camino' },
    { value: 'entregado', label: 'Entregado' },
    { value: 'cancelado', label: 'Cancelado' },
  ]

  const statusColor = (status: string) => {
    switch (status) {
      case 'pendiente': return 'bg-amber-900/30 border border-amber-500/40 text-amber-300'
      case 'pagado': return 'bg-blue-900/30 border border-blue-500/40 text-blue-300'
      case 'verificado': return 'bg-purple-900/30 border border-purple-500/40 text-purple-300'
      case 'enviado': return 'bg-indigo-900/30 border border-indigo-500/40 text-indigo-300'
      case 'entregado': return 'bg-green-900/30 border border-green-500/40 text-green-300'
      case 'cancelado': return 'bg-red-900/30 border border-red-500/40 text-red-300'
      default: return 'bg-stone-100/30 border border-stone-400/50 text-stone-600'
    }
  }

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-5 pb-24 pt-28 lg:pb-24">
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex items-center gap-2 rounded-xl bg-card ring-1 ring-line px-3.5 py-2 text-sm font-bold text-ink transition hover:bg-accent-soft"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </button>
          <h1 className="font-display text-xl font-bold text-ink">Administrar pedidos</h1>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-card ring-1 ring-line">
            <Package className="h-10 w-10 text-stone-500" />
          </div>
          <h2 className="text-lg font-bold text-ink">No hay pedidos aún</h2>
          <p className="mt-2 text-sm text-stone-600">
            Cuando un cliente complete su compra, aparecerá aquí para que verifiques el pago y autorices el envío.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24 pt-28 lg:pb-24">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.history.back()}
            className="flex items-center gap-2 rounded-xl bg-card ring-1 ring-line px-3.5 py-2 text-sm font-bold text-ink transition hover:bg-accent-soft"
          >
            <ArrowLeft className="h-4 w-4" />
            Volver
          </button>
          <h1 className="font-display text-xl font-bold text-ink">Administrar pedidos</h1>
        </div>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="flex items-center gap-2 rounded-xl bg-card ring-1 ring-line px-3.5 py-2 text-sm font-bold text-ink transition hover:bg-accent-soft"
        >
          <RefreshCw className="h-4 w-4" /> Actualizar
        </button>
      </div>

      <p className="mb-6 text-sm text-stone-600">
        Total de pedidos: <span className="text-ink font-bold">{orders.length}</span>
      </p>

      <div className="space-y-4">
        <AnimatePresence mode="wait">
          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, height: 0 }}
              className="rounded-2xl bg-card ring-1 ring-line overflow-hidden border"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 border-b border-ink/5">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-500">Folio</p>
                  <p className="font-mono text-sm font-bold text-ink">{order.folio}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-500">Fecha</p>
                  <p className="text-sm text-stone-600">{new Date(order.createdAt).toLocaleString('es-PE')}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-500">Cliente</p>
                  <p className="text-sm text-ink truncate">{order.customer.nombre}</p>
                </div>
                <div className="sm:col-span-2 text-right">
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-500">Total</p>
                  <p className="text-sm font-bold text-accent">{formatPrice(order.total)}</p>
                </div>
              </div>

              <div className="p-4 border-b border-ink/5 bg-paper/3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-stone-500 uppercase">DNI</p>
                    <p className="text-stone-700">{order.customer.dni}</p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 uppercase">Método</p>
                    <p className="text-stone-700">{order.paymentMethod}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-stone-500 uppercase">Dirección</p>
                    <p className="text-stone-700 truncate">
                      {order.customer.direccion}, {order.customer.distrito}, {order.customer.ciudad}
                    </p>
                  </div>
                  {order.paymentReference && (
                    <div className="sm:col-span-2">
                      <p className="text-xs text-stone-500 uppercase">Referencia / Yape-Plin</p>
                      <p className="text-stone-700 break-all">{order.paymentReference}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 border-b border-ink/5">
                <p className="text-xs font-bold uppercase tracking-widest text-stone-500 mb-2">
                  Productos ({order.items.length})
                </p>
                <div className="grid gap-2">
                  {order.items.map((item) => (
                    <div
                      key={`${item.productId}-${item.talla}-${item.variante}`}
                      className="flex items-center gap-2 rounded-lg bg-ink/5 px-3 py-2 border border-ink/5"
                    >
                      <span className="text-xs text-stone-600">x{item.cantidad}</span>
                      <span className="flex-1 text-sm text-ink truncate">{item.nombre}</span>
                      {item.talla && (
                        <span className="text-xs text-stone-500">T: {item.talla}</span>
                      )}
                      {item.variante && (
                        <span className="text-xs text-stone-500">{item.variante}</span>
                      )}
                      <span className="text-sm font-bold text-ink">
                        {formatPrice(item.precio * item.cantidad)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="px-4 pb-4 flex items-center gap-3">
                <span className="text-xs font-bold text-stone-500 uppercase">Estado:</span>
                <select
                  value={order.status}
                  onChange={(e) => updateStatus(order.folio, e.target.value as import('../store/orders').OrderStatus)}
                  className="flex-1 rounded-xl bg-stone-100/50 border border-stone-300 px-3 py-2 text-sm text-ink focus:outline-none focus:border-accent transition"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${statusColor(order.status)}`}>
                  {order.status === 'pendiente' ? (
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {order.status}</span>
                  ) : order.status === 'verificado' ? (
                    <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3" /> {order.status}</span>
                  ) : order.status === 'enviado' ? (
                    <span className="flex items-center gap-1"><Package className="h-3 w-3" /> {order.status}</span>
                  ) : order.status === 'entregado' ? (
                    <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3" /> {order.status}</span>
                  ) : order.status === 'cancelado' ? (
                    <span className="flex items-center gap-1"><X className="h-3 w-3" /> {order.status}</span>
                  ) : (
                    order.status
                  )}
                </span>
              </div>

              <Link
                to={`/mis-pedidos?folio=${order.folio}`}
                className="px-4 pb-3 text-xs text-stone-600 hover:text-ink transition underline"
              >
                Ver como cliente
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}