import type { FC } from 'react'

/**
 * Monograma DRAXEL: una "D" en serif dentro de un marco doble y fino.
 * Se usa solo (favicon, espacios reducidos) o junto al wordmark.
 */
export const LogoMark: FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 40 40"
    className={className}
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <rect x="0.75" y="0.75" width="38.5" height="38.5" stroke="currentColor" strokeWidth="1.5" />
    <rect x="4.5" y="4.5" width="31" height="31" stroke="currentColor" strokeWidth="0.6" opacity="0.4" />
    <text
      x="20.5"
      y="27"
      textAnchor="middle"
      fill="currentColor"
      fontFamily="'Cormorant Garamond', 'Times New Roman', serif"
      fontSize="23"
      fontWeight="600"
    >
      D
    </text>
  </svg>
)

interface LogoProps {
  /** `full`: monograma + wordmark · `mark`: solo monograma */
  variant?: 'full' | 'mark'
  className?: string
}

/** Logo principal de DRAXEL (monograma en bronce + wordmark en serif). */
export const Logo: FC<LogoProps> = ({ variant = 'full', className = '' }) => (
  <span className={`inline-flex items-center gap-3 text-ink ${className}`}>
    <LogoMark className="h-9 w-9 shrink-0 text-accent" />
    {variant === 'full' && (
      <span className="font-display text-[1.4rem] font-semibold leading-none tracking-[0.32em]">
        DRAXEL
      </span>
    )}
  </span>
)
