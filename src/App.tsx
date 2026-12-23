import { useEffect } from 'react'
import type { FC } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { WhatsAppButton } from './components/WhatsAppButton'
import { CartDrawer } from './components/CartDrawer'
import { Home } from './pages/Home'
import { Catalog } from './pages/Catalog'
import { ProductDetail } from './pages/ProductDetail'
import { Checkout } from './pages/Checkout'
import { NotFound } from './pages/NotFound'
import { Favorites } from './pages/Favorites'
import { MisPedidos } from './pages/MisPedidos'
import { Pedido } from './pages/Pedido'
import { Cuenta } from './pages/Cuenta'
import { BottomNav } from './components/mobile/BottomNav'
import { PwaInstall } from './components/PwaInstall'

/** Lleva al usuario a la parte superior en cada cambio de ruta. */
const ScrollToTop: FC = () => {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** Transición de página con AnimatePresence (whip vertical corto). */
const AnimatedRoutes: FC = () => {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -18 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/tienda" element={<Catalog />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/favoritos" element={<Favorites />} />
          <Route path="/mis-pedidos" element={<MisPedidos />} />
          <Route path="/pedido/:folio" element={<Pedido />} />
          <Route path="/cuenta" element={<Cuenta />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  )
}

export const App: FC = () => (
  <BrowserRouter>
    <ScrollToTop />
    <div className="min-h-screen bg-ink text-white">
      <Navbar />
      <AnimatedRoutes />
      <Footer />
      {/* Espaciador para que el Footer no quede oculto tras la barra inferior (solo móvil) */}
      <div className="h-16 md:hidden" aria-hidden="true" />
      {/* Barra de navegación inferior estilo app (solo móvil) */}
      <BottomNav />
      {/* Botón flotante de WhatsApp: chat de atención en toda la tienda */}
      <WhatsAppButton />
      {/* Aviso para instalar la tienda como app (PWA, solo móvil) */}
      <PwaInstall />
      {/* Capas globales: drawer del carrito (lo abren Navbar y las páginas) */}
      <CartDrawer />
    </div>
  </BrowserRouter>
)

export default App
