// One clickable cow, drawn with the team's 4-frame walk strips. It roams its pen
// like the other animals (no name label; the name is in the tooltip).
// Colour = health, a palette swap of the same drawing: natural healthy · green sick or recovering · lilac weak (went hungry).
// Hungry animals carry a hay bubble and walk slower, so they stay easy to click.
// Docs: docs/modules/farm-scene.md
import Sprite from './Sprite.jsx'
import { animalWalk, healthOf, icon } from './art.js'

// Cows walk in lanes here. Pigs, sheep and chickens use the same health strips but keep the
// pen templates' own motion and are drawn by <Critter> in Farm.jsx, not here.

// Where animal #i walks inside the pen floor: 4 lanes across, then the next row
// (3 rows × 4 lanes fits maxCows = 12). Odd rows are shifted so cows don't line up.
const ROWS = ['2%', '36%', '68%']
function lane(index) {
  const slot = index % 4
  const row = Math.floor(index / 4) % ROWS.length
  const x1 = 1 + slot * 23 + (row % 2) * 8
  return { top: ROWS[row], x1: `${x1}%`, x2: `${Math.min(x1 + 15, 84)}%`, z: row + 1 }
}

export default function Animal({ animal, index = 0, onClick }) {
  const type = animal.type ?? 'cow'
  const strip = animalWalk('cow', healthOf(animal))
  const seed = Number(animal.id) || index + 1
  const { top, x1, x2, z } = lane(index)
  // literal values (no CSS variables in keyframes: Safari animates those badly)
  const dur = (animal.fed ? 8 : 13) + (seed % 3) * 1.5
  const delay = -((seed % 5) * 1.7)
  const name = `cow-roam-${index}`

  const cls = [
    'animal',
    `animal--${type}`,
    animal.fed ? 'animal--fed' : 'animal--hungry',
    animal.weak && 'animal--weak',
    (animal.sick || animal.healing) && 'animal--sick',
  ].filter(Boolean).join(' ')

  return (
    <>
      <style>{`@keyframes ${name} { from { left: ${x1}; } to { left: ${x2}; } }`}</style>
      <button
        type="button"
        className={cls}
        style={{ top, left: x1, zIndex: z, animation: `${name} ${dur}s ease-in-out ${delay}s infinite alternate` }}
        onClick={onClick}
        title={animal.fed ? animal.name : `${animal.name} is hungry: click to feed`}
        aria-label={animal.fed ? `${animal.name} (fed)` : `Feed ${animal.name}`}
      >
        {!animal.fed && <img className="animal__bubble" src={icon('bubble-hay')} alt="" />}
        {(animal.weak || animal.sick) && <img className="animal__alert" src={icon('heart')} alt="" />}
        <span className="animal__body" style={{ animation: `turn ${dur * 2}s step-end ${delay}s infinite` }}>
          <Sprite className="animal__sprite" src={strip} frames={4} w={64} h={64} fps={animal.weak ? 3.5 : 6} delay={delay} />
        </span>
      </button>
    </>
  )
}
