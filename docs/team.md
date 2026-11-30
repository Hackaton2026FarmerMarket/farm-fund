# Team, timeline & integration

**Status:** 🟢 · 6 hours · 4 people · one folder per person to avoid Git conflicts.

## Roles & ownership

| Who | Role | Owns (only they edit freely) | How they work |
|---|---|---|---|
| **#1: UI** | Builds and checks every screen | `src/screens/*` | Brief [jobs/ui.md](jobs/ui.md) · by hand or agent `/job ui` · `?fake` until the engine lands |
| **#2: Data & scenario** | One fixed demo scenario: events + real stock prices + inflation + news/recap texts | `src/data/*`, schema in `docs/data.md` | Brief [jobs/data.md](jobs/data.md) · by hand or agent `/job data` |
| **#3: Job A, Engine** | All rules, tests, simulation, balancing | `src/engine.js`, `src/engine.test.js`, `src/config.js`, `src/mock/`, `scripts/simulate.mjs` | Claude agent: **`/job engine`** → brief [jobs/engine.md](jobs/engine.md) |
| **#4: Job B, Farm & delivery** | Pixel farm, cow states, animations, sounds, deploy, demo | `src/scene/*`, `public/assets/*`, `docs/demo.md` | Claude agent: **`/job farm`** → brief [jobs/farm.md](jobs/farm.md) |

**Shared files** (`src/App.jsx`, `src/index.css`, `package.json`, `CLAUDE.md`, `README.md`, `docs/team.md`, `docs/architecture.md`, `docs/setup.md`, …: anything not listed in `docs/ownership.json`): anyone may edit, minimal changes, announce in chat.

## Ownership

`docs/ownership.json` maps each role to its branch and the files (code **and docs**) it owns. On a role branch:
- **Claude can't edit another role's files**: a PreToolUse hook blocks the edit and tells the agent to file a request instead.
- **Git refuses the commit** if it touches another role's files (pre-commit hook). Bypass only when agreed with the owner: `git commit --no-verify`.
- **Requests** go to the owner's inbox `docs/requests/<role>.md` (`- [ ] from #N: what + why (date)`). The owner sees open requests at session start and in `npm run kb:status`.
- **No status board to fight over**: each doc has its own `**Status:**` line, edited only by its owner. `npm run kb:status` prints the board.
- **Append-only docs merge automatically** (`.gitattributes` `merge=union`): `changelog.md`, `decisions.md`, `docs/requests/*`.
- On `main` nothing is enforced (integration).

## Branches

| Branch | Role | Brief |
|---|---|---|
| `ui` | #1 UI | [jobs/ui.md](jobs/ui.md) |
| `data` | #2 Data | [jobs/data.md](jobs/data.md) |
| `job-engine` | #3 Engine | [jobs/engine.md](jobs/engine.md) |
| `job-farm` | #4 Farm | [jobs/farm.md](jobs/farm.md) |

Start (each person, once):
```bash
git clone https://github.com/Hackaton2026FarmerMarket/farm-fund.git && cd farm-fund
npm install                     # also installs the pre-commit hook
git switch <your-branch>        # ui | data | job-engine | job-farm
claude                          # then type: /job
```

Each working step (the `/job` skill does this for agents):
```bash
git pull --rebase origin main   # get everyone's merged work
# … work, npm test, npm run build …
git push                        # your branch
git switch main && git pull && git merge --no-ff <your-branch> && npm test && npm run build && git push && git switch <your-branch>
```
Merge to `main` small and often; since nobody shares files, merges are clean. If a merge conflicts, it's in a shared file: fix it on `main`, together with whoever touched it.

**Status:** v2 is playable end to end (branch `v2-play`, integration). UI and data owners: see your inbox for what changed in your files.

**Scope now (v2, decided 2026-11-29):** no setup page: the player starts at 25 with $10,000 (retire at 65, goal $1M by default); the game ends at 65 with a won/lost summary + education; farmer age shown, **year hidden** during play, **4 random companies per year**, random events, everything read from the database ([database.md](database.md)). Seeded randomness (D-18).

