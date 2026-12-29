import { useEffect, useState, type RefObject } from 'react'

/** Devuelve true mientras el elemento esté visible en el viewport. */
export function useInView<T extends Element>(ref: RefObject<T | null>, threshold = 0) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
  return inView
}
