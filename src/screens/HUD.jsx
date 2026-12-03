// Top bar: Year N, money, herd (one counter per animal type), hay.
// Display only. Docs: docs/modules/app-shell.md
import { useState } from 'react'
import { stockValue, animalKinds } from '../engine.js'
import { money } from './Money.jsx'
import { animalStill, icon } from '../scene/art.js'

const Icon = ({ src, alt }) => <img src={src} alt={alt} className="hud__icon" />


export default function HUD({ game, onRestart }) {
  const [confirming, setConfirming] = useState(false)
  const [closing, setClosing] = useState(false)

  const close = (cb) => {
    setClosing(true)
    setTimeout(() => { setConfirming(false); setClosing(false); cb?.() }, 180)
  }

  return (
    <>
      <header className="hud">
        <strong className="hud__time">Year {game.turn}</strong>
        <span className="hud__item" title="Cash">
          Cash {money(game.cash)}
        </span>
        <span className="hud__item" title="Savings (+3%/year)">
          Savings {money(game.savings)}
        </span>
        <span className="hud__item" title="Investments">
          Stocks {money(stockValue(game))}
        </span>
        {animalKinds(game).map((k) => (
          <span key={k.type} className="hud__item" title={k.label}>
            <Icon src={animalStill(k.type)} alt={k.label} />
            {k.count}
          </span>
        ))}
        <span className="hud__item" title="Hay bales">
          <Icon src={icon('hay')} alt="Hay" />
          {game.hay}
        </span>
        <button className="hud__reset" onClick={() => setConfirming(true)} title="Start a new game">
          New game
        </button>
      </header>

      {confirming && (
        <div className={`modal-backdrop hud__confirm-backdrop${closing ? ' hud__confirm-backdrop--out' : ''}`} onClick={() => close()}>
          <div className={`modal hud__confirm${closing ? ' hud__confirm--out' : ''}`} onClick={(e) => e.stopPropagation()}>
            <p className="hud__confirm-title">🐄 Start a new game?</p>
            <p className="hud__confirm-text">Your current progress will be lost.</p>
            <div className="hud__confirm-actions">
              <button className="hud__confirm-cancel" onClick={() => close()}>
                Keep playing
              </button>
              <button className="hud__confirm-ok" onClick={() => close(onRestart)}>
                New game
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
