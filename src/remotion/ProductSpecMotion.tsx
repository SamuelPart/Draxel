import type { FC } from 'react'
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from 'remotion'
import type { Callout } from '../types'

export interface SpecProps {
  image: string
  callouts: Callout[]
}

/** Composición cuadrada. Coordenadas del SVG = píxeles de la composición. */
const SIZE = 800

/**
 * Zoom cinematográfico lento y tres líneas vectoriales (strokeDashoffset) que
 * apuntan a las características técnicas del producto. Duración: 150 fotogramas.
 */
export const ProductSpecMotion: FC<SpecProps> = ({ image, callouts }) => {
  const frame = useCurrentFrame()
  const { durationInFrames, fps } = useVideoConfig()

  const zoom = interpolate(frame, [0, durationInFrames], [1, 1.12], {
    easing: Easing.inOut(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })
  const enter = spring({ frame, fps, config: { damping: 200 } })

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #16161d, #060608 70%)' }}>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 50%' }}>
        {/* <img> nativo: si la foto falta no bloquea el render con delayRender. */}
        <img src={image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: enter }} />
      </AbsoluteFill>

      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        {callouts.map((c, i) => {
          const start = 30 + i * 28
          const p = interpolate(frame, [start, start + 30], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.out(Easing.cubic),
          })
          const px = (c.x / 100) * SIZE
          const py = (c.y / 100) * SIZE
          const left = c.x < 50
          const ly = 140 + i * 220
          const lx = left ? 60 : SIZE - 60
          const elbow = left ? 130 : SIZE - 130
          return (
            <g key={c.label}>
              <path
                d={`M ${lx} ${ly} L ${elbow} ${ly} L ${px} ${py}`}
                fill="none"
                stroke="#06B6D4"
                strokeWidth={2}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - p}
              />
              <circle cx={px} cy={py} r={6} fill="#06B6D4" opacity={p} />
              <circle cx={px} cy={py} r={14} fill="none" stroke="#06B6D4" strokeWidth={1} opacity={p * 0.6} />
            </g>
          )
        })}
      </svg>

      {callouts.map((c, i) => {
        const start = 30 + i * 28
        const textOpacity = interpolate(frame, [start + 24, start + 36], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
        const left = c.x < 50
        const top = ((140 + i * 220 - 34) / SIZE) * 100
        return (
          <div
            key={c.label}
            style={{
              position: 'absolute',
              top: `${top}%`,
              ...(left ? { left: '7%' } : { right: '7%', textAlign: 'right' as const }),
              opacity: textOpacity,
              fontFamily: 'JetBrains Mono, monospace',
              color: '#ffffff',
            }}
          >
            <div style={{ fontSize: 15, letterSpacing: 3, textTransform: 'uppercase', color: '#06B6D4' }}>{c.label}</div>
            <div style={{ fontSize: 26, marginTop: 6 }}>{c.value}</div>
          </div>
        )
      })}
    </AbsoluteFill>
  )
}
