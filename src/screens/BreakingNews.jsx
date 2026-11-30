// BREAKING NEWS bubble: pops out at the start of a year that has a big event.
// Display only: closing it calls the engine's dismissBreaking.
// Docs: docs/modules/events.md
import { dismissBreaking } from '../engine.js'

export default function BreakingNews({ game, act }) {
  const b = game.breaking
  if (!b) return null
  return (
    <div className="breaking-backdrop" onClick={() => act(dismissBreaking)}>
      <div className="breaking" role="alertdialog" aria-label="Breaking news" onClick={(e) => e.stopPropagation()}>
        <div className="breaking__tag">🔴 BREAKING NEWS</div>
        <h2 className="breaking__title">{b.title}</h2>
        <p className="breaking__text">{b.text}</p>
        <button type="button" className="primary" onClick={() => act(dismissBreaking)}>
          Got it
        </button>
      </div>
    </div>
  )
}
