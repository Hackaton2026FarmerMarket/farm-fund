// Computer modal: stock market + bank + savings in one "app" screen.
// Opened by clicking the laptop in the farm scene.
// Docs: docs/modules/market.md, docs/modules/bank.md
import { useState } from 'react'
import { money } from './Money.jsx'
import Modal from './Modal.jsx'
import { buyShares, sharePrice, sellStock, canAdvance, deposit, withdraw, offeredCompanies, otherHoldings, lastYearChange } from '../engine.js'
import { CONFIG } from '../config.js'
import { companyLogo, icon } from '../scene/art.js'

const Coin = () => <img src={icon('coin')} alt="" className="computer__coin" />
// The company's own mark (from the database), or its emoji when it has none.
const Logo = ({ c }) => (c.logo ? <img src={companyLogo(c.logo)} alt="" className="company__logo" /> : <span className="company__logo">{c.emoji}</span>)

function Stepper({ value, onMinus, onPlus, disableMinus, disablePlus }) {
  return (
    <div className="stepper">
      <button type="button" className="stepper__btn" disabled={disableMinus} onClick={onMinus}>-</button>
      <span className="stepper__value">{value}</span>
      <button type="button" className="stepper__btn stepper__btn--plus" disabled={disablePlus} onClick={onPlus}>+</button>
    </div>
  )
}

