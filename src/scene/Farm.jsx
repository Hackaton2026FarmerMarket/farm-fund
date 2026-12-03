// Farm scene: grass field, farmhouse in the middle, 4 fenced pens around it,
// trees/bushes/props at the edges, the farm computer and the news basket.
// Art: the team's own 8-bit sprites in public/assets/ (src/scene/art.js, docs/assets.md).
// Docs: docs/modules/farm-scene.md
import { useCallback, useEffect, useRef, useState } from 'react'
import Animal from './Animal.jsx'
import Decor, { Critter, Farmer, PEN_CRITTERS } from './Decor.jsx'
import MuteButton from './MuteButton.jsx'
import DeathCutscene from './DeathCutscene.jsx'
import { useGameSounds } from './useGameSounds.js'
import { play } from './sound.js'
import { feedAnimal, feedType, hayFor } from '../engine.js'
import { CONFIG } from '../config.js'
import { animalWalk, farm, healthOf, icon, WALK_FRAME } from './art.js'
import './Farm.css'

const HAY = icon('hay')
const CRATE = icon('crate')

// When a cow leaves the herd, play the dramatic death cutscene. ON by default (team
// decision to reverse "animals never die"); add ?soft to the URL for the gentle version.
const GORE = typeof window !== 'undefined' && !new URLSearchParams(window.location.search).has('soft')

// The engine only has cows today: animals without a `type` go to the cow pen.
const PENS = [
  { type: 'cow', label: 'Cows', position: 'top-left' },
  { type: 'pig', label: 'Pigs', position: 'top-right' },
  { type: 'sheep', label: 'Sheep', position: 'bottom-left' },
  { type: 'chicken', label: 'Chickens', position: 'bottom-right' },
]

// Eggs laid on the Chickens pen floor, behind the hens (positions are % of the pen ground).
const CHICKEN_EGGS = [
  { left: '4%', bottom: '8%' },
  { right: '8%', top: '12%' },
]

// Purely decorative props: [image, css class modifier] (sizes in Farm.css)
const DECOR = [
  [farm('tree'), 'tree-1'],
  [farm('tree'), 'tree-2'],
  [farm('tree-autumn'), 'tree-3'],
  [farm('tree'), 'tree-4'],
  [farm('tree'), 'tree-5'],
  [farm('tree-autumn'), 'tree-6'],
  [farm('bush'), 'bush-1'],
  [farm('bush'), 'bush-2'],
  [farm('well'), 'well'],
  [farm('barrel'), 'barrel-1'],
  [farm('barrel'), 'barrel-2'],
  [icon('sign-wheat'), 'sign'],
]

