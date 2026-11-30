// One clickable animal, drawn with the pack's animated sprite strips. It roams its pen
// like the decorative animals (no name label; the name is in the tooltip).
// Colour = health: brown healthy · green sick or recovering · purple weak (went hungry).
// Hungry animals carry a hay bubble and walk slower, so they stay easy to click.
// Docs: docs/modules/farm-scene.md
import Sprite from './Sprite.jsx'

// Cows use the pixel-art move strip, coloured by health. Other animals keep the ambient critters'
// own motion and are drawn by <Critter> in Farm.jsx, not here.
const COLOR = { healthy: 'brown', sick: 'green', weak: 'purple' }
const STRIP = (color) => `/assets/sprites/cow/cow_01_${color}_move_right_32x32_4frames.png`

// Where animal #i walks inside the pen floor: 4 lanes across, then the next row
// (3 rows × 4 lanes fits maxCows = 12). Odd rows are shifted so cows don't line up.
const ROWS = ['2%', '36%', '68%']
function lane(index) {
  const slot = index % 4
  const row = Math.floor(index / 4) % ROWS.length
  const x1 = 1 + slot * 23 + (row % 2) * 8
  return { top: ROWS[row], x1: `${x1}%`, x2: `${Math.min(x1 + 15, 84)}%`, z: row + 1 }
}

function health(animal) {
  if (animal.weak) return 'weak' // purple — went hungry
  if (animal.sick || animal.healing) return 'sick' // green — ill or recovering
  return 'healthy'
}

export default function Animal({ animal, index = 0, onClick }) {
  const type = animal.type ?? 'cow'
  const strip = STRIP(COLOR[health(animal)])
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
        {!animal.fed && <img className="animal__bubble" src="/assets/scene/hay.png" alt="" />}
        {(animal.weak || animal.sick) && <img className="animal__alert" src="/assets/sprites/heart.png" alt="" />}
        <span className="animal__body" style={{ animation: `turn ${dur * 2}s step-end ${delay}s infinite` }}>
          <Sprite className="animal__sprite" src={strip} frames={4} w={64} h={64} fps={animal.weak ? 3.5 : 6} delay={delay} />
        </span>
      </button>
    </>
  )
}
