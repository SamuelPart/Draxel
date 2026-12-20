import React from 'react'
import { AbsoluteFill, interpolate, useCurrentFrame, Video, Img, staticFile } from 'remotion'

export type HeroDropMobileV2Props = {
  headline?: string
  sub?: string
} & Record<string, unknown>

export const HeroDropMobileV2: React.FC<HeroDropMobileV2Props> = ({
  headline = 'ONEPLUS BUDS',
  sub = 'Rendimiento extremo. Diseño icónico.',
}) => {
  const frame = useCurrentFrame()

  // Movimiento suave para el producto (flotación)
  const floatY = interpolate(Math.sin(frame / 30), [-1, 1], [-20, 20])
  const scale = interpolate(Math.sin(frame / 60), [-1, 1], [0.98, 1.02])

  return (
    <AbsoluteFill style={{ backgroundColor: '#000', overflow: 'hidden', fontFamily: 'Inter, sans-serif' }}>
      {/* Video de fondo atmosférico */}
      <Video
        src={staticFile('/assets/From Klickpin.com- Try these smart ways to style your easy makeup that look high-end but stay practical with aesthetic touches that photograph bea.mp4')}
        muted
        loop
        playsInline
        style={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'blur(20px) brightness(0.3)',
          transform: 'scale(1.2)',
        }}
      />

      {/* Contenedor Principal */}
      <AbsoluteFill style={{ padding: '60px 30px', justifyContent: 'center', alignItems: 'center' }}>

        {/* Imagen del Producto */}
        <Img
          src={staticFile('/assets/Auriculares OnePlus con estuche neón.png')}
          style={{
            width: '85%',
            transform: `translateY(${floatY}px) scale(${scale})`,
            filter: 'drop-shadow(0 0 40px rgba(255,255,255,0.1))',
          }}
        />

        {/* Texto elegante */}
        <div style={{ marginTop: '40px', textAlign: 'center' }}>
          <h1 style={{
            fontSize: '48px',
            fontWeight: 800,
            color: '#fff',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            margin: '0 0 16px 0',
          }}>
            {headline}
          </h1>
          <p style={{
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.6)',
            letterSpacing: '0.05em',
            maxWidth: '240px',
            margin: '0 auto',
          }}>
            {sub}
          </p>
        </div>

      </AbsoluteFill>
    </AbsoluteFill>
  )
}
