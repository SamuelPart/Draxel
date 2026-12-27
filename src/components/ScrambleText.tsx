import { useEffect, useRef, useState } from 'react'
import type { FC } from 'react'

const GLYPHS = '!<>-_\\/[]{}=+*^?#░▒▓█'

/**
 * Efecto scramble: el texto "descifra" caracteres aleatorios hasta
 * revelar el destino. Dispara al entrar al viewport (o de inmediato).
 * Cuando prefers-reduced-motion está activo, muestra el texto final
 * directamente (sin descifrado animado).
 */
export const ScrambleText: FC<{
  text: string
  className?: string
  durationMs?: number
  startInView?: boolean
}> = ({ text, className = '', durationMs = 900, startInView = true }) => {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(startInView ? text : '')
  const started = useRef(false)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mql.matches)
    const onChange = () => setReduceMotion(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(text)
      return
    }
    const run = () => {
      if (started.current) return
      started.current = true
      let frame = 0
      const total = Math.max(8, Math.ceil(durationMs / 16))
      const tick = () => {
        frame++
        const progress = frame / total
        const revealed = Math.floor(progress * text.length)
        let out = ''
        for (let i = 0; i < text.length; i++) {
          if (i < revealed || text[i] === ' ') {
            out += text[i]
          } else {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          }
        }
        setDisplay(out)
        if (frame < total) {
          requestAnimationFrame(tick)
        } else {
          setDisplay(text)
        }
      }
      requestAnimationFrame(tick)
    }

    if (!startInView) {
      run()
      return
    }

    const el = ref.current
    if (!el) {
      run()
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          run()
          io.disconnect()
        }
      },
      { threshold: 0.3 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [text, startInView, durationMs, reduceMotion])

  return (
    <span ref={ref} className={className} aria-label={text}>
      {display || text}
    </span>
  )
}
