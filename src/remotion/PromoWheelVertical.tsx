import type { FC } from 'react'
import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from 'remotion'
import '@fontsource/inter/500.css'
import { HERO_VERSIONES } from '../data/heroVersiones'
import { PRODUCTS } from '../data/catalogData'
import { etiquetaUltimas, stockStatus } from '../lib/stock'
import { formatPEN } from '../lib/utils'

/**
 * Video vertical 1080×1920 de la rueda del hero: mismo giro, mismos colores y mismos datos
 * que la web. Todo depende del frame, así que se renderiza igual cada vez.
 */
const STAGE = { x: 540, y: 998 }
/** Radio de la rueda en vertical, igual que el componente con orientación vertical. */
const R = 2052
const ITEM = 1000
const STEP_DEG = 20
/** Frames que cada producto queda al frente, y frames que tarda el giro entre dos productos. */
const SEG = 75
const MOVE = 18
const INK = '#0b0b0d'

const wrap = (value: number, n: number) => ((value % n) + n) % n
const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)

/** Posición continua de la rueda: 0 = primer producto; sube en 1 con cada giro. */
const turnAt = (frame: number): number => {
  const k = Math.min(HERO_VERSIONES.length - 1, Math.floor(frame / SEG))
  if (k === 0) return 0
  const local = frame - k * SEG
  return k - 1 + easeOut(Math.min(1, local / MOVE))
}

const pill = (texto: string) => (
  <span
    style={{
      borderRadius: 999,
      background: INK,
      color: '#ffffff',
      padding: '12px 26px',
      fontFamily: 'JetBrains Mono, monospace',
      fontSize: 28,
      letterSpacing: 4,
      textTransform: 'uppercase',
    }}
  >
    {texto}
  </span>
)

export const PromoWheelVertical: FC = () => {
  const frame = useCurrentFrame()
  const n = HERO_VERSIONES.length
  const t = turnAt(frame)
  const base = Math.floor(t)
  const f = t - base

  // Fondo: mezcla suave entre el color del producto que sale y el que entra.
  const colorA = HERO_VERSIONES[wrap(base, n)].color
  const colorB = HERO_VERSIONES[wrap(base + 1, n)].color
  const fondo = `color-mix(in oklab, ${colorB} ${f * 100}%, ${colorA})`

  // Entrada: la rueda da una vuelta y se asienta en el primer producto.
  const spin = interpolate(frame, [0, 48], [-200, 0], {
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  })

  const items = HERO_VERSIONES.map((v, i) => {
    const d = wrap(i - t + n / 2, n) - n / 2
    const a = (d * STEP_DEG * Math.PI) / 180
    const x = STAGE.x + R * Math.sin(a)
    const y = STAGE.y + R * (1 - Math.cos(a))
    const s = 0.54 + 0.46 * Math.max(0, 1 - Math.abs(d))
    return (
      <Img
        key={v.id}
        src={staticFile(v.image)}
        style={{
          position: 'absolute',
          left: x - ITEM / 2,
          top: y - ITEM / 2,
          width: ITEM,
          height: ITEM,
          objectFit: 'contain',
          transform: `rotate(${d * 34}deg) scale(${s})`,
          zIndex: Math.round(100 - Math.abs(d) * 50),
          filter: 'drop-shadow(0 50px 40px rgba(0,0,0,0.22))',
        }}
      />
    )
  })

  // Nombre gigante, precio y datos: se cruzan según la cercanía de cada producto al frente.
  const textos = HERO_VERSIONES.map((v, i) => {
    const d = wrap(i - t + n / 2, n) - n / 2
    const w = Math.max(0, 1 - Math.abs(d))
    const p = PRODUCTS.find((x) => x.id === v.id)
    if (!p) return null
    const oferta = p.precioAnterior !== undefined && p.precioAnterior > p.precio
    const stock = stockStatus(p)
    return (
      <AbsoluteFill key={v.id} style={{ opacity: w }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 540,
            textAlign: 'center',
            whiteSpace: 'nowrap',
            fontFamily: 'Syne, sans-serif',
            fontWeight: 800,
            fontSize: Math.min(300, 920 / (v.nombre.length * 0.8)),
            lineHeight: 1,
            letterSpacing: -6,
            color: 'rgba(255,255,255,0.5)',
          }}
        >
          {v.nombre}
        </div>
        <div style={{ position: 'absolute', left: 90, right: 90, top: 1450 }}>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
            {p.nuevo && pill('Nuevo ingreso')}
            {oferta && pill('Oferta')}
          </div>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 76, marginTop: 24, color: INK }}>
            {formatPEN(p.precio)}
            {oferta && (
              <span style={{ fontSize: 36, marginLeft: 24, opacity: 0.6, textDecoration: 'line-through' }}>
                {formatPEN(p.precioAnterior ?? p.precio)}
              </span>
            )}
          </div>
          <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 38, lineHeight: 1.3, marginTop: 20, color: INK, maxWidth: 900 }}>
            {v.dato}
          </div>
          {stock.tipo === 'ultimas' && (
            <div style={{ fontFamily: 'Inter, sans-serif', fontSize: 36, fontWeight: 500, marginTop: 16, color: INK }}>
              {etiquetaUltimas(stock.unidades)}
            </div>
          )}
        </div>
      </AbsoluteFill>
    )
  })

  return (
    <AbsoluteFill style={{ background: `radial-gradient(120% 85% at 50% 0%, color-mix(in oklab, ${fondo} 55%, white) 0%, transparent 70%), ${fondo}`, color: INK, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 90, top: 150, fontFamily: 'JetBrains Mono, monospace', fontSize: 32, letterSpacing: 6, textTransform: 'uppercase' }}>
        Drop 01 · Lanzamiento
      </div>
      <div style={{ position: 'absolute', left: 90, top: 200, fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 120, lineHeight: 1 }}>
        Nuevos ingresos
      </div>

      <AbsoluteFill style={{ transform: `rotate(${spin}deg)`, transformOrigin: `${STAGE.x}px ${STAGE.y}px` }}>
        {items}
      </AbsoluteFill>

      {textos}

      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          bottom: 90,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          fontFamily: 'JetBrains Mono, monospace',
          zIndex: 200,
        }}
      >
        <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 52, letterSpacing: 10 }}>DRAXEL</span>
        <span style={{ fontSize: 28, textAlign: 'right', whiteSpace: 'nowrap', lineHeight: 1.35 }}>
          Consulta por WhatsApp
          <br />
          +51 935 466 580
        </span>
      </div>
    </AbsoluteFill>
  )
}
