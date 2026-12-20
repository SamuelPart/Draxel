import type { FC } from 'react'
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'

export type HeroDropProps = {
  headline: string
  sub: string
  accent: string
}

/**
 * Secuencia: 0-59 "revelado" de la palabra, 60-70 whip-pan, 70-140 sub + CTA,
 * 140-150 whip-pan, 150-300 hold con cámara 3D lenta y parallax.
 */
export const HeroDrop: FC<HeroDropProps> = ({ headline, sub, accent }) => {
  const frame = useCurrentFrame()
  const { fps, durationInFrames } = useVideoConfig()

  // ——— Cámara 3D simulada: deriva lenta + dos whip-pans ———
  const camY = interpolate(frame, [0, 60, 70, 140, 150, durationInFrames], [0, 0, 26, 0, -22, 0])
  const camX = interpolate(frame, [0, 60, 70, 140, 150, durationInFrames], [0, 0, -30, 0, 24, 0])
  const camZ = interpolate(frame, [0, durationInFrames], [0, 120])
  const camRotY = interpolate(frame, [0, durationInFrames], [-4, 4])
  const camRotX = interpolate(frame, [0, durationInFrames], [3, -2])

  // Sacudida de whip-pan sobre la cámara
  const shake = interpolate(frame, [58, 64, 70, 138, 144, 150], [0, 0, 46, 0, 46, 0], {
    extrapolateRight: 'clamp',
  })

  const scene = frame < 70 ? 0 : frame < 150 ? 1 : 2

  // ——— Revelado de tipografía cinética (por carácter) ———
  const letters = headline.split('')
  const letterStart = 6

  // ——— Sub + CTA: entran con spring tras el primer whip ———
  const subSpring = spring({
    frame: frame - 72,
    fps,
    config: { damping: 20, stiffness: 160, mass: 0.9 },
  })

  // ——— Parallax: capas en profunidad ———
  const p1 = interpolate(frame, [0, durationInFrames], [0, 40]) // capa lejana
  const p2 = interpolate(frame, [0, durationInFrames], [0, 110]) // capa media
  const p3 = interpolate(frame, [0, durationInFrames], [0, 220]) // capa cercana

  return (
    <AbsoluteFill
      style={{
        background: 'radial-gradient(ellipse 80% 60% at 50% 30%, #15151d 0%, #09090b 70%)',
        perspective: 1200,
        overflow: 'hidden',
      }}
    >
      {/* Capa parallax lejana: rejilla ciber */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          transform: `translate(${camX * 0.2 - p1 * 0.2}px, ${camY * 0.2 + p1 * 0.2}px)`,
          opacity: 0.5,
        }}
      />

      {/* Capa media: halos de neón */}
      <AbsoluteFill
        style={{
          transform: `translate(${camX * 0.5 - p2 * 0.4}px, ${camY * 0.5 + p2 * 0.4}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '12%',
            top: '18%',
            width: 520,
            height: 520,
            background: `radial-gradient(circle, ${accent}33 0%, transparent 70%)`,
            filter: 'blur(60px)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '8%',
            bottom: '10%',
            width: 420,
            height: 420,
            background: 'radial-gradient(circle, #00f0ff2e 0%, transparent 70%)',
            filter: 'blur(50px)',
          }}
        />
      </AbsoluteFill>

      {/* Escena central: cámara 3D + shake */}
      <AbsoluteFill
        style={{
          transform: `translate3d(${camX + shake}px, ${camY}px, ${camZ}px) rotateY(${camRotY}deg) rotateX(${camRotX}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Bloque 3D de "drop card" */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: 420,
            height: 520,
            marginLeft: -210,
            marginTop: -260,
            transform: 'translateZ(40px)',
            background: `linear-gradient(145deg, #15151a 0%, #0c0c0f 100%)`,
            border: `1px solid ${accent}55`,
            borderRadius: 28,
            boxShadow: `0 40px 120px -20px ${accent}26, 0 0 0 1px rgba(255,255,255,0.04) inset`,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 18,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              font: '700 120px/1 "Space Grotesk", sans-serif',
              color: accent,
              letterSpacing: '-0.04em',
              textShadow: `0 0 40px ${accent}66`,
            }}
          >
            {'◈'}
          </div>
          <div
            style={{
              font: '600 28px/1 "Space Grotesk", sans-serif',
              color: '#fff',
              letterSpacing: '0.32em',
            }}
          >
            NEW DROP
          </div>
          <div
            style={{
              font: '500 15px/1.5 Inter, sans-serif',
              color: 'rgba(255,255,255,0.55)',
              padding: '0 34px',
              textAlign: 'center',
            }}
          >
            Edición limitada. Solo esta semana.
          </div>
        </div>

        {/* Tipografía cinética: headline por letras */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            top: '50%',
            marginTop: -140,
            display: 'flex',
          }}
        >
          {letters.map((ch, i) => {
            const t = spring({
              frame: frame - letterStart - i * 2,
              fps,
              config: { damping: 16, stiffness: 200, mass: 1 },
            })
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  font: '700 110px/0.95 "Space Grotesk", sans-serif',
                  color: '#fff',
                  letterSpacing: '-0.03em',
                  transform: `translateY(${(1 - t) * 90}px) scale(${0.6 + t * 0.4}) rotate(${(1 - t) * 8}deg)`,
                  opacity: t,
                  willChange: 'transform',
                }}
              >
                {ch}
              </span>
            )
          })}
        </div>

        {/* Sub + CTA (aparecen tras whip #1) */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            top: 'calc(50% + 60px)',
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            transform: `translateY(${(1 - subSpring) * 40}px)`,
            opacity: subSpring,
          }}
        >
          <div
            style={{
              font: '500 22px/1 Inter, sans-serif',
              color: 'rgba(255,255,255,0.8)',
              maxWidth: 380,
            }}
          >
            {sub}
          </div>
          <div
            style={{
              font: '600 15px/1 Inter, sans-serif',
              color: '#09090b',
              background: accent,
              padding: '12px 22px',
              borderRadius: 999,
              letterSpacing: '0.04em',
              boxShadow: `0 0 30px ${accent}55`,
            }}
          >
            VER DROP →
          </div>
        </div>
      </AbsoluteFill>

      {/* Capa cercana: scanline + partículas que pasan "cerca" de cámara */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          transform: `translate(${camX - p3}px, ${camY + p3}px)`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'repeating-linear-gradient(0deg, transparent 0px, transparent 3px, rgba(0,0,0,0.12) 4px)',
            opacity: 0.5,
          }}
        />
        {[
          { x: '18%', y: '72%', s: 6, c: accent },
          { x: '78%', y: '26%', s: 4, c: '#00f0ff' },
          { x: '55%', y: '82%', s: 8, c: '#fff' },
          { x: '30%', y: '30%', s: 5, c: accent },
        ].map((p, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: p.x,
              top: p.y,
              width: p.s,
              height: p.s,
              borderRadius: 999,
              background: p.c,
              boxShadow: `0 0 12px 2px ${p.c}66`,
              opacity: scene >= 1 ? 1 : 0.4,
            }}
          />
        ))}
      </AbsoluteFill>

      {/* Barra de progreso sutil */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          bottom: 0,
          height: 3,
          width: `${(frame / durationInFrames) * 100}%`,
          background: accent,
          boxShadow: `0 0 12px ${accent}`,
        }}
      />
    </AbsoluteFill>
  )
}
