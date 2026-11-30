// Decorative layer of the farm: vegetable plots, tall grass, props and wild animals
// (bunnies, cats, a mouse, chickens, birds). Purely visual: nothing here is clickable
// and nothing reads the game state. Art: public/assets/scene/{crops,critters}/.
// Docs: docs/modules/farm-scene.md
import Sprite from './Sprite.jsx'

const S = (name) => `/assets/scene/${name}.png`

// Vegetable plots: dirt patch + a grid of ripe crops.
const PLOTS = [
  { key: 'corn', style: { top: '66%', left: '50%' }, cols: 4, tall: true, crops: ['corn', 'tomato', 'corn', 'tomato'] },
]

// Static props: [sprite, style]. Widths are the sprite size at 2x unless noted.
const PROPS = [
  // tall grass along the edges
  ['crops/tallgrass', { top: '-2%', left: '18%', width: 32 }],
  ['crops/tallgrass', { top: '-3%', left: '22%', width: 32 }],
  ['crops/tallgrass', { top: '-2%', right: '20%', width: 32 }],
  ['crops/tallgrass', { top: '-3%', right: '25%', width: 32 }],
  ['crops/tallgrass', { top: '62%', left: '1%', width: 32 }],
  ['crops/tallgrass', { top: '22%', right: '1.5%', width: 32 }],
  ['crops/tallgrass', { bottom: '-2%', left: '24%', width: 32 }],
  ['crops/tallgrass', { bottom: '-2%', right: '28%', width: 32 }],
  ['crops/tallgrass', { top: '44%', left: '36%', width: 32 }],
  ['crops/tallgrass', { top: '45%', right: '37%', width: 32 }],
  // bushes and pumpkins at the bottom edge
  ['crops/berry', { bottom: '1%', left: '12%', width: 32 }],
  ['crops/pumpkin', { bottom: '1%', left: '16%', width: 32 }],
  ['crops/pumpkin', { bottom: '0%', left: '34%', width: 32 }],
  ['crops/berry', { bottom: '1%', right: '14%', width: 32 }],
  ['crops/pumpkin', { bottom: '0%', right: '35%', width: 32 }],
  ['crops/berry', { top: '1%', left: '34%', width: 32 }],
  ['crops/pumpkin', { top: '0%', right: '35%', width: 32 }],
  // left yard (between the left pens): bench, crate, sack
  ['bench', { top: '47%', left: '29%', width: 64 }],
  ['crate', { top: '45%', left: '9%', width: 32 }],
  ['sack', { top: '49%', left: '11.5%', width: 32 }],
  // right yard: crates near the edge
  ['crate', { top: '45%', right: '8%', width: 32 }],
  ['crate', { top: '48.5%', right: '9.5%', width: 32 }],
  // haystacks around the hay counter
  // bottom edge: just a few
  ['crops/haystack', { bottom: '1%', left: '6%', width: 36 }],
  ['crops/haystack', { bottom: '1%', left: 'calc(50% - 100px)', width: 36 }],
  ['crops/haystack', { bottom: '1%', left: 'calc(50% + 120px)', width: 36 }],
  ['crops/haystack', { bottom: '1%', right: '6%', width: 36 }],
  // top and middle
  ['crops/haystack', { top: '3%', left: '20%', width: 36 }],
  ['crops/haystack', { top: '3%', right: '22%', width: 36 }],
  ['crops/haystack', { top: '12%', left: '56%', width: 36 }],
  ['crops/haystack', { top: '30%', left: '45%', width: 36 }],
  ['crops/haystack', { top: '32%', left: '57%', width: 36 }],
  ['crops/haystack', { top: '53%', left: '41%', width: 36 }],
  ['crops/haystack', { top: '60%', left: '64%', width: 36 }],
  ['crops/haystack', { top: '60%', left: '3%', width: 36 }],
  // (the nest + eggs now live inside the Chickens pen — see Farm.jsx)
]

