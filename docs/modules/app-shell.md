# App shell: App, HUD, ActionBar, Modal, styles

**Status:** 🟢 v2 · **Owner:** shared (App.jsx, index.css) / #1 UI (HUD, ActionBar, Modal) · Files: `src/App.jsx`, `src/main.jsx`, `src/index.css`, `src/screens/HUD.jsx`, `src/screens/ActionBar.jsx`, `src/screens/Modal.jsx`

## Purpose
Holds the game state and switches screens: farm (HUD on top, farm + action bar in the center, journal on the side, modals on top) → retirement summary. There is no setup page: a game starts right away.

## Contract
```jsx
// App.jsx: the ONLY setState in the app
const [game, setGame] = useState(() => newGame())   // createInitialState({ seed: Date.now(), …URL params })
const act = (fn, ...args) => setGame((s) => fn(s, ...args))
```

| Component | Props | Engine |
|---|---|---|
| `<HUD game />` | display | `money`, `progress`, `stockValue` |
| `<ActionBar game act onOpen />` | `onOpen('shop' \| 'market' \| 'bank')` | `canAdvance`, `hungryCount`, `act(midYearEvent)` |
| `<Modal title onClose? />` | omit `onClose` → non-dismissable | — |
| Shop / Market / Bank | `{ game, act, onClose }` | see their docs |
| EventPopup / Results | `{ game, act }`, shown by phase | `endYear`, `continueGame` |
| `<End game onRestart />` | `onRestart` → a new game | `game.end` |

Initial state: `?fake` → `fakeState`; otherwise a new game (age 25, $10,000), optionally set by `?start=&retire=&goal=&seed=` for a repeatable demo.

## UI
- HUD: **Year N · Age A** (never the real year), cash, savings, investments, cows, hay.
- Action bar: Feed shop · Stock market · Bank · **Next year** (green; disabled with "🌾 Feed your N hungry cows first").
- Theme in `index.css`: `--bg --panel --ink --muted --good --bad --border --radius --pixel`; v2 classes at the end of the file (goal bar, stalls, split bar, results table, end sections; `.setup*` classes are unused leftovers). Pixel font from `/assets/fonts/PixelOperator8.ttf` when present.
- Fits 1280×720.

**Last updated:** 2026-12-04 — `index.css` uses the team's own sprites (coin icon, news page = panel 9-slice with a newspaper masthead, tutorial farmer = `farmer-idle` strip at 8x (`farmer-wave` on the welcome bubble), game over = CSS night sky + gravestone, `.company__logo`).

- 2026-11-29: `App.jsx` shows `BreakingNews` (phase `year` + `game.breaking`); `index.css` adds the breaking bubble, event choice and green sick-animal styles.

- 2026-11-29: `App.jsx` shows `NewsPlane` (phase `year` + `newsAlert > 0`) and the `NewsBasket` modal (`modal === 'news'`, opened with `act(readNews)`); BottomBar gets a 🧺 News button with a badge; `index.css` adds the plane/banner/basket styles.

- 2026-11-29: the News button left the bottom bar: `Farm` now renders the basket (`onOpenNews`); `Modal` has a `wide` prop; `index.css` has the book styles.

- 2026-11-29: Journal modal + bottom-bar button removed (its content is the Farm diary in `NewsBasket`); `HUD` no longer shows the goal bar or years left. Bottom bar = Shop + Next year.
