import { useEffect, useRef, useState } from 'react'
import type { FC } from 'react'

/**
 * Efecto de glitch CSS sutil: cuando el texto entra en el viewport,
 * aplica un pequeño desplazamiento de color rojo/cian por un momento.
 * Útil para títulos y elementos importantes.
 */
export const GlitchText: FC<{
  text: string
  className?: string
  duration?: number // ms
  delay?: number // ms
  intensity?: 'low' | 'medium' | 'high'
}> = ({
  text,
  className = '',
  duration = 400,
  delay = 0,
  intensity = 'medium',
}) => {
  const ref = useRef<HTMLSpanElement>(null)
  const [isGlitching, setIsGlitching] = useState(false)
  const [displayText, setDisplayText] = useState(text)
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mql.matches)
    const onChange = () => setReduceMotion(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  const GLITCH_OFFSETS = {
    low: { x: [0, -2, 2], y: [0, -1, 1] },
    medium: { x: [0, -3, 3, -2, 2], y: [0, -2, 2, -1, 1] },
    high: { x: [0, -4, 4, -3, 3, -2, 2], y: [0, -3, 3, -2, 2, -1, 1] },
  }

  const GLITCH_COLORS = {
    low: ['#ff003c', '#00f0ff'],
    medium: ['#ff003c', '#00f0ff', '#ccff00'],
    high: ['#ff003c', '#00f0ff', '#ccff00', '#ffffff'],
  }

  const offsets = GLITCH_OFFSETS[intensity]
  const colors = GLITCH_COLORS[intensity]

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          if (reduceMotion) {
            observer.disconnect()
            return
          }
          // Pequeño delay antes de aplicar el glitch
          setTimeout(() => {
            setIsGlitching(true)
            // Aplicar el glitch por la duración especificada
            setTimeout(() => {
              setIsGlitching(false)
            }, duration)
          }, delay)
          observer.disconnect()
        }
      },
      { threshold: 0.3, rootMargin: '-80px' },
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [text, delay, duration, intensity])

  useEffect(() => {
    setDisplayText(text)
  }, [text])

  if (!displayText) return null

  return (
    <span
      ref={ref}
      className={className}
      aria-label={text}
      style={{
        position: 'relative',
        display: 'inline-block',
      }}
    >
      {/* Capa base con glitch */}
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: isGlitching ? 1 : 0,
          clipPath: `polygon(
            ${offsets.x[0]}% 0%,
            ${100 - offsets.x[0]}% 0%,
            ${100 - offsets.x[1]}% 100%,
            ${offsets.x[1]}% 100%
          )`,
          color: colors[0],
          transform: `translateY(${offsets.y[0]}px)`,
          transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          pointerEvents: 'none',
          mixBlendMode: 'difference',
        }}
      >
        {displayText}
      </span>

      {/* Segunda capa con glitch invertido */}
      <span
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          opacity: isGlitching ? 1 : 0,
          clipPath: `polygon(
            ${100 - offsets.x[2]}% 0%,
            ${offsets.x[2]}% 0%,
            ${offsets.x[3]}% 100%,
            ${100 - offsets.x[3]}% 100%
          )`,
          color: colors[1],
          transform: `translateY(${offsets.y[1]}px)`,
          transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          pointerEvents: 'none',
          mixBlendMode: 'difference',
        }}
      >
        {displayText}
      </span>

      {/* Tercera capa con glitch adicional (opcional, para intensity high) */}
      {intensity !== 'low' && (
        <span
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: isGlitching ? 1 : 0,
            clipPath: `polygon(
              ${offsets.x[4]}% 0%,
              ${100 - offsets.x[4]}% 0%,
              ${100 - offsets.x[5]}% 100%,
              ${offsets.x[5]}% 100%
            )`,
            color: colors[2],
            transform: `translateY(${offsets.y[2]}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
            pointerEvents: 'none',
            mixBlendMode: 'difference',
          }}
        >
          {displayText}
        </span>
      )}

      {/* Capa base original */}
      <span
        style={{
          transition: 'opacity 0.15s ease-out',
          opacity: isGlitching ? 0.3 : 1,
        }}
      >
        {displayText}
      </span>
    </span>
  )
}
