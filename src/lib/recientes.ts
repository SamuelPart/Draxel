import { useCallback, useState } from 'react'

const STORAGE_KEY = 'draxel-vistos'
export const MAX_VISTOS = 8

/** Lee los ids vistos; ignora datos corruptos o no disponibles. */
function leer(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const data: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(data) ? data.filter((x): x is string => typeof x === 'string').slice(0, MAX_VISTOS) : []
  } catch {
    return []
  }
}

function guardar(ids: string[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Sin almacenamiento disponible: la lista solo dura la sesión.
  }
}

/** Productos abiertos recientemente, del más reciente al más antiguo. */
export function useRecientes() {
  const [ids, setIds] = useState<string[]>(leer)

  const registrar = useCallback((id: string) => {
    setIds((prev) => {
      const next = [id, ...prev.filter((x) => x !== id)].slice(0, MAX_VISTOS)
      guardar(next)
      return next
    })
  }, [])

  return { ids, registrar }
}
