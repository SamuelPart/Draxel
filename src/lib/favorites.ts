import { useCallback, useState } from 'react'

const STORAGE_KEY = 'draxel-guardados'

/** Lee los ids guardados; ignora datos corruptos o no disponibles (modo privado). */
function leer(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const data: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

function guardar(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Sin almacenamiento disponible: los favoritos solo duran la sesión.
  }
}

/** Favoritos del catálogo, guardados en localStorage del navegador. */
export function useFavorites() {
  const [ids, setIds] = useState<string[]>(leer)

  const toggle = useCallback((id: string) => {
    setIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
      guardar(next)
      return next
    })
  }, [])

  const clear = useCallback(() => {
    guardar([])
    setIds([])
  }, [])

  return { ids, set: new Set(ids), toggle, clear }
}
