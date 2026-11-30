# Judging: how we're scored and how we win points

**Status:** 🟢 · Source: the judges' sheet (*Fiche Juges*) · **Owner:** shared (everyone reads it before the demo)

## The sheet

4 criteria, each **/10**, total **/40**. **Tie-break: criterion 2 (live demo & functionality).**

Calibration used by judges: **1–2** not working / off-topic · **3–4** incomplete / fragile · **5–6** working and solid · **7–8** very well executed · **9–10** exceptional for one day.

| # | Criterion | What judges look for | Our target |
|---|---|---|---|
| 1 | **Technical mastery (Q&A)** | Justified tech choices, real understanding of the code, precise answers to technical questions | 8+ |
| 2 | **Live demo & functionality** ⚖️ tie-break | App really works live, scope achieved in one day, stability | 9 |
| 3 | **Originality & approach** | Interesting angle, real added value beyond a generic solution, **sustainability / next steps** | 8+ |
| 4 | **Presentation & clarity** | Smooth explanation of the problem, the demo, and the challenges we met | 8+ |

**Priority order for the last hours:** 2 (it also breaks ties) → 4 → 1 → 3. Never ship a feature that risks the demo's stability after the feature freeze.

---

## 1. Technical mastery (Q&A)

Everyone on the team should be able to answer these. Answers are short and point to the code.

