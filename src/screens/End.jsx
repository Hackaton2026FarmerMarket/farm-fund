// Retirement summary (phase 'end'): won → what went well; not won → what happened and why;
// always a little education. Play again starts a new game. Docs: docs/modules/end-screen.md
import { money } from './Money.jsx'
import { farm } from '../scene/art.js'

const PARTS = [
  ['cash', '🪙 Cash'],
  ['savings', '🏦 Savings'],
  ['stocks', '📈 Investments'],
  ['herd', '🐄 Cows'],
  ['hay', '🌾 Hay'],
]

export default function End({ game, onRestart }) {
  const e = game.end
  if (!e) return null
  if (e.gameOver) return <GameOver end={e} onRestart={onRestart} />
  return (
    <div className="end">
      <h1>{e.gameOver ? '🌾 Game over: the farm is empty' : e.won ? '🏖️ Happy retirement!' : '🧾 Retirement day'}</h1>
      {e.won && <p className="end__stars">{'⭐'.repeat(e.stars)}</p>}
      <p className="end__big">
        {money(e.fortune)} <small>goal {money(e.goal)} at age {e.age}</small>
      </p>
      <div className="goal__bar">
        <div className={e.won ? 'goal__fill' : 'goal__fill goal__fill--short'} style={{ width: `${Math.min(100, (e.fortune / e.goal) * 100)}%` }} />
      </div>

      <section className="end__section">
        <h2>{e.won ? '🎉 What went well' : '🔍 What happened'}</h2>
        <ul>{(e.won ? e.highlights : e.reasons).map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="end__section end__learn">
        <h2>💡 Good to know</h2>
        {e.education.map((t) => <p key={t}>{t}</p>)}
      </section>

      <section className="end__section">
        <h2>📦 Your fortune</h2>
        <table className="end__table">
          <tbody>
            {PARTS.map(([k, label]) => (
              <tr key={k}>
                <td>{label}</td>
                <td>{money(e.breakdown[k])}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {game.lessons.length > 0 && (
        <section className="end__section">
          <h2>📝 Moments to remember</h2>
          <ul>{game.lessons.map((l, i) => <li key={i}>{l.text}</li>)}</ul>
        </section>
      )}

      <button type="button" className="primary" onClick={onRestart}>
        Play again
      </button>
    </div>
  )
}

// Game over (no animal left): a night graveyard, one tombstone, one lesson. Deliberately almost no numbers.
function GameOver({ end, onRestart }) {
  return (
    <div className="gameover">
      <div className="gameover__grave">
        <img className="gameover__stone" src={farm('gravestone')} alt="" draggable="false" />
      </div>
      <h1 className="gameover__title">Game over</h1>
      <p className="gameover__text">Your last animal is gone.</p>
      <p className="gameover__lesson">{end.education[0]}</p>
      <button type="button" className="gameover__btn" onClick={onRestart}>
        Try again
      </button>
    </div>
  )
}
