import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { cn } from '../lib/utils'

interface Props {
  src: string
  alt: string
}

/** Foto que se acerca al tocarla (2.2×). Con el zoom activo, el punto de origen sigue al puntero. */
export function ZoomImage({ src, alt }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [zoom, setZoom] = useState(false)
  const [origen, setOrigen] = useState({ x: 50, y: 50 })

  const medir = (clientX: number, clientY: number) => {
    const r = ref.current?.getBoundingClientRect()
    if (!r) return
    setOrigen({
      x: Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - r.top) / r.height) * 100)),
    })
  }

  const alternar = (e: MouseEvent<HTMLDivElement>) => {
    medir(e.clientX, e.clientY)
    setZoom((z) => !z)
  }

  const teclado = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setZoom((z) => !z)
    }
  }

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={0}
      aria-pressed={zoom}
      aria-label={zoom ? 'Alejar foto' : 'Acercar foto'}
      onClick={alternar}
      onKeyDown={teclado}
      onPointerMove={zoom ? (e) => medir(e.clientX, e.clientY) : undefined}
      className={cn('absolute inset-0 overflow-hidden bg-obsidian', zoom ? 'cursor-zoom-out' : 'cursor-zoom-in')}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className="h-full w-full select-none object-cover transition-transform duration-300 ease-out"
        style={{ transform: zoom ? 'scale(2.2)' : 'scale(1)', transformOrigin: `${origen.x}% ${origen.y}%` }}
      />
      <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-obsidian/70 px-2.5 py-1 font-mono text-[10px] tracking-widest text-white/70">
        {zoom ? 'TOCA PARA ALEJAR' : 'TOCA PARA ACERCAR'}
      </span>
    </div>
  )
}
