import { useEffect } from 'react'
import type { FC } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { HelmetProvider } from 'react-helmet-async'
import { useAuthStore } from './store/auth'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { WhatsAppButton } from './components/WhatsAppButton'
import { CartDrawer } from './components/CartDrawer'
import { Toaster } from './components/Toaster'
import { Home } from './pages/Home'
import { Catalog } from './pages/Catalog'
import { ProductDetail } from './pages/ProductDetail'
import { Checkout } from './pages/Checkout'
import { NotFound } from './pages/NotFound'
import { Favorites } from './pages/Favorites'
import { MisPedidos } from './pages/MisPedidos'
import { Pedido } from './pages/Pedido'
import { Cuenta } from './pages/Cuenta'
import { Terminos } from './pages/Terminos'
import { Privacidad } from './pages/Privacidad'
import { Cookies } from './pages/Cookies'
import { Nosotros } from './pages/Nosotros'
import { Reclamaciones } from './pages/Reclamaciones'
import { BottomNav } from './components/mobile/BottomNav'
import { PwaInstall } from './components/PwaInstall'
import { UpdateNotification } from './components/UpdateNotification'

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
          <Route path="/nosotros" element={<Nosotros />} />
          <Route path="/reclamaciones" element={<Reclamaciones />} />
          <Route path="/terminos" element={<Terminos />} />
          <Route path="/privacidad" element={<Privacidad />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </motion.main>
    </AnimatePresence>
  )
}

import CookieConsent from 'react-cookie-consent';

// ... (después de los imports existentes)

/**
 * Al abrir la app verifica el token guardado contra /api/me:
 * si la cuenta fue eliminada por el admin (o el token expiró),
 * el store limpia token y user y el dispositivo queda sin sesión.
 */
const SessionGuard: FC = () => {
  const validateSession = useAuthStore((s) => s.validateSession)
  useEffect(() => {
    const { token } = useAuthStore.getState()
    if (token) void validateSession()
  }, [validateSession])
  return null
}

export const App: FC = () => (
  <HelmetProvider>
    <BrowserRouter>
      <ScrollToTop />
    <SessionGuard />
    <div className="min-h-screen bg-paper text-ink">
      <Navbar />
      <AnimatedRoutes />
      <Footer />
      <CookieConsent
        location="bottom"
        buttonText="Aceptar"
        cookieName="draxelCookieConsent"
        style={{ background: "#1c1a17", color: "#f7f4ef", fontSize: "14px" }}
        buttonStyle={{ color: "#ffffff", background: "#8a6a3c", fontSize: "14px", fontWeight: "bold", borderRadius: "5px" }}
        expires={150}
      >
        Utilizamos cookies para mejorar tu experiencia. Al navegar, aceptas nuestra <a href="/privacidad" style={{ color: "#d9bf8f" }}>Política de Privacidad</a>.
      </CookieConsent>
      {/* Espaciador para que el Footer no quede oculto tras la barra inferior (solo móvil) */}
      <div className="h-16 md:hidden" aria-hidden="true" />
      {/* Barra de navegación inferior estilo app (solo móvil) */}
      <BottomNav />
      {/* Botón flotante de WhatsApp: chat de atención en toda la tienda */}
      <WhatsAppButton />
      {/* Aviso de nueva versión */}
      <UpdateNotification />
      {/* Aviso para instalar la tienda como app (PWA, solo móvil) */}
      <PwaInstall />
      {/* Capas globales: drawer del carrito (lo abren Navbar y las páginas) */}
      <CartDrawer />
      <Toaster />
      </div>
    </BrowserRouter>
  </HelmetProvider>
)

export default App
