// Feed shop: hay (always) and animals (cows, pigs, sheep, chickens). Docs: docs/modules/shop.md
import Modal from './Modal.jsx'
import { money } from './Money.jsx'
import { buyAnimal, buyHay, animalKinds, canTreat, hayNeeded, hungryCount, price, sickAnimals, treatAnimal } from '../engine.js'

const Icon = ({ src, alt }) => <img src={src} alt={alt} className="shop__icon" />

const ANIMAL_SPRITE = {
  cow: '/assets/sprites/cow/cow_01_brown_idle_down_32x32.png',
  pig: '/assets/sprites/pig/pig_01_pink_idle_down_32x32.png',
  sheep: '/assets/sprites/sheep/sheep_01_brown_brown_wooly_idle_down_32x32.png',
  chicken: '/assets/sprites/bird/bird_01_idle_right_16x20.png',
}

export default function Shop({ game, act, onClose }) {
  const hay = price(game.feedPrice)
  const hungry = hungryCount(game)
  const sick = sickAnimals(game)
  const need = Math.max(0, hayNeeded(game) - game.hay)
  return (
    <Modal title={<><Icon src="/assets/scene/crate.png" alt="" /> Shop</>} onClose={onClose}>
      <div className="computer">
        <div className="computer__screen">
          <div className="stall-list">
            {/* ---- Vet: always in the shop; one Treat button per sick animal ---- */}
            <div className={`stall-row${sick.length ? ' stall-row--urgent' : ''}`}>
              <div className="stall-row__info">
                <strong><Icon src="/assets/sprites/heart.png" alt="Vet" /> Vet</strong>
                <span className="stall-row__desc">
                  {sick.length === 0 ? 'All your animals are healthy.' : 'Sick animals give no milk. Untreated, they do not make it.'}
                </span>
              </div>
            </div>
            {sick.map((a) => (
              <div key={a.id} className="stall-row stall-row--urgent">
                <div className="stall-row__info">
                  <strong>{a.name} is sick</strong>
                  <span className="stall-row__desc">{a.dying ? 'Treat her now, or she dies at the end of this year.' : 'Treat her before she gets worse.'}</span>
                </div>
                <div className="shop__actions">
                  <button type="button" className="stall-row__confirm" disabled={!canTreat(game, a.id)} onClick={() => act(treatAnimal, a.id)}>
                    Treat ({money(a.cost)})
                  </button>
                </div>
              </div>
            ))}
            {sick.some((a) => game.cash < a.cost) && <p className="shop__warn">Not enough cash for the vet — withdraw from the bank or sell stocks.</p>}

            {/* ---- Hay ---- */}
            <div className="stall-row">
              <div className="stall-row__info">
                <strong><Icon src="/assets/scene/hay.png" alt="Hay" /> Hay</strong>
                <span className="stall-row__desc">{game.hay} bale{game.hay === 1 ? '' : 's'} · {hungry} hungry · cow 5, pig 3, sheep 3, chicken 1 bales</span>
              </div>
              <div className="shop__actions">
                {need > 0 && (
                  <button type="button" className="stall-row__confirm" disabled={need * hay > game.cash} onClick={() => act(buyHay, need)}>
                    Buy {need} ({money(need * hay)})
                  </button>
                )}
                <button type="button" className="stall-row__confirm" disabled={hay > game.cash} onClick={() => act(buyHay, 1)}>
                  Buy 1 ({money(hay)})
                </button>
              </div>
            </div>
            {need * hay > game.cash && <p className="shop__warn">Not enough cash — withdraw from the bank or sell stocks.</p>}

            {/* ---- Animals ---- */}
            {animalKinds(game).map((k) => (
              <div key={k.type} className="stall-row">
                <div className="stall-row__info">
                  <strong><Icon src={ANIMAL_SPRITE[k.type] || ''} alt={k.label} /> {k.label}</strong>
                  <span className="stall-row__desc">{k.count} / {k.max}</span>
                </div>
                <div className="shop__actions">
                  <button type="button" className="stall-row__confirm" disabled={game.cash < k.price || k.full} onClick={() => act(buyAnimal, k.type)}>
                    {k.full ? 'Pen full' : <>Buy ({money(k.price)})</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="computer__status">
          <span>Cash: {money(game.cash)}</span>
          <span className="shop__hint">Prices rise a little every year (inflation)</span>
        </div>
      </div>
    </Modal>
  )
}
