import { useEffect, useRef } from 'react'
import { Player, type PlayerRef } from '@remotion/player'
import { HeroHyperframe, type HeroProps } from '../remotion/HeroHyperframe'
import { useInView } from '../hooks/useInView'
import { formatPEN } from '../lib/utils'
import { PRODUCTS } from '../data/catalogData'

const featured = PRODUCTS.find((p) => p.id === 'volt-runner-x1') ?? PRODUCTS[0]

const INPUT: HeroProps = {
  kicker: 'Drop 01 · Lanzamiento',
  name: featured.nombre,
  price: formatPEN(featured.precio),
  image: featured.imagen,
}

/** Hero en Remotion: se pausa fuera de pantalla y con "reducir movimiento". */
export function HeroShowcase() {
  const playerRef = useRef<PlayerRef>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const inView = useInView(wrap, 0.25)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!inView || reduce) playerRef.current?.pause()
    else playerRef.current?.play()
  }, [inView])

  return (
    <div ref={wrap} className="mx-auto max-w-7xl px-4 pt-24 md:px-8">
      <div className="glass overflow-hidden rounded-3xl">
        <Player
          ref={playerRef}
          component={HeroHyperframe}
          inputProps={INPUT}
          durationInFrames={180}
          fps={30}
          compositionWidth={1280}
          compositionHeight={720}
          style={{ width: '100%', aspectRatio: '16 / 9' }}
          autoPlay
          loop
          clickToPlay={false}
          controls={false}
        />
      </div>
    </div>
  )
}