// Wild animals. kind: 'roam' walks between x1 and x2 and turns around · 'fly' crosses the
// whole field · 'still' stays in place (idle / sleeping / pecking).
const CRITTERS = [
  { key: 'bunny-1', sprite: 'bunny_hop', frames: 4, kind: 'roam', x1: '8%', x2: '26%', y: '51%', dur: 9 },
  { key: 'bunny-2', sprite: 'bunny_hop', frames: 4, kind: 'roam', x1: '62%', x2: '95%', y: '93%', dur: 12, delay: -4 },
  { key: 'bunny-3', sprite: 'bunny_hop', frames: 4, kind: 'roam', x1: '1%', x2: '4.5%', y: '30%', dur: 5, delay: -2 },
  { key: 'cat-walk', sprite: 'cat_walk', frames: 4, kind: 'roam', x1: '60%', x2: '67%', y: '50%', dur: 7 },
  { key: 'cat-sleep', sprite: 'cat_sleep', frames: 2, kind: 'still', x1: 'calc(50% + 60px)', y: 'calc(50% + 66px)', fdur: 1.8 },
  { key: 'cat-roam', sprite: 'cat_walk', frames: 4, kind: 'roam', x1: '95%', x2: '97.5%', y: '62%', dur: 4 },
  { key: 'mouse', sprite: 'mouse_run', frames: 4, kind: 'roam', x1: '4%', x2: '30%', y: '94%', dur: 6, fdur: 0.35 },
  { key: 'bunny-4', sprite: 'bunny_hop', frames: 4, kind: 'roam', x1: '38%', x2: '44%', y: '1%', dur: 4, delay: -1 },
  { key: 'bunny-5', sprite: 'bunny_hop', frames: 4, kind: 'roam', x1: '45%', x2: '53%', y: '92%', dur: 3.5, delay: -2 },
  { key: 'fox', sprite: 'fox_walk', frames: 4, kind: 'roam', x1: '1%', x2: '4%', y: '76%', dur: 6, delay: -3 },
  { key: 'mouse-2', sprite: 'mouse_run', frames: 4, kind: 'roam', x1: '70%', x2: '90%', y: '1%', dur: 5, delay: -2, fdur: 0.35 },
  { key: 'cat-walk-2', sprite: 'cat_walk', frames: 4, kind: 'roam', x1: '30%', x2: '36%', y: '43%', dur: 5, delay: -1 },
  { key: 'bird-1', sprite: 'bird_fly', frames: 4, kind: 'fly', y: '18%', dur: 16, fdur: 0.4 },
  { key: 'bird-2', sprite: 'bird_fly', frames: 4, kind: 'fly', y: '72%', dur: 22, delay: -9, fdur: 0.4 },
  { key: 'bird-3', sprite: 'bird_fly', frames: 4, kind: 'fly', y: '44%', dur: 19, delay: -14, fdur: 0.4 },
]

function Plot({ style, cols, crops, tall }) {
  return (
    <div className={`plot${tall ? ' plot--tall' : ''}`} style={{ ...style, gridTemplateColumns: `repeat(${cols}, 32px)` }}>
      {crops.map((c, i) => (
        <img key={i} src={S(`crops/${c}`)} alt="" />
      ))}
    </div>
  )
}

// w/h = one frame drawn at 2x (16×20 sprites → 32×40, 32×32 farm animals → 64×64).
// dur/delay/fdur are seconds. Movement keyframes are generated per animal with literal
// values (no CSS variables inside keyframes: Safari animates those badly).
export function Critter({ id, sprite, frames, kind, x1, x2, y, dur = 10, delay = 0, fdur = 0.6, flip, w = 32, h = 40, onClick, title, sick, children }) {
  const name = `roam-${id}`
  const move =
    kind === 'roam' ? `${name} ${dur}s ease-in-out ${delay}s infinite alternate`
    : kind === 'fly' ? `critter-fly ${dur}s linear ${delay}s infinite`
    : undefined
  const body =
    kind === 'roam' ? { animation: `turn ${dur * 2}s step-end ${delay}s infinite` }
    : flip ? { transform: 'scaleX(-1)' }
    : undefined
  const sprite_ = <Sprite src={S(`critters/${sprite}`)} frames={frames} w={w} h={h} fps={frames / fdur} delay={delay} />
  // When onClick is given the critter becomes a clickable farm animal (feed it); otherwise it's pure decor.
  const interactive = typeof onClick === 'function'
  return (
    <>
      {kind === 'roam' && <style>{`@keyframes ${name} { from { left: ${x1}; } to { left: ${x2}; } }`}</style>}
      <div
        className={`critter critter--${kind}${interactive ? ' critter--click' : ''}${sick ? ' critter--sick' : ''}`}
        style={{ left: kind === 'fly' ? undefined : x1, top: y, width: w, height: h, animation: move }}
        role={interactive ? 'button' : undefined}
        tabIndex={interactive ? 0 : undefined}
        title={title}
        onClick={onClick}
        onKeyDown={interactive ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick() } } : undefined}
      >
        <span className="critter__body" style={body}>
          {kind === 'peck' ? (
            <span className="critter__peck" style={{ animationDelay: `${delay}s` }}>{sprite_}</span>
          ) : (
            sprite_
          )}
        </span>
        {children}
      </div>
    </>
  )
}

