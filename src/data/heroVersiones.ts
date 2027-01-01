/**
 * Versiones de la rueda del hero. Compartido por la web y por el video vertical.
 * `image` es una ruta dentro de public/. `dato` usa solo datos confirmados en el catálogo.
 */
export interface HeroVersion {
  id: string
  nombre: string
  image: string
  color: string
  swatch: string
  dato: string
}

export const HERO_VERSIONES: HeroVersion[] = [
  {
    id: 'sport-shorts',
    nombre: 'Short',
    image: 'products/wheel/short.png',
    color: '#9fd3ff',
    swatch: '#2f6fd6',
    dato: 'Cintura elástica con cordón y bolsillos laterales',
  },
  {
    id: 'mini-fan',
    nombre: 'Ventilador',
    image: 'products/wheel/ventilador.png',
    color: '#ffd08a',
    swatch: '#f59e0b',
    dato: 'Recargable · Presentado en caja',
  },
  {
    id: 'schubert-all-clean',
    nombre: 'Limpiador',
    image: 'products/wheel/limpiador.png',
    color: '#a7e8cf',
    swatch: '#34d399',
    dato: 'Multiusos con cepillo incorporado',
  },
  {
    id: 'organizador-maquillaje',
    nombre: 'Organizador',
    image: 'products/wheel/organizador.png',
    color: '#d2c2ff',
    swatch: '#a78bfa',
    dato: 'Cajón con llave y múltiples compartimentos',
  },
]
