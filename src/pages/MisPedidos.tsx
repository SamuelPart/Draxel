import type { FC } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clock, CheckCircle, Package, X, Eye } from 'lucide-react'
import { useOrderStore } from '../store/orders'
import { formatPrice } from '../components/ProductCard'

export const MisPedidos: FC = () => {
  const orders = useOrderStore((s) => s.customerOrders())
  const { pathname } = useLocation()

  const folioParam = new URLSearchParams(pathname.split('?')[1] ?? '').get('folio')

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
      </div>

      {orders.length === 0 ? (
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
          {orders.map((order) => (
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

              <div className="flex items-center justify-between p-4 border-b border-white/5 bg-white/3">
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
                      <Clock className="h-3 w-3" /> Esperando tu comprobante de pago
                    </span>
                  ) : order.status === 'verificado' ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> Pagado verificado por DRAXEL
                    </span>
                  ) : order.status === 'enviado' ? (
                    <span className="flex items-center gap-1">
                      <Package className="h-3 w-3" /> En camino a tu dirección
                    </span>
                  ) : order.status === 'entregado' ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" /> Pedido entregado
                    </span>
                  ) : order.status === 'cancelado' ? (
                    <span className="flex items-center gap-1">
                      <X className="h-3 w-3" /> Pedido cancelado
                    </span>
                  ) : (
                    <span>Pago recibido</span>
                  )}
                </span>
              </div>

              <div className="p-4">
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500 mb-2">
                  Productos ({order.items.length})
                </p>
                <div className="grid gap-3">
                  {order.items.map((item) => (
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
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}