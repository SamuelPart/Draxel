import type { FC } from 'react'
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { ProductSpecMotion } from './ProductSpecMotion'
import type { Callout } from '../types'

const CONTACT = '+51 935 466 580'

/** Marca y llamada a la acción comunes a todos los videos verticales. */
const Footer: FC<{ opacity: number }> = ({ opacity }) => (
  <div
    style={{
      position: 'absolute',
      left: 90,
      right: 90,
      bottom: 150,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      opacity,
      fontFamily: 'JetBrains Mono, monospace',
    }}
  >
    <div>
      <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 64, letterSpacing: 12 }}>DRAXEL</div>
      <div style={{ fontSize: 28, color: '#06B6D4', marginTop: 12, letterSpacing: 3 }}>Escríbenos por WhatsApp</div>
    </div>
    <div style={{ fontSize: 30, color: '#ffffff' }}>{CONTACT}</div>
  </div>
)

export interface PromoHeroProps {
  kicker: string
  name: string
  price: string
  image: string
}

/** Hero vertical 1080×1920: el producto flota con reflejo ámbar y tipografía cinética. */
export const PromoHeroVertical: FC<PromoHeroProps> = ({ kicker, name, price, image }) => {
  const frame = useCurrentFrame()
  const { fps, durationInFrames, width } = useVideoConfig()

  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } })
  const levitate = Math.sin((frame / fps) * Math.PI) * 26
  const tilt = Math.sin((frame / fps) * Math.PI * 0.5) * 4
  const drift = interpolate(frame, [0, durationInFrames], [0, -width * 1.6])
  const textIn = spring({ frame: frame - 20, fps, config: { damping: 200 } })

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 38%, #1a1409, #060608 65%)', color: '#ffffff', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          top: 170,
          left: drift,
          whiteSpace: 'nowrap',
          fontFamily: 'Syne, sans-serif',
          fontWeight: 800,
          fontSize: 380,
          letterSpacing: -4,
          color: 'rgba(255,255,255,0.05)',
        }}
      >
        NEXT-GEN DROP NEXT-GEN DROP
      </div>

      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 30% at 50% 45%, rgba(245,158,11,${0.22 + 0.08 * Math.sin(frame / 12)}), transparent 70%)`,
        }}
      />

      <Img
        src={staticFile(image)}
        style={{
          position: 'absolute',
          left: '50%',
          top: 620,
          width: 860,
          opacity: enter,
          transform: `translate(-50%, calc(-50% + ${levitate - (1 - enter) * 200}px)) rotate(${tilt}deg) scale(${0.9 + 0.1 * enter})`,
          filter: 'drop-shadow(0 60px 80px rgba(0,0,0,0.7))',
        }}
      />

      <div style={{ position: 'absolute', left: 90, right: 90, top: 1090, opacity: textIn, transform: `translateY(${(1 - textIn) * 40}px)` }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 34, color: '#06B6D4', letterSpacing: 6, textTransform: 'uppercase' }}>
          {kicker}
        </div>
        <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 116, lineHeight: 0.98, marginTop: 20 }}>{name}</div>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 58, color: '#F59E0B', marginTop: 28 }}>{price}</div>
      </div>

      <Footer opacity={textIn} />
    </AbsoluteFill>
  )
}

export interface PromoFichaProps {
  nombre: string
  categoria: string
  precio: string
  image: string
  callouts: Callout[]
}

/** Ficha vertical 1080×1920: zoom y callouts técnicos sobre la foto, con nombre y precio abajo. */
export const PromoFichaVertical: FC<PromoFichaProps> = ({ nombre, categoria, precio, image, callouts }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const textIn = spring({ frame: frame - 6, fps, config: { damping: 200 } })

  return (
    <AbsoluteFill style={{ background: '#060608', color: '#ffffff', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 40, top: 110, width: 1000, height: 1000 }}>
        <ProductSpecMotion image={image} callouts={callouts} />
      </div>

      <div style={{ position: 'absolute', left: 90, right: 90, top: 1160, opacity: textIn, transform: `translateY(${(1 - textIn) * 30}px)` }}>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 32, color: '#06B6D4', letterSpacing: 6, textTransform: 'uppercase' }}>
          {categoria}
        </div>
        <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 104, lineHeight: 1, marginTop: 18 }}>{nombre}</div>
        <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 52, color: '#F59E0B', marginTop: 24 }}>{precio}</div>
      </div>

      <Footer opacity={textIn} />
    </AbsoluteFill>
  )
}
