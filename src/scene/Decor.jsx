// Decorative layer of the farm: a vegetable plot, bushes, haystacks, props and a little
// wildlife (wild ducks waddling, bees flying over). Purely visual: nothing here is clickable
// and nothing reads the game state. Art: the team's own sprites (src/scene/art.js).
// Docs: docs/modules/farm-scene.md
import Sprite from './Sprite.jsx'
import { farm, farmland, icon, strip } from './art.js'

// Vegetable plot: watered farmland tiles, each with a ripe crop on it (16px art at 3x).
const PLOTS = [
  { key: 'veg', style: { top: '66%', left: '50%' }, crops: ['corn', 'tomato', 'corn', 'tomato'] },
]

// Static props: [image, style]. Widths are whole-number scales of the sprite (16px → 32 = 2x).
const BUSH = farm('bush')
const PUMPKIN = farm('crop-pumpkin')
const HAY = farm('haystack')
const PROPS = [
  // bushes along the edges
  [BUSH, { top: '-1%', left: '18%', width: 32 }],
  [BUSH, { top: '-1%', right: '22%', width: 32 }],
  [BUSH, { top: '62%', left: '1%', width: 32 }],
  [BUSH, { top: '22%', right: '1.5%', width: 32 }],
  [BUSH, { bottom: '0%', left: '24%', width: 32 }],
  [BUSH, { bottom: '0%', right: '28%', width: 32 }],
  [BUSH, { top: '44%', left: '36%', width: 32 }],
  [BUSH, { top: '45%', right: '37%', width: 32 }],
  [BUSH, { bottom: '1%', left: '12%', width: 32 }],
  [BUSH, { bottom: '1%', right: '14%', width: 32 }],
  [BUSH, { top: '1%', left: '34%', width: 32 }],
  // pumpkins
  [PUMPKIN, { bottom: '1%', left: '16%', width: 32 }],
  [PUMPKIN, { bottom: '0%', left: '34%', width: 32 }],
  [PUMPKIN, { bottom: '0%', right: '35%', width: 32 }],
  [PUMPKIN, { top: '0%', right: '35%', width: 32 }],
  // left yard (between the left pens): barrel, crate, seed bag
  [farm('barrel'), { top: '47%', left: '29%', width: 32 }],
  [icon('crate'), { top: '45%', left: '9%', width: 32 }],
  [farmland('seed-bag'), { top: '49%', left: '11.5%', width: 32 }],
  // right yard: crates near the edge
  [icon('crate'), { top: '45%', right: '8%', width: 32 }],
  [icon('crate'), { top: '48.5%', right: '9.5%', width: 32 }],
  // haystacks (24×20 at 2x): a few along the bottom edge, one in the middle
  [HAY, { bottom: '1%', left: '6%', width: 48 }],
  [HAY, { bottom: '1%', left: 'calc(50% - 100px)', width: 48 }],
  [HAY, { bottom: '1%', left: 'calc(50% + 120px)', width: 48 }],
  [HAY, { bottom: '1%', right: '6%', width: 48 }],
  [HAY, { top: '30%', left: '44%', width: 48 }],
]

// Wildlife. kind: 'roam' walks between x1 and x2 and turns around · 'fly' crosses the whole field.
const DUCK = strip('duck-walk-16x16-4f')
const BEE = strip('bee-fly-8x8-2f')
const CRITTERS = [
  { key: 'duck-1', src: DUCK, frames: 4, kind: 'roam', x1: '8%', x2: '26%', y: '51%', dur: 9 },
  { key: 'duck-2', src: DUCK, frames: 4, kind: 'roam', x1: '62%', x2: '95%', y: '93%', dur: 12, delay: -4 },
  { key: 'duck-3', src: DUCK, frames: 4, kind: 'roam', x1: '60%', x2: '67%', y: '50%', dur: 7 },
  { key: 'duck-4', src: DUCK, frames: 4, kind: 'roam', x1: '4%', x2: '30%', y: '94%', dur: 10, delay: -2 },
  { key: 'duck-5', src: DUCK, frames: 4, kind: 'roam', x1: '38%', x2: '44%', y: '1%', dur: 5, delay: -1 },
  { key: 'duck-6', src: DUCK, frames: 4, kind: 'roam', x1: '70%', x2: '90%', y: '1%', dur: 9, delay: -3 },
  { key: 'bee-1', src: BEE, frames: 2, kind: 'fly', y: '18%', dur: 26, fdur: 0.2, w: 24, h: 24 },
  { key: 'bee-2', src: BEE, frames: 2, kind: 'fly', y: '72%', dur: 32, delay: -9, fdur: 0.2, w: 24, h: 24 },
  { key: 'bee-3', src: BEE, frames: 2, kind: 'fly', y: '44%', dur: 29, delay: -14, fdur: 0.2, w: 24, h: 24 },
]

function Plot({ style, crops }) {
  return (
    <div className="plot" style={{ ...style, gridTemplateColumns: `repeat(${crops.length}, 48px)` }}>
      {crops.map((c, i) => (
        <img key={i} src={farmland(`${c}-3-ripe`)} alt="" />
      ))}
    </div>
  )
}

