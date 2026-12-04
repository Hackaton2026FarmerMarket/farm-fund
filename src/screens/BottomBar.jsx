// Bottom action bar with main buttons. Always visible below the farm.
// Docs: docs/modules/app-shell.md
import { canAdvance, midYearEvent } from '../engine.js'
import { icon } from '../scene/art.js'

const Icon = ({ src, alt }) => <img src={src} alt={alt} className="bottombar__icon" />

export default function BottomBar({ game, act, onOpen }) {
  const unlocked = canAdvance(game)
  return (
    <nav className="bottombar">
      <button type="button" className="bottombar__btn" onClick={() => onOpen('shop')}>
        <Icon src={icon('crate')} alt="Shop" />
        <span className="bottombar__label">Shop</span>
      </button>
      <button
        type="button"
        className="bottombar__btn bottombar__btn--advance"
        disabled={!unlocked}
        title={unlocked ? 'Next year' : 'Feed every animal first'}
        onClick={() => act(midYearEvent)}
      >
        <Icon src={icon('sign-wheat')} alt="Next year" />
        <span className="bottombar__label">Next year</span>
      </button>
    </nav>
  )
}