| Likely question | Our answer |
|---|---|
| Why React + Vite, no backend? | Static web app: fastest to build and deploy, runs on a projector, nothing to break. Nothing in the game needs a server (no accounts, no leaderboard). |
| How is the code organized? | **Pure engine** (`src/engine.js`): every rule is a function `(state) → newState`, no React inside. **Screens** only display and call `act(engineFn)`. `App.jsx` is the only place with state. So rules are testable in Node and 4 people could work in parallel. |
| How do you know it works? | `npm test`: 29 tests (feeding lock, bill cascade, hunger, retirement, "no year ever shown", database validation, a 45-year game). `npm run sim`: plays 5 strategies × 10 start years × 5 seeds through the real engine. |
| Is the game balanced? | The simulator shows that the $1M goal at 65 is reached by the balanced investor in 100% of games (avg $5.2M), never by farming, saving or keeping cash. All-in also gets there but with much bigger swings. We tuned the milk price with it. |
| Where does the data come from? | `src/data/investment_market.json` (14 real companies, yearly returns inspired by 2000–2010, a newspaper) + `extras.json` (inflation, recaps, kid texts, more news, events). Returns are **fictional but plausible**, which we say openly. Swapping in real returns is a data-only change. |
| What if the data changes? | `src/database.js` detects the format automatically, merges the overlay, fills gaps (2% inflation, default events, generated recap) and `validateDatabase()` runs in the tests: a broken entry fails the build, not the demo. Nothing is hard-coded in the engine. |
| Randomness? | Seeded generator stored in the state: **same seed = same game**. That's how our demo is reproducible (`?seed=6`). The engine never calls `Math.random`. |
| How is the year hidden? | The state has `dataYear` but no screen renders it; the HUD shows *Year N · Age A*. A test scans every text the player can see for a 4-digit year. |
| How does the end summary know "why" you lost? | The engine keeps stats during the game (years invested, idle cash, all-in years, forced sales, lost cows, needed growth). `summarize()` turns the worst ones into reasons and picks matching education texts. |
| How did 4 people (2 with AI agents) not overwrite each other? | One branch and one folder per role (`docs/ownership.json`), enforced by hooks: Claude can't edit another role's files, git refuses the commit; requests go through inboxes. A living knowledge base (`docs/`) is kept in sync by hooks on every code change. |
| What was hard? | See [§4 challenges](#4-presentation--clarity). |

Rule: if you don't know, say which file it lives in and what you'd check. Don't guess.

---

## 2. Live demo & functionality ⚖️

**Script (~2–3 min), a scripted scenario so nothing surprises us:**
`http://localhost:5173/` (the scripted 10-year scenario, see [demo.md](demo.md); `?retire=28` for a 3-year version)

| Step | Do | Say |
|---|---|---|
| 1 | Show the farm + journal | "I'm 25, I have $10,000 and 3 cows. Each year I read the news, like a real investor, and I never see the date." |
| 2 | Click **Next year** (locked) → open 🏪 shop → *Buy 3 for the hungry cows* → click each cow | "**Needs first**: the market and the next year stay locked until my animals are fed." |
| 3 | 📈 Market → show a stall (last year's %, news) → **All cash** → buy BlackBerry → point at the 🥚🧺 warning | "Phones are hot. I go all-in, no savings… on purpose." |
| 4 | Next year → popup: **a calf is born** → results: BlackBerry +32% | "Looks great." |
| 5 | Year 2: feed, Market → *All cash* → **Buy Barrick Gold** (first stall; BlackBerry is under "You still own"), Next year → **vet bill: "Sold BlackBerry: worth $2,748, sold for $2,500 in a hurry"** | "**No savings**, so an emergency forces me to sell at a bad time." |
| 6 | Year 3: feed, Next year → results: *"A hard year… Every company you saw fell"* → **Retire 🏖️** | — |
| 7 | **Retirement summary**: shortfall, *investments lost money, all eggs in one basket, forced sale, unrealistic goal*, then 💡 3 education texts | "The game explains **why**, from what *you* did, and teaches the fix." |
| 8 | (If time) mention: normal game = age 25 → 65, goal $1M; only balanced investing reaches it (simulator) | — |

**Scope to name explicitly** ("built in one day"): a full game loop with 14 companies, 10 years of data, 50 news, 7 events, inflation, retirement summary; a tested engine (29 tests) + simulator; a knowledge base and team tooling.

**Stability checklist (before going on stage):**
- [ ] `main` pulled; `npm test` and `npm run build` green
- [ ] Demo URL rehearsed twice end to end, timed < 2:30
- [ ] Backup 1: `npm run build && npm run preview` (works offline)
- [ ] Backup 2: Vercel URL open in a second tab
- [ ] Backup 3: screen recording of the demo on the laptop
- [ ] Browser zoom so HUD + farm + journal fit the projector; close other tabs and notifications
- [ ] **Feature freeze** respected: no merge to `main` in the last 45 minutes

---

## 3. Originality & approach

What makes it more than a generic "budget app" or stock quiz:
- **Needs first, by design**: you physically feed the cows before you can invest. The lesson is something you do, not something you read.
- **Hidden dates**: real companies, a market story inspired by 2000–2010, but you never know the year, so you reason from the news instead of hindsight.
- **Consequences that carry over**: holdings keep moving after the year you bought them; emergencies hit when you have no savings; cows get weak if neglected.
- **A personal debrief**: the retirement summary explains *your* mistakes from *your* game, with short education texts. Losing teaches as much as winning.
- **Gentle for kids**: animals go to a neighbor's farm, crises only show up as prices and daily life.

**Sustainability / next steps** (judges explicitly score this):
1. **Real historical returns** and more years: data-only change thanks to the database layer.
2. **Classroom mode**: a teacher sets a seed so the whole class plays the same market, then compares debriefs.
3. **More choices on the farm**: crops, other animals (sprites already exist), loans with interest.
4. **Save/continue** (localStorage) for long games, and a "replay this seed" button.
5. **Content pipeline**: anyone can add companies, news or events in JSON; validation keeps it safe.
6. Translations (French first): all player text is in the data or in a few screens.

---

## 4. Presentation & clarity

**Structure (≈3 min total with the demo):**
1. **Problem (20 s):** kids rarely practice money decisions before they're real. Lessons about saving and diversifying are abstract.
2. **Our answer (20 s):** a farm where needs come first, the market is real-looking but undated, and every year has consequences.
3. **Demo (≈2 min):** the script above.
4. **Challenges (30 s), pick two:**
   - The data arrived in a different format than planned → we made the engine detect formats and validate data instead of rewriting it.
   - Balance: the first goal range was too easy/hard → we built a simulator to tune it with numbers, not guesses.
   - Hiding the year everywhere → enforced by a test on every visible text.
   - 4 people + AI agents in parallel → ownership rules + a self-updating knowledge base.
5. **Next steps (15 s):** classroom mode, real returns, crops.

**Tips:** one speaker drives the demo, another talks; say the lesson out loud at each step; end on the debrief screen, not on code.

---

## Owners

| Item | Owner |
|---|---|
| Demo script + rehearsal + backups | #4 (see [demo.md](demo.md)) |
| Q&A answers above | everyone; engine questions → #3, data → #2, screens → #1 |
| Slides (problem, answer, next steps) | #4 |
| Keep the stability checklist | #4 |

**Last updated:** 2026-11-29 — created from the judges' sheet.
