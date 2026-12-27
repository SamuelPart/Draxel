import { create } from 'zustand'

interface UIState {
  cartOpen: boolean
  quickViewId: string | null
  setCartOpen: (open: boolean) => void
  openCart: () => void
  closeCart: () => void
  setQuickView: (id: string | null) => void
  toast: string | null
  showToast: (msg: string) => void
  hideToast: () => void
}

export const useUIStore = create<UIState>((set) => ({
  cartOpen: false,
  quickViewId: null,
  setCartOpen: (open) => set({ cartOpen: open }),
  openCart: () => set({ cartOpen: true }),
  closeCart: () => set({ cartOpen: false }),
  setQuickView: (id) => set({ quickViewId: id }),
  toast: null,
  showToast: (msg) => set({ toast: msg }),
  hideToast: () => set({ toast: null }),
}))
