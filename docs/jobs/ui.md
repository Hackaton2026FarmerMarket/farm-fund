# Job: UI (screens)

**Status:** 🟢 v2 screens built on `v2-play` (integration); remaining: polish, pixel font, layout · **Who:** #1 · **Branch:** `ui` · **Launch:** `/job ui` (or just `/job` on branch `ui`) · **Inbox:** `docs/requests/ui.md`

## Mission
Turn the placeholder screens into a clear, friendly, kid-proof interface: HUD, action bar, journal and the 6 modals (shop, market, bank, event popup, results, end). Every number the player needs is visible; every locked button says *why*.

## You own (edit freely)
`src/screens/*` · `docs/modules/{app-shell,journal,shop,market,bank,events,results,end-screen}.md` · `docs/jobs/ui.md`

## Don't touch (request via their inbox)
`src/engine.js`, `src/config.js`, `src/mock/` → engine (#3) · `src/data/` → data (#2) · `src/scene/`, `public/` → farm (#4).
**Shared:** `src/App.jsx`, `src/index.css`: minimal edits, announce them. Screen-specific CSS goes in `src/screens/<Screen>.css` (yours), not `index.css`.

## Read first
`CLAUDE.md` → `docs/modules/engine.md#state` (what you display) → each screen's doc in `docs/modules/` → `docs/game-design.md` §2–3

## How to work
- `npm run dev` → **`http://localhost:5173/?fake`**: full fake state. Set `phase` in `src/mock/fakeState.js` to `event` / `results` / `end` to see those screens (it's #3's file: change it locally, **don't commit it**, or ask #3).
- Screens **display** and call `act(engineFn, ...args)`. Never compute rules (locks come from `canAdvance`, prices from state). Display-only math (rounding, %) is fine.
- **Sounds:** game sounds (coin, hurt, power_up) are played by the farm scene (#4, `useGameSounds`). Don't play them in screens, or they'll play twice. UI-only click sounds may use `play()` from `src/scene/sound.js` once #4 ships it.
- Pixel font + palette come from `index.css` variables (`--panel`, `--border`, `--good`, `--bad`, `--pixel`).

## Steps

| # | Do | Done when |
|---|---|---|
| 1 | HUD + ActionBar: icons, Next year lock tooltip, layout fits 1280×720 | readable from the back of a room |
| 2 | Shop: hay stepper + "buy for hungry cows", cow button lock reason, "hay keeps" hint, price was/now | fake + real engine |
| 3 | Market: 4 stall cards (emoji, name, kid text, owned, last year ±%), buy amounts, sell all, 🔒 buy lock with "you can still sell" | — |
| 4 | Bank: deposit/withdraw amounts, "used first in emergencies", expected interest | — |
| 5 | EventPopup: what was paid with what ("Delta: bought for 67, sold for 30"), cow left / calf | phase `event` in fake |
| 6 | Results: world recap, milk/interest/stocks ±%, inflation line | phase `results` in fake |
| 7 | End: score, stars, breakdown money/herd/hay, lessons, play again | phase `end` in fake |
| 8 | Journal: year groups, icons, auto-scroll to newest | — |
| 9 | Integration pass with the real engine (no `?fake`) + run the UI items of the checklist in `docs/team.md` | full game playable |

## Definition of done
All screens styled and readable at 1280×720 · every lock explains itself · no console errors · `npm run lint` clean · module docs' Status lines 🟢.