// Farm animals that wander in the Pigs / Sheep / Chickens pens while the game only has cows.
// Shown only when the engine has no animal of that type. Positions are % of the pen floor.
export const PEN_AMBIENT = {
  pig: [
    { key: 'pig-1', sprite: 'pig_walk', frames: 4, kind: 'roam', x1: '1%', x2: '40%', y: '0%', dur: 9, w: 64, h: 64 },
    { key: 'pig-2', sprite: 'pig_black_walk', frames: 4, kind: 'roam', x1: '48%', x2: '84%', y: '4%', dur: 11, delay: -5, w: 64, h: 64 },
    { key: 'pig-3', sprite: 'pig_orange_walk', frames: 4, kind: 'roam', x1: '20%', x2: '70%', y: '56%', dur: 13, delay: -3, w: 64, h: 64 },
    { key: 'pig-4', sprite: 'pig_walk', frames: 4, kind: 'roam', x1: '60%', x2: '86%', y: '50%', dur: 8, delay: -6, w: 64, h: 64 },
    { key: 'piglet-1', sprite: 'piglet_walk', frames: 4, kind: 'roam', x1: '6%', x2: '46%', y: '36%', dur: 6, delay: -2, fdur: 0.4, w: 64, h: 64 },
    { key: 'piglet-2', sprite: 'piglet_black_walk', frames: 4, kind: 'roam', x1: '40%', x2: '78%', y: '30%', dur: 7, delay: -1, fdur: 0.4, w: 64, h: 64 },
    { key: 'piglet-3', sprite: 'piglet_walk', frames: 4, kind: 'roam', x1: '2%', x2: '30%', y: '64%', dur: 5, delay: -4, fdur: 0.4, w: 64, h: 64 },
  ],
  sheep: [
    { key: 'sheep-1', sprite: 'sheep_walk', frames: 4, kind: 'roam', x1: '2%', x2: '42%', y: '0%', dur: 12, fdur: 0.8, w: 64, h: 64 },
    { key: 'sheep-2', sprite: 'sheep_brown_walk', frames: 4, kind: 'roam', x1: '46%', x2: '84%', y: '6%', dur: 10, delay: -6, fdur: 0.8, w: 64, h: 64 },
    { key: 'sheep-3', sprite: 'sheep_tan_walk', frames: 4, kind: 'roam', x1: '30%', x2: '78%', y: '52%', dur: 14, delay: -2, fdur: 0.8, w: 64, h: 64 },
    { key: 'sheep-4', sprite: 'sheep_walk', frames: 4, kind: 'roam', x1: '2%', x2: '30%', y: '46%', dur: 9, delay: -7, fdur: 0.8, w: 64, h: 64 },
    { key: 'lamb-1', sprite: 'lamb_walk', frames: 4, kind: 'roam', x1: '12%', x2: '50%', y: '40%', dur: 7, delay: -3, fdur: 0.5, w: 32, h: 32 },
    { key: 'lamb-2', sprite: 'lamb_brown_walk', frames: 4, kind: 'roam', x1: '55%', x2: '88%', y: '38%', dur: 6, delay: -1, fdur: 0.5, w: 32, h: 32 },
    { key: 'lamb-3', sprite: 'lamb_walk', frames: 4, kind: 'roam', x1: '44%', x2: '70%', y: '80%', dur: 5, delay: -2, fdur: 0.5, w: 32, h: 32 },
  ],
  chicken: [
    { key: 'hen-a', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '10%', y: '8%' },
    { key: 'hen-b', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '26%', y: '50%', delay: -0.5, flip: true },
    { key: 'hen-c', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '42%', y: '14%', delay: -0.9 },
    { key: 'hen-d', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '72%', y: '56%', delay: -0.3, flip: true },
    { key: 'hen-e', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '50%', y: '62%', delay: -1.1 },
    { key: 'hen-f', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '60%', y: '24%', delay: -0.2 },
    { key: 'hen-g', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '8%', y: '62%', delay: -0.8, flip: true },
    { key: 'hen-h', sprite: 'bird_idle', frames: 1, kind: 'peck', x1: '34%', y: '30%', delay: -1.3, flip: true },
    { key: 'nest-a', sprite: 'nest', frames: 1, kind: 'still', x1: '84%', y: '2%' },
    { key: 'egg-a', sprite: 'egg_wobble', frames: 4, kind: 'still', x1: '85.5%', y: '2%', w: 20, h: 25, fdur: 1.2 },
    { key: 'nest-b', sprite: 'nest', frames: 1, kind: 'still', x1: '86%', y: '42%' },
    { key: 'egg-b', sprite: 'egg_wobble', frames: 4, kind: 'still', x1: '87.5%', y: '42%', w: 20, h: 25, fdur: 1.4, delay: -0.5 },
  ],
}

// Movement templates for REAL (clickable) pen animals, so they keep the ambient critters' own
// motion: pigs/sheep walk, chickens peck. Chicken keeps only the hens (nests/eggs stay decor).
// A pen's animals are mapped onto these by index (cycled if there are more animals than templates).
export const PEN_CRITTERS = {
  pig: PEN_AMBIENT.pig,
  sheep: PEN_AMBIENT.sheep,
  chicken: PEN_AMBIENT.chicken.filter((c) => c.sprite === 'bird_idle'),
}

// The farmer: walks out of the farmhouse, waters the corn plot, goes back inside. Loop in CSS.
export function Farmer() {
  return (
    <div className="farmer" aria-hidden="true">
      <div className="farmer__sprite" />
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
      {PROPS.map(([sprite, { width, ...pos }], i) => (
        <img key={i} className="decor__prop" src={S(sprite)} alt="" style={{ ...pos, width }} />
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
