# Architecture

**Status:** 🟢 v2 playable end to end (branch `v2-play`) · Stack: Vite + React 19, plain JS (ESM), plain CSS. **No backend, no database, no live API.** Hosted on Vercel as a static site.

## Principles

1. **Engine = all rules, no visuals.** `src/engine.js` exports pure functions `(state, …) → newState`. Testable in Node (`npm test`).
2. **One state object, held by `App.jsx`.** Screens get `game` (read-only) and `act(fn, ...args)`.
3. **Screens never calculate.** They display and call engine functions.
4. **Data is pre-computed** in `src/data/` (v2: `database.json`, contract in [database.md](database.md); v1: `rounds.json`). *Why:* hackathon Wi-Fi, rate limits and expired keys can break a live demo.
6. **Database-driven (v2).** The engine hard-codes no ticker, year or event; it validates the database (`validateDatabase`, run by `npm test`) and adapts to whatever it contains.
7. **Seeded randomness (v2).** The app passes a seed to `createInitialState(seed)`; random draws (start year, 4 companies/year, events) use `state.rng`. Same seed = same game.
5. **One folder per person** → no Git conflicts.

*Why no backend:* only a leaderboard or accounts would need it. Neither helps the lesson; both add risk.

## Folder map

Full paths on purpose: the KB hook detects new folders by looking for them here.

| Path | Purpose | Owner | Doc |
|---|---|---|---|
| `index.html` | Page shell | — | [setup](setup.md) |
| `src/main.jsx` | Mounts `<App/>` | — | [app-shell](modules/app-shell.md) |
| `src/App.jsx` | State holder, layout, modal switching, phase-driven popups | shared | [app-shell](modules/app-shell.md) |
| `src/index.css` | Theme vars, pixel font, layout grid, base component styles | shared | [app-shell](modules/app-shell.md) |
| `src/config.js` | Every number + `PHASES` + `TICKERS` | #3 | [game-design](game-design.md#4-the-economy) |
| `src/engine.js` | All rules | #3 | [engine](modules/engine.md) |
| `src/database.js` | Loads, auto-detects and validates the database | #3 | [database](database.md) |
| `src/engine.test.js` | Executable spec (`node --test`) | #3 | [engine](modules/engine.md#tests) |
| `src/mock/` | `fakeState.js` for UI work without the engine (`?fake`) | #3 | [engine](modules/engine.md#fake-state) |
| `src/data/` | `investment_market.json` (#2) + `extras.json` overlay | #2 | [data](data.md), [database](database.md) |
| `src/screens/` | `HUD`, `ActionBar`, `Modal`, `Journal`, `Shop`, `Market`, `Bank`, `EventPopup`, `Results`, `End` | #1 | one doc each in [modules/](modules/) |
| `src/scene/` | `Farm`, `Cow` (+ future `Hay`, sprites, sound hooks) | #4 | [farm-scene](modules/farm-scene.md) |
| `public/assets/` | The team's own 8-bit SVG art (paths via `src/scene/art.js`); fonts and sounds not shipped | #4 | [assets](assets.md) |
| `scripts/simulate.mjs` | Balance simulation (`npm run sim`) | #3 | [engine](modules/engine.md#simulation) |
| `scripts/kb/` | KB sync engine | — | [kb-maintenance](kb-maintenance.md) |
| `docs/` | Knowledge base | all | [README](README.md) |

## Data flow

```
                 ┌────────────── App.jsx ──────────────┐
                 │ const [game, setGame] = useState(…) │
                 │ act = (fn, …a) => setGame(s => fn(s, …a))
                 └───────┬───────────────────┬─────────┘
        game (read-only) │                   │ act
                         ▼                   ▼
          screens/* + scene/*  ── onClick → act(buyHay, 3)
                                           act(feedAnimal, id)
                                           act(midYearEvent) …
                         │
                         ▼
     engine.js (pure) ── reads ── config.js · database.js ← data/investment_market.json + data/extras.json
```

Initial state: `createInitialState()` (v2: `createInitialState(seed)`), or `fakeState` when the URL has `?fake`.

## Phase flow (v2)

```
 page load / Play again
        │ createInitialState({ seed: Date.now() })   (age 25, $10,000, retire 65, goal $1M; URL can override)
        ▼            act(midYearEvent)           act(endYear)             act(continueGame)
      year  ─────────────────────────▶  event  ────────────▶  results  ─────────────────▶ year (turn +1)
        │ news (hidden real year)        random event         one year later, age +1
        │ feed (locks via canAdvance)    lastEvent            lastResults
        │ plan: shop/market/bank                                   │ age ≥ retireAge
                                                                   ▼
                                                     end  (game.end: won / reasons / education)
                                                     End → Play again → new game
```

v1 was the same loop, fixed to 3 rounds (2020–2022).

| `game.phase` | Rendered by `App.jsx` |
|---|---|
| `year` | Farm + HUD + Journal + ActionBar; Shop/Market/Bank modals on demand |
| `event` | same + `EventPopup` (non-dismissable) |
| `results` | same + `Results` (non-dismissable) |
| `end` | `End` only (retirement summary) |

No setup screen. URL params (`?start=&retire=&goal=&seed=`) set a repeatable game for demos.

## Persistence

None (refresh = new game). Optional stretch: save `game` to `localStorage` in `App.jsx`.

**Last updated:** 2026-12-03 — `public/assets/` = the team's own 184 SVG sprites; screens get every image path from `src/scene/art.js`.

- 2026-11-29: new `src/screens/BreakingNews.jsx` (breaking-news bubble) and `src/data/scenario.json` (default scripted scenario).

- 2026-11-29: new `src/screens/NewsPlane.jsx` and `src/screens/NewsBasket.jsx` (news plane + basket, Tech/Energy/World); `BottomBar.jsx` has a News button.
