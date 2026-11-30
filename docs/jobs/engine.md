# Job: Engine

**Status:** 🟢 v1 merged (PR #1) · 🟢 v2 steps 1–8 done (27 tests, sim) · step 9 browser playthrough waits for #1's v2 screens · **Who:** #3 (Claude agent) · **Branch:** `job-engine` · **Launch:** `/job engine` (or just `/job` on branch `job-engine`) · **Inbox:** `docs/requests/engine.md`

## Mission
**v2:** turn the 3-year game into an **endless game whose goal is to retire**: farmer age, hidden real years (≈2000–2010), 4 random companies per year, random events, everything read from `database.json` so the game adapts when the data changes. Contract: `docs/modules/engine.md` + `docs/database.md`. v1 (fixed 2020–2022) is done and merged.

## You own (edit freely)
`src/engine.js` · `src/engine.test.js` · `src/config.js` · `src/mock/fakeState.js` · `scripts/simulate.mjs` (new) · `docs/modules/engine.md` · `docs/game-design.md` §4 numbers

## Don't touch (request via their inbox `docs/requests/<role>.md`)
- `src/screens/*`: UI teammate
- `src/data/*.json`: data teammate. Their **schema contract is `docs/data.md`**. Read data only through `rounds` / `getRound()`. If they change the schema, adapt the engine and say so in the changelog.
- `src/scene/*`, `public/*`: farm (#4)
- `src/App.jsx`, `src/index.css`: shared, so announce before editing

## Read first (in this order)
1. `CLAUDE.md`
2. `docs/modules/engine.md`: **the contract**: state shape, `lastEvent` / `lastResults` shapes, the exact rule for every function
3. `docs/game-design.md`: the *why* behind each rule
4. `docs/database.md`: the v2 database contract (shared with #2)
5. `src/engine.test.js`: the executable spec

## Steps v2 (in order, commit after each)

| # | Do | Done when |
|---|---|---|
| 1 | `rng.js`-style helpers inside the engine (mulberry32 `next`, `pick`, `pickWeighted`, `sample`) + `createInitialState(seed)` | same seed → identical state (test) |
| 2 | `validateDatabase(db)` + test that runs it on the real `src/data/database.json` (until #2 delivers it: a small `src/mock/database.sample.json` in the same shape) | broken sample entries are reported clearly |
| 3 | Years: `dataYear`, `turn`, `age`; `startYear` draws `offered` and filters news; `continueGame` moves to the next database year with wrap-around | 30-year test game never crashes |
| 4 | Market: `buyStock` only for `offered`; holdings of any ticker move with `returns[dataYear].end` (missing → unchanged) | tests for both |
| 5 | Events pool: `midYearEvent` draws by weight; effects `bill`, `newCow`, `cash`, `none`; `mid` fallback | tests per effect |
| 6 | Retirement: `retirementGoal` grows with inflation, `fortune`, `canRetire`, `retire`, `score` (stars by age); lessons dated by age | tests |
| 7 | Switch `fakeState.js` to the v2 shape; remove v1 `rounds.json` import (with #2) | `?fake` still renders every phase |
| 8 | `npm run sim` v2: N seeds × strategies until retirement; tune `retirementGoal` so balanced retires ~45–55 and earliest | sim goal ✔ |
| 9 | Browser playthrough to retirement without `?fake` (with #1's v2 screens) | no console errors |

Keep `fakeState.js` matching the contract if you add or rename a field (the UI teammate depends on it).

## Rules that matter most
- Pure functions: return new objects, never mutate, no React/DOM. **Randomness only through `state.rng`** (seeded): never `Math.random` or `Date` in the engine.
- **Never show the real year**: nothing the engine writes to the journal, lessons or results may contain `dataYear`.
- Nothing hard-coded about content: tickers, years and events come from the database.
- Money in state = integers; `feedPrice` / `cowPrice` stay unrounded and are rounded when charged.
- Invalid action (locked, not enough cash/hay) → return the **same** state object.
- Lesson texts are kid-friendly, specific and dated by age: "At 41 you had to sell Delta mid-year to pay the vet."

## Definition of done (v2)
- `npm test`: 0 failures (incl. database validation on the real file) · `npm run lint` clean · `npm run build` passes
- `npm run sim`: balanced retires earliest on average
- Full game playable to retirement in the browser without `?fake`; no calendar year visible anywhere

## Git
Branch `job-engine`. Small commits (`engine: vet payment cascade`). Pull main before each step, merge into `main` after each green step so the UI person sees progress (flow in `/job` and `docs/team.md#branches`). Target: steps 1–5 merged **before integration (2:45)**.
