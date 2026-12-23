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
          set({ error: r.status === 0 ? 'No hay conexión con el servidor.' : 'No se pudo crear la cuenta. Intenta de nuevo.' })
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