// src = an animation strip, w/h = one frame on screen (16px sprites → 32×32, 32px animals → 64×64).
// dur/delay/fdur are seconds. Movement keyframes are generated per animal with literal
// values (no CSS variables inside keyframes: Safari animates those badly).
export function Critter({ id, src, frames, kind, x1, x2, y, dur = 10, delay = 0, fdur = 0.6, w = 32, h = 32, onClick, title, children }) {
  const name = `roam-${id}`
  const move =
    kind === 'roam' ? `${name} ${dur}s ease-in-out ${delay}s infinite alternate`
    : kind === 'fly' ? `critter-fly ${dur}s linear ${delay}s infinite`
    : undefined
  const body = kind === 'roam' ? { animation: `turn ${dur * 2}s step-end ${delay}s infinite` } : undefined
  // When onClick is given the critter becomes a clickable farm animal (feed it); otherwise it's pure decor.
  const interactive = typeof onClick === 'function'
  return (
    <>
      {kind === 'roam' && <style>{`@keyframes ${name} { from { left: ${x1}; } to { left: ${x2}; } }`}</style>}
      <div
        className={`critter critter--${kind}${interactive ? ' critter--click' : ''}`}
        style={{ left: kind === 'fly' ? undefined : x1, top: y, width: w, height: h, animation: move }}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        title={title}
        onClick={onClick}
        onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } } : undefined}
      >
        <span className="critter__body" style={body}>
          <Sprite src={src} frames={frames} w={w} h={h} fps={frames / fdur} delay={delay} />
        </span>
        {children}
      </div>
    </>
  )
}

// How the real pig / sheep / chicken animals move in their pens: a pen's animals are mapped
// onto these templates by index (cycled if there are more animals than templates). The sprite
// itself (type + health) is chosen in Farm.jsx. Positions are % of the pen floor.
export const PEN_CRITTERS = {
  pig: [
    { x1: '1%', x2: '40%', y: '0%', dur: 9 },
    { x1: '48%', x2: '84%', y: '4%', dur: 11, delay: -5 },
    { x1: '20%', x2: '70%', y: '56%', dur: 13, delay: -3 },
    { x1: '60%', x2: '86%', y: '50%', dur: 8, delay: -6 },
    { x1: '6%', x2: '46%', y: '36%', dur: 6, delay: -2, fdur: 0.5 },
    { x1: '40%', x2: '78%', y: '30%', dur: 7, delay: -1, fdur: 0.5 },
    { x1: '2%', x2: '30%', y: '64%', dur: 5, delay: -4, fdur: 0.5 },
  ],
  sheep: [
    { x1: '2%', x2: '42%', y: '0%', dur: 12, fdur: 0.8 },
    { x1: '46%', x2: '84%', y: '6%', dur: 10, delay: -6, fdur: 0.8 },
    { x1: '30%', x2: '78%', y: '52%', dur: 14, delay: -2, fdur: 0.8 },
    { x1: '2%', x2: '30%', y: '46%', dur: 9, delay: -7, fdur: 0.8 },
    { x1: '12%', x2: '50%', y: '40%', dur: 7, delay: -3, fdur: 0.6 },
    { x1: '55%', x2: '88%', y: '38%', dur: 6, delay: -1, fdur: 0.6 },
    { x1: '44%', x2: '70%', y: '80%', dur: 5, delay: -2, fdur: 0.6 },
  ],
  chicken: [
    { x1: '10%', x2: '24%', y: '8%', dur: 5 },
    { x1: '26%', x2: '38%', y: '50%', dur: 4, delay: -0.5 },
    { x1: '42%', x2: '56%', y: '14%', dur: 6, delay: -0.9 },
    { x1: '64%', x2: '78%', y: '56%', dur: 5, delay: -0.3 },
    { x1: '44%', x2: '56%', y: '62%', dur: 4, delay: -1.1 },
    { x1: '58%', x2: '72%', y: '24%', dur: 6, delay: -0.2 },
    { x1: '8%', x2: '20%', y: '62%', dur: 5, delay: -0.8 },
    { x1: '30%', x2: '42%', y: '30%', dur: 4, delay: -1.3 },
  ],
}

// The farmer: walks out of the farmhouse, waters the corn plot, goes back inside. Loop in CSS:
// the walk strip shows while he moves, the idle strip (breathe + blink) while he stands.
export function Farmer() {
  return (
    <div className="farmer" aria-hidden="true">
      <div className="farmer__sprite farmer__sprite--idle" />
      <div className="farmer__sprite farmer__sprite--walk" />
    </div>
  )
}

export default function Decor() {
  return (
    <>
    <div className="decor" aria-hidden="true">
      {PLOTS.map(({ key, ...p }) => (
        <Plot key={key} {...p} />
      ))}
      {PROPS.map(([src, { width, ...pos }], i) => (
        <img key={i} className="decor__prop" src={src} alt="" style={{ ...pos, width }} />
      ))}
      {CRITTERS.filter((c) => c.kind !== 'fly').map(({ key, ...c }) => (
        <Critter key={key} id={key} {...c} />
      ))}
    </div>
    {/* flying birds: own layer above everything (pens, fences, buttons) */}
    <div className="sky" aria-hidden="true">
      {CRITTERS.filter((c) => c.kind === 'fly').map(({ key, ...c }) => (
        <Critter key={key} id={key} {...c} />
      ))}
    </div>
    </>
  )
}
