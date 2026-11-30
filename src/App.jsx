// Holds the game state, renders the farm environment + HUD + bottom bar, and opens modals.
// The ONLY place that calls setState. Screens get `game` (read-only) and `act(engineFn, ...args)`.
// Docs: docs/modules/app-shell.md

import { useEffect, useState } from 'react'
import { createInitialState, readNews } from './engine.js'
import { PHASES } from './config.js'
import { fakeState } from './mock/fakeState.js'
import HUD from './screens/HUD.jsx'
import BottomBar from './screens/BottomBar.jsx'
import Shop from './screens/Shop.jsx'
import Market from './screens/Market.jsx'
import Bank from './screens/Bank.jsx'
import Computer from './screens/Computer.jsx'
import BreakingNews from './screens/BreakingNews.jsx'
import NewsPlane from './screens/NewsPlane.jsx'
import NewsBasket from './screens/NewsBasket.jsx'
import EventPopup from './screens/EventPopup.jsx'
import Results from './screens/Results.jsx'
import Tutorial from './screens/Tutorial.jsx'
import End from './screens/End.jsx'
import Farm from './scene/Farm.jsx'

const USE_FAKE = new URLSearchParams(window.location.search).has('fake')

// The game auto-saves to localStorage so a refresh resumes exactly where you left off.
// Bump SAVE_VERSION whenever the engine's state shape changes, to drop now-incompatible saves.
const SAVE_KEY = 'farmfund:save'
const SAVE_VERSION = 2

function loadSave() {
  try {
    const data = JSON.parse(localStorage.getItem(SAVE_KEY))
    if (data?.version !== SAVE_VERSION || !data.game?.phase) return null // missing or from an older shape
    return data
  } catch {
    return null // storage unavailable or corrupted
  }
}
function writeSave(game, tutorialDone) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, game, tutorialDone }))
  } catch { /* storage full or blocked (private mode): play without saving */ }
}
function clearSave() {
  try { localStorage.removeItem(SAVE_KEY) } catch { /* ignore */ }
}

export default function App() {
  const [game, setGame] = useState(() => (USE_FAKE ? fakeState : loadSave()?.game ?? createInitialState()))
  const [modal, setModal] = useState(null) // 'shop' | 'computer' | 'news' | null (never persisted)
  const [tutorialDone, setTutorialDone] = useState(() => (USE_FAKE ? true : loadSave()?.tutorialDone ?? false))

  // Persist after every change (except in ?fake preview mode).
  useEffect(() => {
    if (!USE_FAKE) writeSave(game, tutorialDone)
  }, [game, tutorialDone])

  /** act(buyHay, 3) → setGame(s => buyHay(s, 3)). Engine functions are pure. */
  const act = (fn, ...args) => setGame((s) => fn(s, ...args))
  const restart = () => {
    setModal(null)
    setTutorialDone(false)
    clearSave()
    setGame(createInitialState())
  }
  const close = () => setModal(null)
  const openNews = () => {
    act(readNews)
    setModal('news')
  }
  const props = { game, act, onClose: close }

  if (game.phase === PHASES.END) return <End game={game} onRestart={restart} />

  return (
    <div className="app">
      <HUD game={game} onRestart={restart} />
      <main className="farm-area">
        <Farm game={game} act={act} onOpenComputer={() => setModal('computer')} onOpenNews={openNews} />
      </main>
      <BottomBar game={game} act={act} onOpen={setModal} />

      {game.phase === PHASES.YEAR && game.turn > 1 && game.newsAlert > 0 && modal !== 'news' && (
        <NewsPlane key={game.turn} count={game.newsAlert} onOpen={openNews} />
      )}
      {modal === 'news' && <NewsBasket {...props} />}
      {modal === 'shop' && <Shop {...props} />}
      {modal === 'computer' && <Computer {...props} />}
      {game.phase === PHASES.YEAR && game.breaking && game.turn > 1 && <BreakingNews game={game} act={act} />}
      {!tutorialDone && game.turn === 1 && game.phase === PHASES.YEAR && (
        <Tutorial game={game} modal={modal} onDone={() => setTutorialDone(true)} />
      )}
      {game.phase === PHASES.EVENT && modal !== 'shop' && <EventPopup game={game} act={act} onOpenShop={() => setModal('shop')} />}
      {game.phase === PHASES.RESULTS && <Results game={game} act={act} />}
    </div>
  )
}
