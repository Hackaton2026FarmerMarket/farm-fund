// Bank: savings at +3%/year, used first for emergencies. Always open. Docs: docs/modules/bank.md
import Modal from './Modal.jsx'
import { money } from './Money.jsx'
import { deposit, withdraw } from '../engine.js'
import { CONFIG } from '../config.js'

const AMOUNTS = [1_000, 5_000]

export default function Bank({ game, act, onClose }) {
  const interest = Math.round(game.savings * CONFIG.savingsRate)
  return (
    <Modal title="🏦 Bank" onClose={onClose}>
      <p className="bank__big">Savings: <strong>{money(game.savings)}</strong></p>
      <p>
        Safe: earns {CONFIG.savingsRate * 100}% a year (about {money(interest)} next year). If a bill comes and your cash
        isn't enough, <strong>savings pay first</strong>, so you don't have to sell investments at a bad moment.
      </p>
      <div className="amounts">
        <span>Put in:</span>
        {AMOUNTS.map((a) => (
          <button key={a} type="button" disabled={game.cash <= 0} onClick={() => act(deposit, a)}>
            {money(a)}
          </button>
        ))}
        <button type="button" disabled={game.cash <= 0} onClick={() => act(deposit, game.cash)}>
          All cash ({money(game.cash)})
        </button>
      </div>
      <div className="amounts">
        <span>Take out:</span>
        {AMOUNTS.map((a) => (
          <button key={a} type="button" disabled={game.savings <= 0} onClick={() => act(withdraw, a)}>
            {money(a)}
          </button>
        ))}
        <button type="button" disabled={game.savings <= 0} onClick={() => act(withdraw, game.savings)}>
          Everything
        </button>
      </div>
      <p className="hint">Tip: keep enough for one or two vet bills (about 3,000–5,000 coins).</p>
    </Modal>
  )
}
