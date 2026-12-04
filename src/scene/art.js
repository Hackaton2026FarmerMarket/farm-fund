// Every image the game draws, in one place. All of it is the team's own 8-bit art
// (public/assets/<group>/): SVGs drawn at 4× their native pixel size with crisp edges,
// so they stay sharp at any whole-number scale. Docs: docs/assets.md
const A = '/assets'

export const icon = (name) => `${A}/icons/${name}.svg`
export const farm = (name) => `${A}/farm/${name}.svg`
export const farmland = (name) => `${A}/farmland/${name}.svg`
export const tile = (name) => `${A}/tiles-and-ui/${name}.svg`
export const strip = (name) => `${A}/animation-strips/${name}.svg`
export const expansion = (name) => `${A}/expansion/${name}.svg`
/** A company's mark on the farm computer (`logo` comes from the database, e.g. "shiny-fruit"). */
export const companyLogo = (logo) => (logo ? `${A}/companies/${logo}.svg` : null)

/** Health is a palette swap of the same drawing: healthy · sick (or recovering) · weak (went hungry). */
export function healthOf(animal) {
  if (animal.weak) return 'weak'
  if (animal.sick || animal.healing) return 'sick'
  return 'healthy'
}
const suffix = (health) => (health === 'healthy' ? '' : `-${health}`)

/** Idle still, facing right: HUD, shop rows, the death cutscene. */
export const animalStill = (type = 'cow', health = 'healthy') => `${A}/animals/${type}${suffix(health)}.svg`

/** Native frame size of each walk strip: chickens are 16×16, the other animals 32×32. */
export const WALK_FRAME = { cow: 32, pig: 32, sheep: 32, chicken: 16 }

/** 4-frame walk strip, facing right (flip with scaleX(-1) to walk left). */
export function animalWalk(type = 'cow', health = 'healthy') {
  const s = WALK_FRAME[type] ?? 32
  return strip(`${type}${suffix(health)}-walk-${s}x${s}-4f`)
}
