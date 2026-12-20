import { useRef } from 'react'
import type { FC } from 'react'
import { Player } from '@remotion/player'
import type { PlayerRef, PlayerPropsWithoutZod } from '@remotion/player'
import { HeroDropMobileV2 } from '../remotion/HeroDropMobileV2'
import type { HeroDropMobileV2Props } from '../remotion/HeroDropMobileV2'

const DEFAULTS: HeroDropMobileV2Props = {
  headline: 'DRAXEL',
  sub: 'Drops de alto impacto',
  accent: '#ccff00',
}
const WIDTH = 1080
const HEIGHT = 1920
const FPS = 30
const DURATION = 300

/**
 * Reproductor 9:16 (1080×1920) exclusivo del hero móvil.
 * Mismo control de play/pause y chip "Live · Remotion" que el de escritorio.
 */
const playerProps: PlayerPropsWithoutZod<HeroDropMobileV2Props> = {
  component: HeroDropMobileV2,
  compositionWidth: WIDTH,
  compositionHeight: HEIGHT,
  durationInFrames: DURATION,
  fps: FPS,
  inputProps: DEFAULTS,
  autoPlay: true,
  loop: true,
  initiallyMuted: true,
  controls: false,
  clickToPlay: true,
  style: { width: '100%', height: '100%' },
}

export const RemotionMobilePlayer: FC = () => {
  const ref = useRef<PlayerRef>(null)

  /**
   * Hero móvil limpio y premium: sin chip "Live", sin botón play,
   * sin anillo ni sombra — solo la composición a sangre completa.
   * Un toque sobre el área pausa/reanuda silenciosamente (clickToPlay).
   */
  return (
    <div className="relative mx-auto w-full max-w-sm overflow-hidden">
      <div className="aspect-[9/16] w-full bg-ink">
        <Player ref={ref} {...playerProps} />
      </div>

      {/* Velo degradado que funde el hero con el resto de la página */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink to-transparent" />
    </div>
  )
}
