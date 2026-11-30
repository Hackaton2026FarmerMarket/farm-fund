// Mid-year event (phase 'event'): what happened and exactly what was paid with what.
// Docs: docs/modules/events.md
import Modal from './Modal.jsx'
import { money } from './Money.jsx'
import { endYear, getCompany } from '../engine.js'

const Icon = ({ src, alt }) => <img src={src} alt={alt} className="shop__icon" />

const TITLE_ICON = {
  bad: '/assets/sprites/heart.png',
  good: '/assets/scene/chest.png',
  neutral: '/assets/scene/sign_blank.png',
}
const TITLE_LABEL = { bad: 'Uh-oh!', good: 'Good news!', neutral: 'Mid-year' }

export default function EventPopup({ game, act, onOpenShop }) {
  const ev = game.lastEvent
  if (!ev) return null
  const p = ev.paid
  const pending = game.pendingTreatment
  const paidSomething = p && (p.cash > 0 || p.savings > 0 || p.stocks.length > 0)
  return (
    <Modal title={<><Icon src={TITLE_ICON[ev.kind] || TITLE_ICON.neutral} alt="" /> {TITLE_LABEL[ev.kind] ?? 'Event'} {ev.when}</>}>
      <div className="computer">
        <div className="computer__screen event">
          <p className="event__text">{ev.text}</p>

          {paidSomething && (
            <div className="event__section">
              {p.cash > 0 && <div className="results__row"><span>Cash</span> <strong className="results__down">-{money(p.cash)}</strong></div>}
              {p.savings > 0 && <div className="results__row"><span>Savings</span> <strong className="results__down">-{money(p.savings)}</strong></div>}
              {p.stocks.map((s) => (
                <div key={s.id} className="results__row">
                  <span>Sold {getCompany(s.id).name}</span>
                  <strong className="results__down">-{money(s.soldValue - s.got)}</strong>
                </div>
              ))}
            </div>
          )}
          {paidSomething && p.stocks.length === 0 && <p className="results__up">Paid without touching your investments.</p>}
          {ev.animalLeft && <p className="results__down">{ev.animalLeft} went to live on a neighbor&apos;s farm.</p>}
          {ev.calfNames?.length > 0 && <p className="results__up">Say hi to {ev.calfNames.join(' and ')}!</p>}

          {pending && (
            <div className="event__choice">
              <p>{pending.name} is sick and needs the vet ({money(pending.cost)}). If you don&apos;t treat her, she won&apos;t make it.</p>
              <div className="results__row">
                <span>Cash: {money(game.cash)}</span>
                <span>Savings: {money(game.savings)}</span>
              </div>
              <button type="button" className="stall-row__confirm" onClick={onOpenShop}>
                Go to the shop
              </button>
            </div>
          )}

          {ev.treated === true && <p className="results__up">{ev.sickCow} is resting and will get better.</p>}
          {ev.treated === false && <p className="results__down">{ev.sickCow} stays sick. She won&apos;t give milk.</p>}
          {ev.bonus > 0 && <p className="results__up">+{money(ev.bonus)}</p>}
        </div>

        <div className="computer__status results__footer">
          <button type="button" className="results__btn" onClick={() => act(endYear)}>
            One year later {'→'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
