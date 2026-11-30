// Bottom of the farm: Feed shop · Stock market · Bank · Next year.
// Next year is locked until canAdvance(). Docs: docs/modules/app-shell.md
import { canAdvance, hungryCount, midYearEvent } from '../engine.js'

export default function ActionBar({ game, act, onOpen }) {
  const unlocked = canAdvance(game)
  const hungry = hungryCount(game)
  return (
    <nav className="action-bar">
      <button type="button" onClick={() => onOpen('shop')}>🏪 Feed shop</button>
      <button type="button" onClick={() => onOpen('market')}>📈 Stock market</button>
      <button type="button" onClick={() => onOpen('bank')}>🏦 Bank</button>
      <button type="button" className="primary" disabled={!unlocked} onClick={() => act(midYearEvent)}>
        ⏩ Next year
      </button>
      {!unlocked && <span className="hint">🌾 Feed your {hungry} hungry cow{hungry > 1 ? 's' : ''} first</span>}
    </nav>
  )
}