export default function Computer({ game, act, onClose }) {
  const [tab, setTab] = useState('market')
  const [amounts, setAmounts] = useState({}) // shares per company (and $ for the bank)
  const canBuy = canAdvance(game)
  const offered = offeredCompanies(game)
  const held = otherHoldings(game)

  const setAmt = (key, v) => setAmounts(a => ({ ...a, [key]: Math.max(0, v) }))
  const pendingSpend = offered.reduce((sum, c) => sum + (amounts[c.ticker] || 0) * sharePrice(game, c.ticker), 0)

  const confirmBuy = (ticker) => {
    const amt = amounts[ticker] || 0
    if (amt > 0) {
      act(buyShares, ticker, amt)
      setAmt(ticker, 0)
    }
  }

  return (
    <Modal title={<><Coin /> Farm Computer</>} onClose={onClose}>
      <div className="computer">
        <nav className="computer__tabs">
          <button
            type="button"
            className={`computer__tab ${tab === 'market' ? 'computer__tab--active' : ''}`}
            onClick={() => setTab('market')}
          >
            Stocks
          </button>
          <button
            type="button"
            className={`computer__tab ${tab === 'bank' ? 'computer__tab--active' : ''}`}
            onClick={() => setTab('bank')}
          >
            Bank
          </button>
        </nav>

        <div className="computer__screen">
          {tab === 'market' && (
            <>
              <p className="computer__cash"><Coin /> Cash: <strong>{money(game.cash - pendingSpend)}</strong>{pendingSpend > 0 && <span className="computer__pending"> ({money(pendingSpend)} selected)</span>}</p>
              {!canBuy && <p className="locked">Feed every cow before buying. You can still sell.</p>}
              <div className="stall-list">
                <div className="stall-list__header">
                  <span>Company</span>
                  <span>Owned</span>
                  <span>Invest</span>
                </div>
                {offered.map((c) => {
                  const change = lastYearChange(game, c.ticker)
                  const amt = amounts[c.ticker] || 0
                  const holding = game.holdings[c.ticker] ?? 0
                  const price = sharePrice(game, c.ticker)
                  return (
                    <div key={c.ticker} className="stall-row">
                      <div className="stall-row__info">
                        <strong><Logo c={c} /> {c.name} <span className="stall-row__price">{money(price)}</span></strong>
                        <span className="stall-row__desc">{c.kidText}</span>
                        {change !== null && <span className="stall-row__change" style={{ color: change >= 0 ? 'var(--good)' : 'var(--bad)' }}>
                          Last year: {change >= 0 ? '+' : ''}{Math.round(change * 100)}%
                        </span>}
                      </div>
                      <div className="stall-row__holding">
                        <strong>{money(holding)}</strong>
                        {holding > 0 && <button type="button" className="stall-row__sell" onClick={() => act(sellStock, c.ticker)}>Sell all</button>}
                      </div>
                      <div className="stall-row__invest">
                        <Stepper
                          value={money(amt * price)}
                          disableMinus={amt <= 0}
                          disablePlus={!canBuy || (game.cash - pendingSpend) < price}
                          onMinus={() => setAmt(c.ticker, amt - 1)}
                          onPlus={() => setAmt(c.ticker, amt + 1)}
                        />
                        <button type="button" className="stall-row__confirm" disabled={!canBuy || amt <= 0} onClick={() => confirmBuy(c.ticker)}>Buy</button>
                      </div>
                    </div>
                  )
                })}
              </div>
              {held.length > 0 && (
                <>
                  <h3 style={{ marginTop: 16 }}>Other holdings</h3>
                  <div className="stall-list">
                    {held.map((c) => (
                      <div key={c.ticker} className="stall-row">
                        <div className="stall-row__info">
                          <strong><Logo c={c} /> {c.name}</strong>
                        </div>
                        <div className="stall-row__holding">
                          <strong>{money(game.holdings[c.ticker])}</strong>
                          <button type="button" className="stall-row__sell" onClick={() => act(sellStock, c.ticker)}>Sell all</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </>
          )}

          {tab === 'bank' && (
            <div className="bank">
              <div className="stall-list">
                <div className="stall-list__header">
                  <span>Option</span>
                  <span style={{ textAlign: 'right' }}>Amount</span>
                </div>
                <div className="stall-row">
                  <div className="stall-row__info">
                    <strong>Deposit to savings</strong>
                    <span className="stall-row__desc">Safe +{CONFIG.savingsRate * 100}% per year. Used first in emergencies.</span>
                  </div>
                  <Stepper
                    value={money(amounts.deposit || 0)}
                    disableMinus={(amounts.deposit || 0) <= 0}
                    disablePlus={game.cash < (amounts.deposit || 0) + 500}
                    onMinus={() => setAmt('deposit', (amounts.deposit || 0) - 500)}
                    onPlus={() => setAmt('deposit', (amounts.deposit || 0) + 500)}
                  />
                  <button type="button" className="stall-row__confirm" disabled={(amounts.deposit || 0) <= 0} onClick={() => { act(deposit, amounts.deposit); setAmt('deposit', 0) }}>Deposit</button>
                </div>
                <div className="stall-row">
                  <div className="stall-row__info">
                    <strong>Withdraw from savings</strong>
                    <span className="stall-row__desc">Move money back to cash for spending.</span>
                  </div>
                  <Stepper
                    value={money(amounts.withdraw || 0)}
                    disableMinus={(amounts.withdraw || 0) <= 0}
                    disablePlus={game.savings < (amounts.withdraw || 0) + 500}
                    onMinus={() => setAmt('withdraw', (amounts.withdraw || 0) - 500)}
                    onPlus={() => setAmt('withdraw', (amounts.withdraw || 0) + 500)}
                  />
                  <button type="button" className="stall-row__confirm" disabled={(amounts.withdraw || 0) <= 0} onClick={() => { act(withdraw, amounts.withdraw); setAmt('withdraw', 0) }}>Withdraw</button>
                </div>
              </div>
              <div className="bank__summary">
                <div className="bank__row"><span>Cash</span> <strong>{money(game.cash)}</strong></div>
                <div className="bank__row"><span>Savings</span> <strong>{money(game.savings)}</strong></div>
              </div>
            </div>
          )}
        </div>

        <div className="computer__status">
          <span>{money(game.cash - pendingSpend)}</span>
          <span>{money(game.savings)}</span>
          <span>Stocks: {money(Object.values(game.holdings).reduce((a, b) => a + b, 0))}</span>
        </div>
      </div>
    </Modal>
  )
}
