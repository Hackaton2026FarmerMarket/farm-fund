# Farm Fund — CLAUDE.md

Educational browser game (Vite + React 19, plain JS, no backend). **The game plays a scripted 10-year scenario (`src/data/scenario.json`: real companies 2002–2011 with progressive unlocks 4→6→8→all, BREAKING NEWS bubbles, sick cows to treat or lose) — deterministic.** **No setup page:** the player starts right away at **age 25 with $10,000** and 6 cows (retirement defaults: **65**, goal **$1M**, random hidden start year). Every year they read the news, **feed the cows first**, then buy cows, save (+3%/yr) or invest in **4 companies drawn at random** from the database that year (14 real companies, fictional yearly returns inspired by 2000–2010). **The calendar year is never shown during play**: only *Year N*. A random mid-year event (vet bill, calf, prize…) tests their savings. **At age 65 the game ends**: goal reached → win summary; not reached → what happened, why, and a short education text.

> **Version note:** v2 is fully playable: engine, market, results and retirement summary. All art is the team's own 8-bit SVG set (`public/assets/`, `docs/assets.md`).

**Lessons:** needs first · keep savings for emergencies · don't put all your eggs in one basket · inflation is real · time and steady investing reach big goals.

**Context:** 6-hour hackathon, 4 people, each owns one folder (`docs/team.md`): #1 UI (`src/screens/`, branch `ui`), #2 data/scenario (`src/data/`, branch `data`), #3 engine (branch `job-engine`), #4 farm + delivery (branch `job-farm`). Everyone starts with **`/job`** (briefs in `docs/jobs/`). Content is database-driven; randomness is seeded. Must-haves before polish; feature freeze at 5:15.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install deps + activate the git pre-commit KB reminder |
| `npm run dev` | http://localhost:5173 (game starts right away) · `?fake` = fake state · `?start=2003&retire=40&goal=250000&seed=42` = a set, repeatable (short) game for demos |
| `npm test` | Engine spec + database validation (`src/engine.test.js`, 29 tests) |
| `npm run sim [age]` | Balance check: 5 strategies × every start year until retirement, average fortune + how often $250k / $1M / $5M is reached |
| `npm run lint` | oxlint |
| `npm run build` / `npm run preview` | Production build / serve it (Vercel deploys `dist/`) |
| `npm run kb:check` | List docs older than their code |
| `npm run kb:status` | Status board (from each doc's Status line) + open requests per person |

## Project map

| Path | What | Owner | Doc |
|---|---|---|---|
| `src/engine.js` | **All game rules.** Pure functions `(state, …) → newState`. No React. | #3 | `docs/modules/engine.md` |
| `src/config.js` | Every number (prices, milk, rates, starting age, retirement goal, companies per year) + `PHASES` | #3 | `docs/game-design.md` |
| `src/engine.test.js` | Executable spec of the rules | #3 | `docs/modules/engine.md` |
| `src/mock/fakeState.js` | Fake state for building UI before the engine works | #3 | `docs/modules/engine.md` |
| `src/data/` | `investment_market.json` (#2: companies + yearly returns, newspaper) + `extras.json` (overlay: inflation, recaps, kid texts, more news, events) | #2 | `docs/data.md`, `docs/database.md` |
| `src/database.js` | Loads + auto-detects + merges the overlay + validates the database (`db()`, `validateDatabase`) | #3 | `docs/database.md` |
| `src/App.jsx` | Holds state, layout, opens modals. Only place with `setState` | shared | `docs/modules/app-shell.md` |
| `src/screens/` | HUD, ActionBar, NewsPlane + NewsBasket (`docs/modules/news-basket.md`), Shop, Market, Bank, EventPopup, Results, End, Modal | #1 | `docs/modules/<screen>.md` |
| `src/scene/` | Farm scene, clickable animals, hay, animations | #4 | `docs/modules/farm-scene.md` |
| `public/assets/` | The team's own 8-bit art: 184 SVG sprites in 14 groups (animals, strips, icons, companies, farm, tiles…), paths via `src/scene/art.js`. Fonts and sounds are not shipped | #4 | `docs/assets.md` |
| `docs/` | Knowledge base — start at `docs/README.md` | all | — |
| `scripts/kb/kb.mjs` | KB sync engine (hooks, pre-commit, CLI) | — | `docs/kb-maintenance.md` |

## How the code fits together

```
App.jsx  ── useState(createInitialState())
   │  act(engineFn, ...args)  ==  setGame(s => engineFn(s, ...args))
   ▼
screens/*, scene/*  ── read `game` (display only) ── call act(buyHay, 3), act(feedAnimal, id), …
   ▼
engine.js  ── pure rules ── reads config.js + database.js (← data/investment_market.json + data/extras.json)
```

Phases (`game.phase`): `year` (news → feeding → planning) → `event` (popup) → `results` (one year later, age +1) → next `year` … until the chosen retirement age → `end` (`game.end` = summary: won, reasons, education). **No animals left = game over** (`isGameOver`, `end.gameOver`), checked after the results screen.

## Golden rules

- **Screens never calculate.** Any rule or number → `engine.js` / `config.js`. Screens display and call `act(fn, …)`.
- **Engine is pure.** Return new objects, never mutate, no React/DOM. Keep `npm test` green.
- **No feed-first lock** (removed 2026-11-29, team-agreed): investing, buying cows and "Next year" are always allowed — `canAdvance()` returns `true`. "Needs first" is taught by **consequence** (unfed cow → weak → dies, death cutscene), not by blocking actions. Selling stocks and the bank are always allowed too.
- **Emergency order:** cash → savings → stocks at the mid-year price → otherwise the cow leaves.
- **Holdings carry over** between years (the anti-gambling rule). **Hay keeps** between years.
- **The state contract** (`docs/modules/engine.md#state`) is shared by 4 people: change it only with the team, and update `fakeState.js` + the doc in the same commit.
- **News gives clues, never answers.** Recaps reveal what happened.
- **Never show the calendar year.** UI shows `Year N`; `state.dataYear` is internal. Texts in the database must not contain years either (validated by `npm test`).
- **Database-driven:** no ticker, year or event hard-coded in code. Add it to the database and the game adapts. Randomness only through the seeded `state.rng`.
- **Demo stability first:** the live demo is a judged criterion and the tie-break (`docs/judging.md`). Don't merge risky changes to `main` near the end; keep the scripted scenario (`src/data/scenario.json`, plain `/`) working.
- **Kid tone:** short sentences; animals mostly "go to live on a neighbor's farm"; in the scripted scenario an untreated sick cow dies (told gently); pandemic/war shown only through prices and daily life.
- Market numbers are estimates until the data person (#2) verifies them.
- **Ownership:** on a role branch you may only edit files your role owns (`docs/ownership.json`), plus minimal edits to shared files. Edits to other roles' files are blocked by a hook. Ask them instead by appending `- [ ] from <you>: what + why (date)` to `docs/requests/<owner>.md`.

## How to use the knowledge base

- `docs/README.md` — index + who owns which doc. `npm run kb:status` = live status board.
- Before editing a feature, **read its module doc** in `docs/modules/`: contract, engine calls, UI states, open questions.
- Rules & numbers & *why* → `docs/game-design.md`. Rejected ideas → `docs/decisions.md` (don't re-propose them).
- **How judges score us** (4 criteria /10, live demo breaks ties), Q&A answers, demo stability checklist, next steps → `docs/judging.md`. Demo script (fixed seed) → `docs/demo.md`.
- Roles, contracts between people, timeline, integration checklist → `docs/team.md`. Agent job briefs → `docs/jobs/`.
- Database format (the data ↔ engine contract) → `docs/database.md`. Data sourcing/verification → `docs/data.md`. Assets + licences → `docs/assets.md`.
- Which doc covers which file → `docs/kb-map.json`.

## Keeping the KB in sync (mandatory, automated)

Hooks in `.claude/settings.json` run `scripts/kb/kb.mjs`:

- **After each Edit/Write** of code you're told which doc(s) to update.
- **Before you finish**, a Stop hook blocks once if a doc is still owed — from your edits *or* from any uncommitted code whose doc is untouched (Bash edits, teammates' IDE edits).
- **At session start** you get the list of docs that are stale vs git history.

When updating a doc: surgical edits to `Status`, `Contract`, `Rules`, `UI`, `Open questions`; bump `Last updated`; add one line to `docs/changelog.md`; keep the doc's `**Status:**` line current (that's the status board). Docs owned by another role: the hook routes you to their `docs/requests/<role>.md` instead. Update **this file** if commands, structure, contract or golden rules change. New file in an unmapped place → add a rule to `docs/kb-map.json` (+ a doc from `docs/modules/_template.md` if it's a new feature).

After `git pull`, or when the session-start note lists stale docs → run **`/kb-sync`**.
