// "One year later" (phase 'results'): world recap, farm results and inflation.
// Docs: docs/modules/results.md
import Modal from './Modal.jsx'
import { money } from './Money.jsx'
import { continueGame, getCompany, isGameOver } from '../engine.js'
import { CONFIG } from '../config.js'
import { icon } from '../scene/art.js'

const Icon = ({ src, alt }) => <img src={src} alt={alt} className="shop__icon" />
const pct = (x) => `${x >= 0 ? '+' : ''}${Math.round(x * 1000) / 10}%`

export default function Results({ game, act }) {
  const r = game.lastResults
  if (!r) return null
  const stocks = Object.entries(r.stocks)
  return (
    <Modal title={<><Icon src={icon('calendar')} alt="" /> Year {r.turn} recap</>}>
      <div className="computer">
        <div className="computer__screen results">
          {r.recap.length > 0 && (
            <div className="results__section">
              <h3 className="results__heading"><Icon src={icon('newspaper')} alt="" /> What happened</h3>
              <ul className="results__list">
                {r.recap.map((line) => <li key={line}>{line}</li>)}
              </ul>
            </div>
          )}

          <div className="results__section">
            <h3 className="results__heading"><Icon src={icon('milk')} alt="" /> Your farm</h3>
            <div className="results__row">
              <span>Farm produce</span> <strong className="results__up">+{money(r.milk)}</strong>
            </div>
            <div className="results__row">
              <span>Savings interest</span> <strong className="results__up">+{money(r.interest)}</strong>
            </div>
            {stocks.length > 0 && (
              <div className="results__stocks">
                {stocks.map(([t, s]) => (
                  <div key={t} className="results__row">
                    <span>{getCompany(t).name}</span>
                    <span>{money(s.before)} {'→'} {money(s.after)}</span>
                    <strong className={s.change >= 0 ? 'results__up' : 'results__down'}>{pct(s.change)}</strong>
                  </div>
                ))}
                <div className="results__row">
                  <strong>Total stocks</strong>
                  <span>{money(r.stocksTotal.before)} {'→'} {money(r.stocksTotal.after)}</span>
                  <strong className={r.stocksTotal.gain >= 0 ? 'results__up' : 'results__down'}>
                    {r.stocksTotal.gain >= 0 ? '+' : '-'}{money(Math.abs(r.stocksTotal.gain))} ({pct(r.stocksTotal.change)})
                  </strong>
                </div>
              </div>
            )}
            {r.becameSick.length > 0 && <p className="results__down">{r.becameSick.join(', ')} got sick from hunger. Visit the vet in the shop!</p>}
            {r.left.length > 0 && <p className="results__down">{r.left.join(', ')} went to live on a neighbor&apos;s farm.</p>}
          </div>

          <div className="results__section">
            <h3 className="results__heading">Prices</h3>
            <p>
              Prices rose {pct(r.inflation)}. Hay: {money(r.feedPriceAfter)} (was {money(r.feedPriceBefore)}).
              {r.inflation > CONFIG.savingsRate && ' Savings grew slower than prices.'}
            </p>
          </div>
        </div>

        <div className="computer__status results__footer">
          <button type="button" className="results__btn" onClick={() => act(continueGame)}>
            {isGameOver(game) ? 'Continue' : 'Next year'} {'→'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
