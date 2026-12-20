import { Composition } from 'remotion'
import { HeroDrop } from './HeroDrop'
import { HeroDropMobileV2 } from './HeroDropMobileV2'

/**
 * Componente raíz para @remotion/player: declara las composiciones
 * que el <Player> puede renderizar. No requiere registro de root.
 */
export const Root = () => (
  <>
    <Composition
      id="HeroDrop"
      component={HeroDrop}
      durationInFrames={300}
      fps={30}
      width={1280}
      height={720}
      defaultProps={{ headline: 'DRAXEL', sub: 'Drops de alto impacto', accent: '#ccff00' }}
    />
    <Composition
      id="HeroDropMobile"
      component={HeroDropMobileV2}
      durationInFrames={300}
      fps={30}
      width={1080}
      height={1920}
      defaultProps={{ headline: 'DRAXEL', sub: 'Drops de alto impacto', accent: '#ccff00' }}
    />
  </>
)
