// Stock market: this year's 4 companies as market stalls (what they do, last year's change,
// this year's news about them), what you still own, and how your money is split.
// Buying locked until canAdvance; selling always. Docs: docs/modules/market.md
import { useState } from 'react'
import { money } from './Money.jsx'
import Modal from './Modal.jsx'
import {
  allocation, num, buyStock, canAdvance, isAllIn, lastYearChange, newsFor,
  offeredCompanies, otherHoldings, sellStock, stockValue,
} from '../engine.js'
import { companyLogo } from '../scene/art.js'

const AMOUNTS = [1_000, 5_000, 10_000]
const pct = (x) => `${x >= 0 ? '▲ +' : '▼ −'}${Math.round(Math.abs(x) * 100)}%`

export default function Market({ game, act, onClose }) {
  const canBuy = canAdvance(game)
  const [amount, setAmount] = useState(AMOUNTS[0]) // number or 'all'
  const buyAmount = amount === 'all' ? game.cash : Math.min(amount, game.cash)
  const others = otherHoldings(game)
  const split = allocation(game)

  return (
    <Modal title="📈 Stock market" onClose={onClose}>
      <p className="market__money">
        Cash {money(game.cash)} · Invested {money(stockValue(game))}
      </p>
      {!canBuy && <p className="locked">🔒 Feed every cow before buying. You can still sell.</p>}

      <div className="amounts">
        <span>Buy amount:</span>
        {AMOUNTS.map((a) => (
          <button key={a} type="button" className={amount === a ? 'on' : ''} onClick={() => setAmount(a)}>
            {money(a)}
          </button>
        ))}
        <button type="button" className={amount === 'all' ? 'on' : ''} onClick={() => setAmount('all')}>
          All cash
        </button>
      </div>

      <h3>On the market this year</h3>
      <div className="stalls">
        {offeredCompanies(game).map((c) => (
          <Stall key={c.ticker} c={c} game={game} act={act} canBuy={canBuy} buyAmount={buyAmount} />
        ))}
      </div>

      {others.length > 0 && (
        <>
          <h3>You still own (not on the market this year: sell only)</h3>
          <div className="stalls">
            {others.map((c) => (
              <Stall key={c.ticker} c={c} game={game} act={act} sellOnly />
            ))}
          </div>
        </>
      )}

      {split.length > 0 && (
        <>
          <h3>How your investments are split</h3>
          <div className="split">
            {split.map((a, i) => (
              <div key={a.ticker} className={`split__part split__part--${i % 6}`} style={{ flex: a.value }} title={`${a.name}: ${num(a.value)} coins`}>
                {a.share >= 0.12 ? `${a.emoji} ${Math.round(a.share * 100)}%` : a.emoji}
              </div>
            ))}
          </div>
          {isAllIn(game) && (
            <p className="warn">🥚🧺 Almost all your eggs are in one basket! If this company falls, everything falls.</p>
          )}
        </>
      )}
    </Modal>
  )
}

function Stall({ c, game, act, canBuy, buyAmount, sellOnly = false }) {
  const owned = game.holdings[c.ticker] ?? 0
  const last = lastYearChange(game, c.ticker)
  const news = newsFor(game, c.ticker)
  return (
    <div className={sellOnly ? 'stall stall--old' : 'stall'}>
      <div className="stall__head">
        <span className="stall__emoji">{c.logo ? <img className="company__logo" src={companyLogo(c.logo)} alt="" /> : c.emoji}</span>
        <div>
          <strong>{c.name}</strong>
          <small>{c.sector}</small>
        </div>
      </div>
      <p className="stall__text">{c.kidText}</p>
      {last !== null && <p className={last >= 0 ? 'up' : 'down'}>Last year: {pct(last)}</p>}
      {news.map((n) => (
        <p key={n} className="stall__news">📰 {n}</p>
      ))}
      <p>
        You own: <strong>{money(owned)}</strong>
      </p>
      <div className="stall__buttons">
        {!sellOnly && (
          <button type="button" disabled={!canBuy || buyAmount <= 0} onClick={() => act(buyStock, c.ticker, buyAmount)}>
            Buy {money(buyAmount)}
          </button>
        )}
        <button type="button" disabled={!owned} onClick={() => act(sellStock, c.ticker)}>
          Sell all
        </button>
      </div>
    </div>
  )
}
