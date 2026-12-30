/**
 * "Completa el look": para cada producto, dos piezas de otras categorías que combinan.
 * Curado a mano; los ids deben existir en catalogData.ts.
 */
export const COMBINA: Record<string, [string, string]> = {
  'volt-runner-x1': ['sport-shorts', 'urban-sling-bag'],
  'obsidian-high-top': ['carbon-oversize-hoodie', 'schubert-all-clean'],
  'ember-court': ['ivory-essential-tee', 'ember-sunglasses'],
  'mono-trail': ['shell-jacket', 'urban-sling-bag'],
  'carbon-oversize-hoodie': ['obsidian-high-top', 'obsidian-leather-wallet'],
  'shell-jacket': ['mono-trail', 'ember-sunglasses'],
  'sport-shorts': ['volt-runner-x1', 'urban-sling-bag'],
  'ivory-essential-tee': ['ember-court', 'schubert-all-clean'],
  'aura-wireless-buds': ['shell-jacket', 'urban-sling-bag'],
  'pulse-smartwatch-pro': ['ivory-essential-tee', 'obsidian-leather-wallet'],
  'orbit-speaker': ['sport-shorts', 'schubert-all-clean'],
  'lens-35-mirrorless': ['shell-jacket', 'urban-sling-bag'],
  'obsidian-leather-wallet': ['sport-shorts', 'shell-jacket'],
  'urban-sling-bag': ['volt-runner-x1', 'ivory-essential-tee'],
  'ember-sunglasses': ['ivory-essential-tee', 'ember-court'],
  'schubert-all-clean': ['carbon-oversize-hoodie', 'volt-runner-x1'],
}