export default function Farm({ game, act, onOpenComputer, onOpenNews }) {
  useGameSounds(game)

  // All the animals that just left the herd die together in ONE cutscene (diff vs last render).
  const [dying, setDying] = useState([])
  const endDeath = useCallback(() => setDying([]), [])
  const prevAnimals = useRef(game.animals)
  useEffect(() => {
    const before = prevAnimals.current || []
    prevAnimals.current = game.animals
    if (!GORE) return
    const afterIds = new Set(game.animals.map((a) => a.id))
    const gone = before.filter((a) => !afterIds.has(a.id))
    if (gone.length) setDying((d) => [...d, ...gone])
  }, [game.animals])

  // Transient banner (e.g. trying to feed an animal with no hay in stock).
  const [notice, setNotice] = useState(null)
  const noticeTimer = useRef(null)
  useEffect(() => () => clearTimeout(noticeTimer.current), [])
  const flash = (text) => {
    setNotice(text)
    clearTimeout(noticeTimer.current)
    noticeTimer.current = setTimeout(() => setNotice(null), 2400)
  }
  const tryFeed = (a) => {
    const eats = hayFor(a)
    if (!a.fed && game.hay < eats) {
      play('hurt')
      const kind = CONFIG.animals[a.type ?? 'cow']?.label ?? 'Cow'
      flash(<>A {kind.toLowerCase()} eats {eats} <img className="farm__notice-hay" src={HAY} alt="hay" />, you only have {game.hay}. Buy more at the <img className="farm__notice-hay" src={CRATE} alt="shop" /> shop.</>)
      return
    }
    act(feedAnimal, a.id)
  }

  const feedAll = (type, list) => {
    const hungry = list.filter((a) => !a.fed)
    const need = hungry.reduce((n, a) => n + hayFor(a), 0)
    if (game.hay < Math.min(...hungry.map(hayFor))) {
      play('hurt')
      flash(<>Not enough <img className="farm__notice-hay" src={HAY} alt="hay" />: you have {game.hay}, you need {need}. Buy more at the <img className="farm__notice-hay" src={CRATE} alt="shop" /> shop.</>)
      return
    }
    if (game.hay < need) flash(<>Only some were fed: you have {game.hay} of {need} <img className="farm__notice-hay" src={HAY} alt="hay" />.</>)
    act(feedType, type)
  }

  const grouped = Object.fromEntries(PENS.map((p) => [p.type, []]))
  for (const a of game.animals) (grouped[a.type] ?? grouped.cow).push(a)

  return (
    <section className="farm">
      <MuteButton />
      {notice && <div className="farm__notice" role="status">{notice}</div>}
      {dying.length > 0 && <DeathCutscene key={dying.map((a) => a.id).join('-')} animals={dying} onDone={endDeath} />}
      {DECOR.map(([src, mod]) => (
        <img key={mod} className={`farm__decor farm__decor--${mod}`} src={src} alt="" />
      ))}

      <Decor />

      <div className="farmhouse">
        <img className="farmhouse__building" src={farm('farmhouse')} alt="Farmhouse" />
        <span className="plaque farmhouse__label">Farm</span>
      </div>
      <Farmer />

      {PENS.map((pen) => {
        const list = grouped[pen.type]
        // Every pen shows its REAL animals only (no decorative fillers): the count is the truth.
        return (
          <div key={pen.type} className={`pen pen--${pen.position}`}>
            <span className="plaque pen__sign">
              {pen.label} <b>{list.length}</b>
            </span>
            {list.some((a) => !a.fed) && (
              <button type="button" className="pen__feed" onClick={() => feedAll(pen.type, list)} title={`Feed every hungry ${pen.label.toLowerCase()}`}>
                <img className="farm__notice-hay" src={HAY} alt="" /> Feed all
              </button>
            )}
            <div className="pen__ground">
              {pen.type === 'chicken' && CHICKEN_EGGS.map((pos, i) => (
                <img key={`egg-${i}`} className="pen__egg" style={pos} src={icon('egg')} alt="" />
              ))}
              {list.map((a, i) => {
                const feed = () => tryFeed(a)
                const title = a.sick ? `${a.name} is sick: visit the vet in the shop` : a.fed ? a.name : `${a.name} is hungry: click to feed`
                // Cows walk in lanes (Animal.jsx). Other animals follow their pen's motion templates.
                // Both use the same health strips: the colour IS the health (palette swap).
                if (pen.type === 'cow') return <Animal key={a.id} animal={a} index={i} onClick={feed} />
                const pool = PEN_CRITTERS[pen.type]
                const { fdur = 0.6, ...tpl } = pool[i % pool.length]
                const size = (WALK_FRAME[pen.type] ?? 32) * 2 // 2x on the farm
                return (
                  <Critter key={a.id} {...tpl} kind="roam" frames={4} src={animalWalk(pen.type, healthOf(a))} w={size} h={size}
                    fdur={a.weak ? fdur * 1.7 : fdur} id={`${pen.type}-${a.id}`} onClick={feed} title={title}>
                    {!a.fed && <img className="animal__bubble" src={icon('bubble-hay')} alt="" />}
                    {(a.weak || a.sick) && <img className="animal__alert" src={icon('heart')} alt="" />}
                  </Critter>
                )
              })}
              {list.length === 0 && <span className="pen__empty">Empty</span>}
            </div>
          </div>
        )
      })}

      <div className="farm__computer">
        <span className="farm__basket-label farm__computer-label">Computer</span>
        <img
          className="farm__computer-sprite"
          src={icon('computer')}
          alt="Open Stocks & Bank"
          title="Open the stock market and the bank"
          role="button"
          tabIndex={0}
          onClick={onOpenComputer}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onOpenComputer()}
        />
      </div>

      <button type="button" className="farm__basket" onClick={onOpenNews} title="Read the news basket">
         <span className="farm__basket-icon" aria-hidden="true">
          <img className="farm__paper farm__paper--1" src={icon('newspaper')} alt="" />
          <img className="farm__paper farm__paper--2" src={icon('newspaper')} alt="" />
          <img className="farm__paper farm__paper--3" src={icon('newspaper')} alt="" />
          <img className="farm__basket-img" src={icon('news-basket')} alt="" />
        </span>
        <span className="farm__basket-label">News</span>
      </button>
    </section>
  )
}
