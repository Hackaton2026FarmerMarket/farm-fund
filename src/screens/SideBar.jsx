// Vertical side buttons that open modals. Always visible next to the farm.
// Docs: docs/modules/app-shell.md
import { canAdvance, midYearEvent } from '../engine.js'

export default function SideBar({ game, act, onOpen }) {
  const unlocked = canAdvance(game)
  return (
    <nav className="sidebar">
      <button type="button" className="sidebar__btn" onClick={() => onOpen('journal')} title="Journal">
        <span className="sidebar__icon">&#x1F4D6;</span>
        <span className="sidebar__label">Journal</span>
      </button>
      <button type="button" className="sidebar__btn" onClick={() => onOpen('shop')} title="Shop">
        <span className="sidebar__icon">&#x1F6D2;</span>
        <span className="sidebar__label">Shop</span>
      </button>
      <button type="button" className="sidebar__btn" onClick={() => onOpen('market')} title="Stock Market">
        <span className="sidebar__icon">&#x1F4C8;</span>
        <span className="sidebar__label">Market</span>
      </button>
      <button type="button" className="sidebar__btn" onClick={() => onOpen('bank')} title="Bank">
        <span className="sidebar__icon">&#x1F3E6;</span>
        <span className="sidebar__label">Bank</span>
      </button>
      <div className="sidebar__spacer" />
      <button
        type="button"
        className="sidebar__btn sidebar__btn--advance"
        disabled={!unlocked}
        title={unlocked ? 'Next year' : 'Feed every animal first'}
        onClick={() => act(midYearEvent)}
      >
        <span className="sidebar__icon">&#x23E9;</span>
        <span className="sidebar__label">Next year</span>
      </button>
    </nav>
  )
}
