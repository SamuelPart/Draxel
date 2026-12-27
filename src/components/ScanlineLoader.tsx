import { useEffect, useState } from 'react'
import type { FC } from 'react'

/**
 * ScanlineLoader: una barra de progreso con una animación de escaneo
 * (línea horizontal que sube y baja) estilo interfaz de ciencia ficción.
 * El ancho de la barra es estado esencial (no se gatea); solo los
 * barridos decorativos (scanline/indeterminate) se desactivan con
 * prefers-reduced-motion.
 */
export const ScanlineLoader: FC<{
  progress?: number // 0-100
  label?: string
  className?: string
  color?: 'acid' | 'volt' | 'white'
  isIndeterminate?: boolean
}> = ({
  progress = 0,
  label = 'SYSTEM LOADING',
  className = '',
  color = 'acid',
  isIndeterminate = false,
}) => {
  const [dots, setDots] = useState('')
  const [reduceMotion, setReduceMotion] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduceMotion(mql.matches)
    const onChange = () => setReduceMotion(mql.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'))
    }, 500)
    return () => clearInterval(id)
  }, [])

  const colorClasses = {
    acid: 'bg-acid shadow-[0_0_15px_rgba(204,255,0,0.4)]',
    volt: 'bg-volt shadow-[0_0_15px_rgba(0,240,255,0.4)]',
    white: 'bg-white shadow-[0_0_15px_rgba(255,255,255,0.4)]',
  }

  const textColorClasses = {
    acid: 'text-acid',
    volt: 'text-volt',
    white: 'text-white',
  }

  const borderColorClasses = {
    acid: 'border-acid/20',
    volt: 'border-volt/20',
    white: 'border-white/20',
  }

  return (
    <div className={`w-full max-w-sm ${className}`}>
      {/* Etiqueta con efecto parpadeo suave */}
      <div className="mb-2 flex items-end justify-between">
        <span
          className={`font-display text-[10px] font-bold uppercase tracking-[0.2em] ${textColorClasses[color]}`}
        >
          {label}
          <span className="inline-block w-6">{dots}</span>
        </span>
        {!isIndeterminate && (
          <span className="font-display text-[10px] font-bold text-zinc-500 tabular-nums">
            {Math.round(progress)}%
          </span>
        )}
      </div>

      {/* Contenedor de la barra */}
      <div
        className={`relative h-2 overflow-hidden rounded-full border bg-ink ${borderColorClasses[color]}`}
      >
        {/* Barra de progreso */}
        <div
          className={`absolute inset-y-0 left-0 transition-all duration-300 ease-out ${
            colorClasses[color]
          } ${isIndeterminate && !reduceMotion ? 'animate-[indeterminate_1.5s_infinite_ease-in-out]' : ''}`}
          style={{ width: isIndeterminate ? '30%' : `${progress}%` }}
        >
          {/* Efecto de scanline (línea horizontal que se mueve) */}
          <div className="absolute inset-0 z-10 opacity-30">
            <div
              className={`h-full w-full bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] ${
                !reduceMotion ? 'animate-[scanline_1s_linear_infinite]' : ''
              }`}
            />
          </div>
        </div>

        {/* Rejilla de fondo sutil */}
        <div className="absolute inset-0 pointer-events-none opacity-20">
          <div className="h-full w-full bg-[linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:4px_100%]" />
        </div>
      </div>

      {/* Sombra de brillo inferior */}
      <div className="mt-2 flex justify-center opacity-40">
        <div className={`h-[1px] w-1/2 blur-[2px] ${colorClasses[color]}`} />
      </div>

      {/* Estilos inline para animaciones específicas que no están en tailwind base */}
      <style>{`
        @keyframes scanline {
          from { transform: translateX(-100%); }
          to { transform: translateX(100%); }
        }
        @keyframes indeterminate {
          0% { left: -30%; width: 30%; }
          50% { left: 40%; width: 40%; }
          100% { left: 100%; width: 30%; }
        }
      `}</style>
    </div>
  )
}
