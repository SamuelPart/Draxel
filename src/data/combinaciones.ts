/**
 * "Completa el look": para cada producto, dos piezas de otras categorías que combinan.
 * Curado a mano; los ids deben existir en catalogData.ts.
 */
export const COMBINA: Record<string, [string, string]> = {
  'sport-shorts': ['mini-fan', 'schubert-all-clean'],
  'mini-fan': ['sport-shorts', 'organizador-maquillaje'],
  'schubert-all-clean': ['sport-shorts', 'mini-fan'],
  'organizador-maquillaje': ['mini-fan', 'schubert-all-clean'],
}
