import type { FC } from 'react'
import { AbsoluteFill, Img, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'

export interface HeroProps {
  kicker: string
  name: string
  price: string
  image: string
}

/** Partículas deterministas: el mismo patrón en cada render. */
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  x: (i * 73) % 100,
  y: (i * 41) % 100,
  z: 0.3 + ((i * 17) % 70) / 100,
}))

/** Hero de 6 s (180 fotogramas a 30 fps): levitación, tipografía cinética y reflejos. */
export const HeroHyperframe: FC<HeroProps> = ({ kicker, name, price, image }) => {
  const frame = useCurrentFrame()
  const { fps, durationInFrames, width, height } = useVideoConfig()

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } })
  const levitate = Math.sin((frame / fps) * Math.PI) * 18
  const tilt = Math.sin((frame / fps) * Math.PI * 0.5) * 4
  const drift = interpolate(frame, [0, durationInFrames], [0, -height * 2.2])
  const flash = interpolate(frame % 90, [0, 12, 30], [0, 0.5, 0.15], { extrapolateRight: 'clamp' })
  const reflectX = interpolate(frame, [0, durationInFrames], [25, 75])

  return (
    <AbsoluteFill style={{ background: '#060608', color: '#ffffff', overflow: 'hidden' }}>
      {/* Tipografía cinética de fondo */}
      <div
        style={{
          position: 'absolute',
          top: '10%',
          left: drift,
          whiteSpace: 'nowrap',
          fontFamily: 'Syne, sans-serif',
          fontWeight: 800,
          fontSize: height * 0.34,
          letterSpacing: -height * 0.012,
          color: 'rgba(255,255,255,0.045)',
        }}
      >
        NEXT-GEN DROP NEXT-GEN DROP
      </div>

      {/* Reflejo de luz ámbar */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 40% 35% at ${reflectX}% 35%, rgba(245,158,11,${0.18 + flash}), transparent 70%)`,
        }}
      />

      {/* Partículas en profundidad */}
      {PARTICLES.map((p, i) => {
        const dy = (frame * p.z * 0.8) % 100
        const size = 4 * p.z * 4
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${p.x}%`,
              top: `${(p.y - dy + 100) % 100}%`,
              width: size,
              height: size,
              borderRadius: '50%',
              background: '#06B6D4',
              opacity: 0.25 * p.z,
            }}
          />
        )
      })}

      {/* Producto con levitación física */}
      <Img
        src={image}
        style={{
          position: 'absolute',
          left: '62%',
          top: '50%',
          width: height * 0.82,
          opacity: enter,
          transform: `translate(-50%, calc(-50% + ${levitate - (1 - enter) * 160}px)) rotate(${tilt}deg) scale(${0.9 + 0.1 * enter})`,
          filter: 'drop-shadow(0 60px 80px rgba(0,0,0,0.7))',
        }}
      />

      {/* Texto */}
      <div style={{ position: 'absolute', left: width * 0.06, bottom: height * 0.12, maxWidth: width * 0.42 }}>
        <div
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: height * 0.028,
            color: '#06B6D4',
            letterSpacing: 4,
            textTransform: 'uppercase',
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: height * 0.085,
            lineHeight: 0.95,
            marginTop: 14,
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontFamily: 'JetBrains Mono, monospace',
            fontSize: height * 0.04,
            color: '#F59E0B',
            marginTop: 18,
          }}
        >
          {price}
        </div>
      </div>
    </AbsoluteFill>
  )
}
