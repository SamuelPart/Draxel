import { create } from 'zustand'
import type { CartItem } from '../types'
import { getProductFromCache } from '../hooks/useProducts'

interface CartState {
  items: CartItem[]
  addItem: (item: Omit<CartItem, 'cantidad'>) => void
  removeItem: (productId: string, key: { talla: string | null; variante: string | null }) => void
  updateQty: (
    productId: string,
    key: { talla: string | null; variante: string | null },
    cantidad: number,
  ) => void
  clear: () => void
}

/** Key única para distinguir la misma ref. con tallas/variantes distintas. */
const keyOf = (i: Pick<CartItem, 'productId' | 'talla' | 'variante'>) =>
  `${i.productId}__${i.talla ?? ''}__${i.variante ?? ''}`

export const useCartStore = create<CartState>((set) => ({
  items: [],
  addItem: (item) =>
    set((s) => {
      const k = keyOf(item)
      const found = s.items.find((x) => keyOf(x) === k)
      if (found) {
        return {
          items: s.items.map((x) => (keyOf(x) === k ? { ...x, cantidad: x.cantidad + 1 } : x)),
        }
      }
      return { items: [...s.items, { ...item, cantidad: 1 }] }
    }),
  removeItem: (productId, key) =>
    set((s) => {
      const k = keyOf({ productId, ...key })
      return { items: s.items.filter((x) => keyOf(x) !== k) }
    }),
  updateQty: (productId, key, cantidad) =>
    set((s) => ({
      items:
        cantidad <= 0
          ? s.items.filter((x) => keyOf(x) !== keyOf({ productId, ...key }))
          : s.items.map((x) => (keyOf(x) === keyOf({ productId, ...key }) ? { ...x, cantidad } : x)),
    })),
  clear: () => set({ items: [] }),
}))

// Selectores derivados (puros, para usar con useCartStore(s => s.items))
export const cartSubtotal = (items: CartItem[]): number =>
  items.reduce((acc, i) => acc + (getProductFromCache(i.productId)?.precio ?? 0) * i.cantidad, 0)

export const cartCount = (items: CartItem[]): number => items.reduce((acc, i) => acc + i.cantidad, 0)
