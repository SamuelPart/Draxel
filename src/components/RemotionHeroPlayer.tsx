import { useEffect, useRef, useState } from 'react'
import type { FC } from 'react'
import { Player } from '@remotion/player'
import type { PlayerRef, PlayerPropsWithoutZod } from '@remotion/player'
import { HeroDrop } from '../remotion/HeroDrop'
import type { HeroDropProps } from '../remotion/HeroDrop'
import { Pause, Play } from 'lucide-react'

const DEFAULTS: HeroDropProps = { headline: 'DRAXEL', sub: 'Drops de alto impacto', accent: '#ccff00' }
const WIDTH = 1280
const HEIGHT = 720
const FPS = 30
const DURATION = 300

/** Props tipados del Player sin schema zod. */
const playerProps: PlayerPropsWithoutZod<HeroDropProps> = {
  component: HeroDrop,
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

export const RemotionHeroPlayer: FC = () => {
  const ref = useRef<PlayerRef>(null)
  const [playing, setPlaying] = useState(true)

  useEffect(() => {
    const p = ref.current
    if (!p) return
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    p.addEventListener('play', onPlay)
    p.addEventListener('pause', onPause)
    return () => {
      p.removeEventListener('play', onPlay)
      p.removeEventListener('pause', onPause)
    }
  }, [])

  return (
    <div className="relative overflow-hidden rounded-3xl glass ring-1 ring-white/10 shadow-[0_40px_120px_-30px_rgba(204,255,0,0.25)]">
      <div className="aspect-[16/9] w-full">
        <Player ref={ref} {...playerProps} />
      </div>

      {/* Overlay de control */}
      <button
        type="button"
        onClick={() => ref.current?.toggle()}
        aria-label={playing ? 'Pausar' : 'Reproducir'}
        className="group absolute bottom-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 backdrop-blur-md ring-1 ring-white/15 transition hover:bg-acid hover:text-ink"
      >
        {playing ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 translate-x-[1px]" />}
      </button>

      <div className="pointer-events-none absolute left-5 top-5 flex items-center gap-2">
        <span className="h-2 w-2 animate-glow rounded-full bg-acid shadow-[0_0_12px_#ccff00]" />
        <span className="font-display text-xs uppercase tracking-[0.3em] text-white/70">
          Live · Remotion
        </span>
      </div>
    </div>
  )
}
