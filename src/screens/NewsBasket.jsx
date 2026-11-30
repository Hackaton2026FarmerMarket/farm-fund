// News: one newspaper page with Tech, Energy and World sections (so every story counted by the plane is shown). Display only: sorting lives in engine.newsBasket.
// Docs: docs/modules/news-basket.md
import { newsBasket } from '../engine.js'

const PAGES = [
  { id: 'tech', title: 'Tech', blurb: 'Computers, phones and the internet' },
  { id: 'energy', title: 'Energy', blurb: 'Oil, gas and power' },
  { id: 'world', title: 'World', blurb: 'Banks, weather, food and more' },
]

function Story({ n, i = 0 }) {
  return (
    <li style={{ animationDelay: `${0.35 + i * 0.07}s` }} className={`story ${n.breaking ? 'story--breaking' : ''} ${n.fresh ? 'story--fresh' : ''}`}>
      {n.breaking && <span className="story__when"><b className="story__flash">BREAKING</b></span>}
      <span className="story__text">{n.text}</span>
    </li>
  )
}

export default function NewsBasket({ game, onClose }) {
  const basket = newsBasket(game)
  const empty = PAGES.every((p) => basket[p.id].length === 0)
  return (
    <div className="news-overlay" onClick={onClose}>
      <button type="button" className="news-overlay__close" onClick={onClose} aria-label="Close">✕</button>
      <div className="news-overlay__inner" role="dialog" aria-label="News" onClick={(e) => e.stopPropagation()}>
        <div className="book book--single">
          <article className="book__page">
            <h3 className="book__title">News</h3>
            <div className="book__scroll">
              {empty && <ul className="book__stories"><li className="story story--empty">Nothing yet. Check back next year!</li></ul>}
              {PAGES.map((p) => basket[p.id].length > 0 && (
                <section key={p.id} className="book__section">
                  <h4 className="book__sectiontitle">{p.title} <small>{p.blurb}</small></h4>
                  <ul className="book__stories">
                    {basket[p.id].map((n, k) => <Story key={k} n={n} i={k} />)}
                  </ul>
                </section>
              ))}
            </div>
          </article>
        </div>
      </div>
    </div>
  )
}
