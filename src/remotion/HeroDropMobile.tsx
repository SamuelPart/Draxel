import type { FC } from 'react'
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion'

export type HeroDropMobileProps = {
  headline: string
  sub: string
  accent: string
}

/**
 * Rediseño del Hero Móvil: Estilo "Cyber Glitch / TikTok Story"
 *  - Tipografía gigante que sangra (oversized).
 *  - Efectos de glitch cromático y scanlines agresivos.
 *  - Layout vertical dinámico con cortes rápidos.
 */
export const HeroDropMobile: FC<HeroDropMobileProps> = ({
  headline,
  sub,
  accent,
}) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  // Ciclo de glitch (cada 60 frames)
  const glitchActive = (frame % 60) > 54
  const glitchOffset = glitchActive ? (Math.random() - 0.5) * 40 : 0

  // Movimiento de fondo "VHS"
  const scanY = interpolate(frame % 20, [0, 20], [0, 100])

  // Revelado de Headline (Oversized & Bleeding)
  const entry = spring({
    frame,
    fps,
    config: { damping: 12, stiffness: 100 },
  })

  // Escala de impacto en cortes
  const scale = interpolate(
    frame % 30,
    [0, 5, 30],
    [1, 1.05, 1],
    { extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }
  )

  return (
    <AbsoluteFill style={{ backgroundColor: '#09090b', overflow: 'hidden' }}>
      {/* Capa 1: Fondo Cyber-Grid con Glitch */}
      <AbsoluteFill
        style={{
          background: `
            linear-gradient(to right, rgba(204,255,0,0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(204,255,0,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          opacity: 0.3,
          transform: `scale(${scale}) translateX(${glitchOffset * 0.2}px)`,
        }}
      />

      {/* Capa 2: Scanlines "VHS" */}
      <AbsoluteFill
        style={{
          background: `repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 240, 255, 0.05) 3px)`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: `${scanY}%`,
          left: 0,
          right: 0,
          height: 2,
          background: 'rgba(255,255,255,0.1)',
          boxShadow: '0 0 20px rgba(255,255,255,0.2)',
        }}
      />

      {/* Capa 3: Headline Gigante (Vertical & Bleeding) */}
      <div
        style={{
          position: 'absolute',
          top: '20%',
          left: '-5%',
          width: '110%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transform: `rotate(-5deg) translateY(${(1 - entry) * 100}px)`,
          opacity: entry,
        }}
      >
        {headline.split('').map((char, i) => (
          <div
            key={i}
            style={{
              font: '900 180px/0.8 "Space Grotesk", sans-serif',
              color: i % 2 === 0 ? '#fff' : 'transparent',
              WebkitTextStroke: i % 2 === 0 ? 'none' : `2px ${accent}`,
              letterSpacing: '-0.05em',
              textShadow: i % 2 === 0 ? `10px 10px 0px ${accent}44` : 'none',
              transform: `translateX(${glitchActive && i % 2 === 0 ? glitchOffset : 0}px)`,
            }}
          >
            {char}
          </div>
        ))}
      </div>

      {/* Capa 4: Elementos de UI Estilo "Viewfinder" */}
      <AbsoluteFill style={{ padding: 30, border: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ font: 'monospace', color: accent, fontSize: 14 }}>
          REC [●] 00:00:{Math.floor(frame / 30).toString().padStart(2, '0')}
        </div>
        <div style={{ position: 'absolute', bottom: 30, right: 30, font: 'monospace', color: '#fff', fontSize: 14, textAlign: 'right' }}>
          ISO 800<br />
          F 1.8<br />
          <span style={{ color: accent }}>SHUTTER 1/4000</span>
        </div>
      </AbsoluteFill>

      {/* Capa 5: Subtitle + CTA (Aparecen con retraso) */}
      <div
        style={{
          position: 'absolute',
          bottom: '15%',
          left: 0,
          right: 0,
          padding: '0 40px',
          opacity: interpolate(frame, [40, 60], [0, 1]),
          transform: `translateY(${interpolate(frame, [40, 60], [20, 0], { extrapolateLeft: 'clamp' })}px)`,
        }}
      >
        <div style={{
          background: accent,
          color: '#000',
          padding: '4px 12px',
          display: 'inline-block',
          fontSize: 12,
          fontWeight: 800,
          letterSpacing: 2,
          marginBottom: 10
        }}>
          LIMITED DROP
        </div>
        <h2 style={{ font: '700 32px/1.1 Inter, sans-serif', color: '#fff', marginBottom: 12 }}>
          {sub}
        </h2>
        <div style={{ width: 40, height: 4, background: accent, marginBottom: 20 }} />

        <div style={{
          border: `2px solid #fff`,
          color: '#fff',
          padding: '16px',
          textAlign: 'center',
          fontSize: 16,
          fontWeight: 700,
          letterSpacing: 1
        }}>
          EXPLORAR AHORA →
        </div>
      </div>

      {/* Flash de impacto (cada 30 frames) */}
      {frame % 30 < 2 && (
        <AbsoluteFill style={{ backgroundColor: 'rgba(255,255,255,0.05)' }} />
      )}
    </AbsoluteFill>
  )
}
