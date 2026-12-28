import type { FC } from 'react'

/**
 * Antes era un efecto glitch cyberpunk. La identidad "Atelier" es sobria, así que
 * el componente se conserva por compatibilidad y ahora solo renderiza el texto.
 */
export const GlitchText: FC<{
  text: string
  className?: string
  duration?: number
  delay?: number
  intensity?: 'low' | 'medium' | 'high'
}> = ({ text, className = '' }) => <span className={className}>{text}</span>
