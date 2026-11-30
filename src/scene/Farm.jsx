// Farm scene: grass field, farmhouse in the middle, 4 fenced pens around it,
// trees/rocks/props at the edges, the "Stocks & Bank" board and the hay counter.
// Art: SuperRetroRanch pack, cropped into public/assets/scene/ (see docs/assets.md).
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
import './Farm.css'

const S = (name) => `/assets/scene/${name}.png`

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

// Decorative nests sitting in the Chickens pen floor (positions are % of the pen ground).
const CHICKEN_NESTS = [
  { left: '4%', bottom: '8%' },
  { right: '8%', top: '12%' },
]

// Purely decorative props: [sprite, css class modifier]
const DECOR = [
  ['tree_big', 'tree-1'],
  ['tree_small', 'tree-2'],
  ['tree_big_orange', 'tree-3'],
  ['tree_small', 'tree-4'],
  ['tree_big', 'tree-5'],
  ['tree_small_orange', 'tree-6'],
  ['rock_1', 'rock-1'],
  ['rock_2', 'rock-2'],
  ['well', 'well'],
  ['barrel', 'barrel-1'],
  ['barrel_water', 'barrel-2'],
  ['lamp', 'lamp'],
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
      flash(<>A {kind.toLowerCase()} eats {eats} <img className="farm__notice-hay" src={S('hay')} alt="hay" />, you only have {game.hay}. Buy more at the <img className="farm__notice-hay" src="/assets/scene/crate.png" alt="shop" /> shop.</>)
      return
    }
    act(feedAnimal, a.id)
  }

  const feedAll = (type, list) => {
    const hungry = list.filter((a) => !a.fed)
    const need = hungry.reduce((n, a) => n + hayFor(a), 0)
    if (game.hay < Math.min(...hungry.map(hayFor))) {
      play('hurt')
      flash(<>Not enough <img className="farm__notice-hay" src={S('hay')} alt="hay" />: you have {game.hay}, you need {need}. Buy more at the <img className="farm__notice-hay" src="/assets/scene/crate.png" alt="shop" /> shop.</>)
      return
    }
    if (game.hay < need) flash(<>Only some were fed: you have {game.hay} of {need} <img className="farm__notice-hay" src={S('hay')} alt="hay" />.</>)
    act(feedType, type)
  }

  const grouped = Object.fromEntries(PENS.map((p) => [p.type, []]))
  for (const a of game.animals) (grouped[a.type] ?? grouped.cow).push(a)

  return (
    <section className="farm">
      <MuteButton />
      {notice && <div className="farm__notice" role="status">{notice}</div>}
      {dying.length > 0 && <DeathCutscene key={dying.map((a) => a.id).join('-')} animals={dying} onDone={endDeath} />}
      {DECOR.map(([sprite, mod]) => (
        <img key={mod} className={`farm__decor farm__decor--${mod}`} src={S(sprite)} alt="" />
      ))}

      <Decor />

      <div className="farmhouse">
        <img className="farmhouse__building" src={S('farmhouse')} alt="Farmhouse" />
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
                <img className="farm__notice-hay" src={S('hay')} alt="" /> Feed all
              </button>
            )}
            <div className="pen__ground">
              {pen.type === 'chicken' && CHICKEN_NESTS.map((pos, i) => (
                <span key={`nest-${i}`} className="pen__nest" style={pos}>
                  <img className="pen__nest-img" src="/assets/scene/critters/nest.png" alt="" />
                  <img className="pen__egg" src="/assets/scene/critters/egg.png" alt="" />
                </span>
              ))}
              {list.map((a, i) => {
                const feed = () => tryFeed(a)
                const title = a.sick ? `${a.name} is sick: visit the vet in the shop` : a.fed ? a.name : `${a.name} is hungry: click to feed`
                // Cows: health-coloured sprite. Other animals keep the ambient critters' own motion.
                if (pen.type === 'cow') return <Animal key={a.id} animal={a} index={i} onClick={feed} />
                const pool = PEN_CRITTERS[pen.type]
                const { key: _tplKey, ...tpl } = pool[i % pool.length] // drop the template's own key (we key by animal id)
                return (
                  <Critter key={a.id} {...tpl} id={`${pen.type}-${a.id}`} onClick={feed} title={title} sick={a.sick || a.healing}>
                    {!a.fed && <img className="animal__bubble" src="/assets/scene/hay.png" alt="" />}
                    {(a.weak || a.sick) && <img className="animal__alert" src="/assets/sprites/heart.png" alt="" />}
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
          src="/assets/sprites/computer-plant/idle1.png"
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
          <img className="farm__paper farm__paper--1" src="/assets/news/newspaper_old_filled_small.png" alt="" />
          <img className="farm__paper farm__paper--2" src="/assets/news/newspaper_old_filled_small.png" alt="" />
          <img className="farm__paper farm__paper--3" src="/assets/news/newspaper_old_blank_small.png" alt="" />
          <img className="farm__basket-img" src="/assets/news/basket.svg" alt="" />
        </span>
        <span className="farm__basket-label">News</span>
      </button>
    </section>
  )
}
