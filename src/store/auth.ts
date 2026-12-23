import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { ADMIN_API_BASE } from '../lib/config'

export interface AuthUser {
  id: number
  email: string
  nombre: string
  role: 'client' | 'admin'
}

interface AuthState {
  token: string | null
  user: AuthUser | null
  /** true mientras se valida el token guardado contra /api/me */
  checking: boolean
  /** Mensaje de error del último intento de login/registro (o null). */
  error: string | null
  register: (nombre: string, email: string, password: string) => Promise<boolean>
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  validateSession: () => Promise<void>
  clearError: () => void
  /** Cambia la propia contraseña (exige la actual). Devuelve mensaje de error o null si ok. */
  changePassword: (currentPassword: string, newPassword: string) => Promise<string | null>
  /** Canjea el código de recuperación emitido por admin. Devuelve mensaje de error o null si ok. */
  redeemPasswordReset: (email: string, code: string, newPassword: string) => Promise<string | null>
  /** Solicita la eliminación de la cuenta. Devuelve mensaje de error o null si ok. */
  requestAccountDeletion: (reason: string) => Promise<string | null>
}

async function api(path: string, init: RequestInit = {}, token: string | null = null): Promise<{ ok: boolean; status: number; json: any }> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(init.headers as Record<string, string> ?? {}) }
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(`${ADMIN_API_BASE}${path}`, { ...init, headers })
    let json: any = null
    try {
      json = await res.json()
    } catch {
      /* sin cuerpo JSON */
    }
    return { ok: res.ok, status: res.status, json }
  } catch {
    return { ok: false, status: 0, json: null }
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      checking: false,
      error: null,

      register: async (nombre, email, password) => {
        set({ error: null })
        const r = await api('/api/auth/register', {
          method: 'POST',
          body: JSON.stringify({ nombre, email, password }),
        })
        if (r.status === 409) {
          set({ error: 'Ese correo ya está registrado. Prueba a iniciar sesión.' })
          return false
        }
        if (!r.ok || !r.json?.token) {
          set({
            error: r.status === 0
              ? 'No hay conexión con el servidor.'
              : (r.status === 400 && typeof r.json?.error === 'string' ? r.json.error : 'No se pudo crear la cuenta. Intenta de nuevo.')
          })
          return false
        }
        set({ token: r.json.token, user: r.json.user, checking: false })
        return true
      },

      login: async (email, password) => {
        set({ error: null })
        const r = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        })
        if (r.status === 401) {
          set({ error: 'Correo o contraseña incorrectos.' })
          return false
        }
        if (!r.ok || !r.json?.token) {
          set({ error: r.status === 0 ? 'No hay conexión con el servidor.' : 'No se pudo iniciar sesión. Intenta de nuevo.' })
          return false
        }
        set({ token: r.json.token, user: r.json.user, checking: false })
        return true
      },

      logout: () => {
        const { token } = get()
        if (token) void api('/api/auth/logout', { method: 'POST' }, token)
        set({ token: null, user: null, error: null })
      },

      validateSession: async () => {
        const { token } = get()
        if (!token) return
        set({ checking: true })
        const r = await api('/api/me', {}, token)
        if (r.ok && r.json?.user) {
          set({ user: r.json.user, checking: false })
        } else {
          // Token inválido o expirado: limpiar sesión local.
          set({ token: null, user: null, checking: false })
        }
      },

      clearError: () => set({ error: null }),

      changePassword: async (currentPassword, newPassword) => {
        const { token } = get()
        const r = await api('/api/auth/password', {
          method: 'PUT',
          body: JSON.stringify({ currentPassword, newPassword }),
        }, token)
        if (r.ok) {
          // El servidor conserva solo la sesión actual; refrescar el perfil.
          const me = await api('/api/me', {}, token)
          if (me.ok && me.json?.user) set({ user: me.json.user })
          return null
        }
        return r.json?.error || (r.status === 0 ? 'No hay conexión con el servidor.' : 'No se pudo cambiar la contraseña.')
      },

      redeemPasswordReset: async (email, code, newPassword) => {
        const r = await api('/api/auth/reset-password', {
          method: 'POST',
          body: JSON.stringify({ email, code, newPassword }),
        })
        if (r.ok) return null
        return r.json?.error || (r.status === 0 ? 'No hay conexión con el servidor.' : 'No se pudo restablecer la contraseña.')
      },

      requestAccountDeletion: async (reason) => {
        const { token } = get()
        const r = await api('/api/account/deletion-request', {
          method: 'POST',
          body: JSON.stringify({ reason }),
        }, token)
        if (r.ok) return null
        return r.json?.error || (r.status === 0 ? 'No hay conexión con el servidor.' : 'No se pudo enviar la solicitud.')
      },
    }),
    {
      name: 'draxel_auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ token: s.token, user: s.user }),
    }
  )
)

/** Headers de autorización para las llamadas del cliente autenticado. */
export function authHeaders(token: string | null): Record<string, string> {
  return token ? { Authorization: `Bearer ${token}` } : {}
}