### Contracts between people
| Between | Contract | If it changes |
|---|---|---|
| Data ↔ Engine | `src/data/investment_market.json`, format in [database.md](database.md) (shared doc; both data-team and contract formats are auto-detected). Values/texts free; shape changes together | Request in the other's inbox **before** merging a shape change; `npm test` validates the real file |
| Engine ↔ UI / Farm | State shape + function list in [modules/engine.md](modules/engine.md) + `src/mock/fakeState.js` | #3 updates the doc and fakeState in the same commit and adds a note to `docs/requests/ui.md` + `farm.md` |
| UI ↔ Farm | `App.jsx` renders `<Farm game act />` (farm needs no App change). **All game sounds belong to the farm** (`useGameSounds`); screens play none, only optional clicks via `play()`. Shared look = `index.css` variables | Announce before touching App.jsx / index.css |

### How to work in parallel
- UI (#1) and Farm (#4) develop with **`http://localhost:5173/?fake`**: a full fake state (`src/mock/fakeState.js`). Change its `phase` to `'event'`, `'results'` or `'end'` to build those screens.
- Engine (#3) is implemented (PR #1). After merge, everyone can play the real game without `?fake`; `npm test` and `npm run sim` guard the rules and the balance.
- Screens call engine functions through `act(fn, ...args)` and never compute rules, so when #3 merges a function, the UI starts working with no UI change.
- Everyone launches with **`/job`**: it detects the role from the branch, loads the brief, handles the inbox, and resumes where it stopped.

## Timeline

| Time | What | Done when |
|---|---|---|
| 0:00–0:30 | Lock rules + contract together, repo + Vercel | Everyone has run `npm install && npm run dev`; Vercel link works |
| 0:30–2:45 | Parallel work | #3: engine steps 1–5 merged · #1: all screens on fake state · #4: farm steps 1–4 · #2: scenario numbers verified |
| **2:45–3:15** | **Integration: playable start to finish, even if ugly** | Checklist below passes without `?fake` |
| 3:15–4:30 | Inflation, balancing, play-testing | 3 full playthroughs with different strategies |
| 4:30–5:15 | Polish (animations, sounds, text). **Feature freeze at 5:15** | — |
| 5:15–6:00 | Rehearse demo ×2, deploy, local copy + screen recording backup, Q&A prep | [demo.md](demo.md) + [judging.md](judging.md) checklists |

## Priorities

- **Must-have:** 3-year loop · feeding with lock · shop/market/bank · mid-year events · results · end screen with recap
- **Nice-to-have:** inflation · animations · music · calf event · more companies
- **Cut:** crops · leaderboard · accounts · live API · mobile app

## Integration checklist (2:45)

- [ ] `npm test` → 0 failing (todo allowed only for nice-to-haves)
- [ ] Fresh load shows the year's news in the news basket (plane + farm basket), 6 hungry cows, $10,000 cash
- [ ] Market "buy" and Next year are locked; buying hay + clicking the 6 cows unlocks them
- [ ] Selling stocks works while locked
- [ ] All-in Zoom, no savings → 2020 vet popup shows a forced sale at the mid price
- [ ] Results show milk, interest, stocks ±%, inflation line
- [ ] 2021 calf appears; 2022 hay price jumped
- [ ] End screen: score, stars, lessons list, Play again resets
- [ ] Not feeding a cow two years → it leaves; all cows gone → game over screen
- [ ] `npm run build` passes; Vercel preview works

## Git workflow

- See [Branches](#branches). One branch per role, merged to `main` after each working step.
- Commit message: `area: what` (`engine: vet payment cascade`).
- Each commit includes its doc update. The pre-commit hook reminds you; Claude does it automatically.

**Last updated:** 2026-11-29 — judging sheet: rehearsal + Q&A prep in the timeline.
