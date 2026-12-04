// First-year tutorial: a farmer welcomes the player, then guides them through year one,
// REACTING to what they do. The intro bubbles advance on a button; after that each step clears
// itself when the matching action is taken (buy hay → feed → read news → invest → advance).
// Display only: reads `game`, never calls the engine. Docs: docs/modules/tutorial.md
import { useEffect, useState } from 'react'
import { hayNeeded, hungryCount, stockValue } from '../engine.js'

// Opening bubbles — no action needed, the player clicks through them.
const INTRO = [
  { title: 'Welcome to FarmerMarket!', text: 'Take care of your farm and invest to survive financially through the years.' },
  { title: "Let's begin!", text: "I'll walk you through your very first year, one step at a time." },
]

// Guided steps. `done(game)` = this step is finished; the current step is the first not-done one.
const STEPS = [
  {
    id: 'hay',
    target: '.bottombar__btn:not(.bottombar__btn--advance)',
    title: "Let's head to the Shop!",
    text: 'Open the 🏪 Shop and buy enough hay to feed every animal.',
    done: (g) => g.hay >= hayNeeded(g),
  },
  {
    id: 'feed',
    target: '.pen',
    title: 'Needs come first',
    text: 'Now feed your animals: click each one with a 🌾 bubble until none are hungry.',
    done: (g) => hungryCount(g) === 0,
  },
  {
    id: 'news',
    target: '.farm__basket',
    title: 'Do your homework',
    text: "Open the 📰 news basket to read this year's headlines. The news gives clues, never answers.",
    done: (g) => g.newsAlert === 0,
  },
  {
    id: 'invest',
    target: '.farm__computer-sprite',
    title: 'Put your money to work',
    text: 'Open the 💻 computer and invest where you like — spread it out, never all in one basket.',
    done: (g) => stockValue(g) > 0 || g.savings > 0,
  },
  {
    id: 'advance',
    target: '.bottombar__btn--advance',
    title: "You're ready",
    text: 'When you are happy with your choices, press ⏩ Next year to see how they play out.',
    done: () => false, // the tutorial only shows on turn 1, so advancing the year ends it
  },
]

const MAX_RINGS = 4

function useRect(selector) {
  const [rects, setRects] = useState([])
  useEffect(() => {
    if (!selector) return undefined // intro bubbles have no ring; rects stays []
    const measure = () => {
      // every matching element gets a ring (e.g. all the animal pens)
      setRects([...document.querySelectorAll(selector)].map((el) => el.getBoundingClientRect()).map((r) => ({ top: r.top, left: r.left, width: r.width, height: r.height })))
    }
    measure()
    window.addEventListener('resize', measure)
    const t = setInterval(measure, 500)
    return () => {
      window.removeEventListener('resize', measure)
      clearInterval(t)
    }
  }, [selector])
  return rects
}

export default function Tutorial({ game, onDone, modal }) {
  const [intro, setIntro] = useState(0)
  const inIntro = intro < INTRO.length

  // Reactive step = the first one the player hasn't completed yet.
  const found = STEPS.findIndex((s) => !s.done(game))
  const si = found === -1 ? STEPS.length - 1 : found

  const content = inIntro ? INTRO[intro] : STEPS[si]
  const rects = useRect(inIntro ? null : STEPS[si].target)
  const pad = 6

  const total = INTRO.length + STEPS.length
  const current = inIntro ? intro + 1 : INTRO.length + si + 1

  // While a modal is open, hide the farmer but stay MOUNTED so the intro/progress isn't lost.
  if (modal) return null

  return (
    <div className="tutorial" role="dialog" aria-label="Tutorial">
      {/* 4 persistent rings: extra ones sit on ring 0 (hidden) and slide out to every pen, then merge back */}
      {Array.from({ length: MAX_RINGS }, (_, k) => {
        const rect = rects[k] ?? rects[0]
        if (!rect) return null
        return (
          <span
            key={k}
            className="tutorial__ring"
            style={{
              top: rect.top - pad,
              left: rect.left - pad,
              width: rect.width + pad * 2,
              height: rect.height + pad * 2,
              opacity: k < rects.length ? 1 : 0,
            }}
          />
        )
      })}
      <div className="tutorial__scene">
        <div className={`tutorial__farmer${inIntro && intro === 0 ? ' tutorial__farmer--wave' : ''}`} aria-hidden="true" />
        <div className="tutorial__bubble">
          <h3>{content.title}</h3>
          <p>{content.text}</p>
          <div className="tutorial__nav">
            <button type="button" className="tutorial__skip" onClick={onDone}>
              Skip tutorial
            </button>
            <span className="tutorial__dots">
              {current}/{total}
            </span>
            {inIntro && (
              <button type="button" className="primary" onClick={() => setIntro(intro + 1)}>
                {intro + 1 < INTRO.length ? 'Next' : "Let's go!"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
