import { Suspense, useEffect, useRef } from 'react'
import Spline from '@splinetool/react-spline'
import { ScanlineLoader } from '../ScanlineLoader'

interface SplineSceneProps {
  scene: string
  className?: string
}

/**
 * Envolvente de @splinetool/react-spline para el hero:
 * - Suspense + fallback .loader mientras carga el .splinecode.
 * - Parallax 3D suave: el contenedor (y con él la escena / el robot) "mire"
 *   al cursor. La API pública del runtime no expone la cámara de la escena,
 *   así que se aplica en el DOM con perspective + rotación amortiguada.
 */
export function SplineScene({ scene, className }: SplineSceneProps) {
  const parallaxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = parallaxRef.current
    if (!el) return

    let raf = 0
    let curX = 0
    let curY = 0
    let targetX = 0
    let targetY = 0

    const onMove = (e: MouseEvent) => {
      // Normalizado a -1..1 respecto al viewport.
      targetX = (e.clientX / window.innerWidth) * 2 - 1
      targetY = (e.clientY / window.innerHeight) * 2 - 1
    }

    const tick = () => {
      // Lerp: se acerca suavemente a la posición del cursor.
      curX += (targetX - curX) * 0.06
      curY += (targetY - curY) * 0.06
      el.style.transform = `perspective(900px) rotateX(${(-curY * 4).toFixed(2)}deg) rotateY(${(curX * 6).toFixed(2)}deg) scale(1.04)`
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(tick)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
      el.style.transform = ''
    }
  }, [])

  return (
    <div className={className}>
      <div
        ref={parallaxRef}
        className="h-full w-full will-change-transform"
        style={{ transform: 'perspective(900px) scale(1.04)' }}
      >
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center">
              <ScanlineLoader isIndeterminate color="accent" label="SYSTEM LOADING" className="max-w-[240px]" />
            </div>
          }
        >
          <Spline scene={scene} className="h-full w-full" />
        </Suspense>
      </div>
    </div>
  )
}
