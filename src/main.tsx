import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { APP_VERSION } from './version'

// Limpieza al actualizar: los pedidos ya no se guardan localmente (todo es remoto
// con el admin). Borramos la clave legacy y cualquier otra persistencia de pedidos.
// NUNCA tocamos la sesión/auth ('draxel_auth'): las cuentas de los clientes deben
// sobrevivir a cualquier actualización.
try {
  localStorage.removeItem('draxel_orders')
  const storedVersion = localStorage.getItem('draxel_app_version')
  if (storedVersion && storedVersion !== APP_VERSION) {
    // La app cambió de versión: descartamos el service worker y cachés viejos para
    // que el PWA no siga sirviendo el bundle anterior.
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        for (const r of regs) void r.unregister()
      })
    }
    if ('caches' in window) {
      caches.keys().then((names) => {
        for (const n of names) void caches.delete(n)
      })
    }
  }
} catch {
  /* ignore */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// PWA: registra el service worker solo en producción (no ensucia el dev con
// cachés viejas). El sw es network-first, así que nunca corta una navegación.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  })
}
