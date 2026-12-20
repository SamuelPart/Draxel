import type { FC, ReactNode } from 'react'

interface MarqueeProps {
  items: ReactNode[]
  className?: string
  /** keyframe de desplazamiento horizontal, ej. "animate-marquee" */
  speedClass?: string
}

/** Carrusel infinito: el contenido se duplica y se traduce -50% en loop. */
export const Marquee: FC<MarqueeProps> = ({ items, className = '', speedClass = 'animate-marquee' }) => {
  const half = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it, i) => (
        <div key={i} className="flex shrink-0 items-center">
          {it}
        </div>
      ))}
    </div>
  )

  return (
    <div
      className={`flex overflow-hidden ${className}`}
      style={{
        maskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
        WebkitMaskImage: 'linear-gradient(to right, transparent, black 8%, black 92%, transparent)',
      }}
    >
      <div className={`flex ${speedClass} w-max`}>
        {half(false)}
        {half(true)}
      </div>
    </div>
  )
}
