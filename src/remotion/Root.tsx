import type { FC } from 'react'
import { Composition, staticFile } from 'remotion'
import '@fontsource/syne/800.css'
import '@fontsource/jetbrains-mono/400.css'
import { PromoHeroVertical, PromoFichaVertical } from './PromoVertical'
import { PromoWheelVertical } from './PromoWheelVertical'
import { PRODUCTS } from '../data/catalogData'
import { CATEGORY_LABELS } from '../types'
import { formatPEN } from '../lib/utils'

const FPS = 30
/** Hero: 6 s. Ficha: 8 s (los callouts terminan antes de 5 s). */
const HERO_FRAMES = 180
const FICHA_FRAMES = 240

const HERO = PRODUCTS.find((p) => p.id === 'sport-shorts')!

export const Root: FC = () => (
  <>
    <Composition
      id="promo-hero"
      component={PromoHeroVertical}
      durationInFrames={HERO_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
      defaultProps={{
        kicker: 'Drop 01 · Lanzamiento',
        name: HERO.nombre,
        price: formatPEN(HERO.precio),
        image: `products/${HERO.imagen.split('/').pop()}`,
      }}
    />
    <Composition
      id="promo-wheel"
      component={PromoWheelVertical}
      durationInFrames={300}
      fps={FPS}
      width={1080}
      height={1920}
    />
    {PRODUCTS.map((p) => (
      <Composition
        key={p.id}
        id={`ficha-${p.id}`}
        component={PromoFichaVertical}
        durationInFrames={FICHA_FRAMES}
        fps={FPS}
        width={1080}
        height={1920}
        defaultProps={{
          nombre: p.nombre,
          categoria: CATEGORY_LABELS[p.categoria],
          precio: formatPEN(p.precio),
          image: staticFile(p.imagen.replace(/^\//, '')),
          callouts: p.callouts,
        }}
      />
    ))}
  </>
)
