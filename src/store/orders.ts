import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
export type OrderStatus = 'pendiente' | 'pagado' | 'verificado' | 'enviado' | 'entregado' | 'cancelado'

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente: 'Pendiente de pago',
  pagado: 'Pago recibido',
  verificado: 'Verificado por DRAXEL',
  enviado: 'En camino',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

export interface OrderItem {
  productId: string
  nombre: string
  talla: string | null
  variante: string | null
  cantidad: number
  precio: number
  imagen: string
}

export interface CustomerInfo {
  nombre: string
  dni: string
  email: string
  telefono: string
  direccion: string
  distrito: string
  ciudad: string
  metodo: string
  yapePlin?: string
  transferencia?: string
}

export interface Order {
  id: string
  folio: string
  status: OrderStatus
  createdAt: string
  items: OrderItem[]
  subtotal: number
  shipping: number
  total: number
  customer: CustomerInfo
  paymentMethod: string
  paymentReference?: string
}

interface OrderState {
  orders: Order[]
  addOrder: (order: Omit<Order, 'id' | 'createdAt' | 'status'>) => void
  getOrderByFolio: (folio: string) => Order | undefined
  updateStatus: (folio: string, status: OrderStatus) => boolean
  customerOrders: () => Order[]
}

const STORAGE_KEY = 'draxel_orders'

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      orders: [],

      addOrder: (order) => {
        const id = `DRX-${Date.now()}`
        const newOrder: Order = {
          ...order,
          id,
          status: 'pendiente',
          createdAt: new Date().toISOString(),
        }
        set((s) => ({ orders: [newOrder, ...s.orders] }))
      },

      getOrderByFolio: (folio) => {
        return get().orders.find((o) => o.folio === folio)
      },

      updateStatus: (folio, status) => {
        const order = get().orders.find((o) => o.folio === folio)
        if (!order) return false
        set((s) => ({
          orders: s.orders.map((o) => (o.folio === folio ? { ...o, status } : o)),
        }))
        return true
      },

      customerOrders: () => {
        return get().orders
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
    }
  )
)