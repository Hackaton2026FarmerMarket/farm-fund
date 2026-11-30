# Decisions

Don't re-propose a rejected idea without new information. Newest first.

## Rejected at kickoff (from the team plan)

| Idea | Decision | Why |
|---|---|---|
| Live stock API | ❌ pre-computed JSON | Can break during the demo; we need ~12 numbers |
| Backend / database | ❌ | Nothing in the game needs it |
| Flat 2% inflation | ❌ → real inflation | A flat rate hides "savings can lose value" |
| Cashing out stocks every year | ❌ → holdings carry over | Annual cash-out rewarded lucky all-in bets |
| Tesla as a company | ❌ | Its 2020 ~8× made gambling the best strategy |
| Instant animal death | ❌ → weak first, then leaves | Chance to recover; gentler for kids |
| Drag-and-drop feeding | ❌ → click | Faster to build, reliable in a demo |
| Planting crops | ❌ (pitch as next step) | A third full system; doesn't fit 6 h |
| Form-style UI | ❌ → farm in the center | Feels like a game, not homework |
| One HTML file | ❌ → modules | 4 people on one file = constant Git conflicts |
| Mobile app | ❌ → web | Faster to build, easy on a projector |

## Implementation choices (contract writing, 2026-11-29)

- **D-1 · Scripted events per year** in `rounds.json` (not random). The vet bill *must* land during the 2020 crash for the demo.
- **D-2 · Sick cow = first healthy cow.** Deterministic and demo-safe. Alt: random.
- **D-3 · Forced sales: biggest holding first, only what's needed.** Simple, predictable, matches "Delta: bought for 100, sold for 45". Alt: proportional.
- **D-4 · Feed shock applied in January** of its year (2022), inflation at year end. So the war's feed price jump is felt when buying hay that year.
- **D-5 · Prices stored unrounded, rounded when shown/charged.** Makes "Hay now costs 43 (was 41)" match compounding.
- **D-6 · Milk after hunger.** A cow that just turned weak earns 25; a cow that left earns nothing.
- **D-7 · Bought cows and calves arrive fed.** Buying happens after feeding; re-locking would confuse.
- **D-8 · `act(fn, ...args)` + `useState` in App, no reducer/context.** Matches the plan ("App.jsx holds state"), zero boilerplate, engine functions stay plain.
- **D-9 · `?fake` URL flag** instead of a code toggle. No one edits a shared file to switch.
- **D-10 · Node's built-in test runner with `todo` tests.** Zero deps; tests double as the rules spec.
- **D-11 · One fixed scenario for the demo; randomness later.** The demo needs the vet bill during the 2020 crash every time. Later: random events/scenarios via a seeded RNG stored in state (keeps the engine pure and replayable).
- **D-12 · Two jobs run by Claude agents** with self-contained briefs in `docs/jobs/`. Each brief lists owned / forbidden files so agents never collide with the humans on UI and data.
- **D-13 · Enforced ownership, 4 branches, no shared status board.** `docs/ownership.json` + PreToolUse block + blocking pre-commit; cross-role changes go through inboxes; status lives in each doc; append-only docs use `merge=union`. Why: 4 people (2 of them agents) editing the same docs would overwrite each other. Alt: conventions only (agents don't reliably follow them).
- **D-14 · Unaffordable vet bill → nothing is paid, the cow leaves.** Avoids a partial fire sale that still loses the cow. Kinder and simpler to explain.
- **D-15 · v2: endless game, goal = retire.** Farmer starts at 30, +1 per year; retire when fortune ≥ a goal that grows with inflation; stars by retirement age. Supersedes the fixed 3-year game (D-4 years 2020–2022) and the score vs 800.
- **D-16 · Real returns ≈2000–2010, year hidden.** The player sees `Year N · Age A`, never the calendar year, so they can't look up the future. Random start year, then real order, wrap-around after the last year. News/recaps must not contain years (validated).
- **D-17 · 4 random companies per year, database-driven.** Drawn among companies with data that year; holdings of non-offered companies keep moving and stay sellable. No ticker/year/event in code: change the database, the game adapts; `validateDatabase` guards it in `npm test`.
- **D-18 · Seeded randomness (supersedes D-11).** Seed from the app, `rng` in state, engine stays pure; same seed replays the same game.
- **D-19 · Random event pool replaces scripted events (supersedes D-1).** Events live in the database with weights; good + neutral weight should stay ≥ 40%.
- **D-20 · Player chooses start year, retirement age (35–70) and goal ($250k–$5M); the game ends at that age (supersedes D-15's endless game + Retire button and stars by age).** Won → highlights + stars by margin over the goal; not won → reasons from the game's own stats + education texts. Economy moved to dollars; milk price tuned with `npm run sim`.
- **D-21 · The engine reads the data team's file as is.** `src/database.js` auto-detects the data-team format (yearly % arrays, newspaper editions) and the contract format, fills gaps with fallbacks (2% inflation, default events, generated recap) and validates it in `npm test`. No migration needed to play.
- **D-22 · No game over when all cows leave.** ~~The game ends only at retirement; the farmer can buy cows again.~~ **Reversed 2026-11-29 (user request): when no animal is left alive, it is game over** (see D-30).
- **D-23 · Data overlay `extras.json`.** Texts, inflation, recaps, events and extra news live in an overlay merged by year/ticker, so the data team's file stays theirs and edits never conflict. Overlay entries for unknown years/tickers are ignored.
- **D-24 · Returns are fictional (data team's choice), stated as "inspired by 2000–2010".** The KB no longer claims real history. Swapping in real returns is a data-only change.
- **D-25 · v2 screens built on an integration branch (`v2-play`) with the user's go-ahead**, to make the game playable now; UI/data owners were told in their inboxes so they continue from it instead of redoing it.
- **D-26 · No setup page (supersedes D-20's player choices).** The game starts right away at age 25 with $10,000; retirement defaults 65 / $1M from config (URL params keep start year, retirement age and goal settable for demos). The engine API is unchanged.
- **D-27 · Judging-driven priorities.** The judges' sheet scores technical Q&A, live demo (tie-break), originality + next steps, and presentation, each /10. Demo stability comes first: a fixed-seed 3-year demo (`retireAge.min` lowered to 28), backups, feature freeze. Details in `docs/judging.md`.
- **D-29 · Feed-first lock removed (reverses the "Feed first" golden rule), team-agreed 2026-11-29.** `canAdvance()` returns `true`, so investing / buying cows / "Next year" are never blocked by hunger; the 5 screens unlock automatically (they derive from `canAdvance`). "Needs first" is now taught by **consequence** — an unfed cow goes weak then dies (death cutscene) — not by prevention. Made on `job-farm` with #3's and #1's go-ahead (engine temporarily owned by #4 in `ownership.json`, restored after).
- **D-28 · Scripted demo scenario.** The game plays a deterministic 10-year scenario with real data (2002–2011), companies unlocking 4→6→8→all, scripted farm events, a BREAKING NEWS bubble, and sick cows that must be treated (green, no milk for a year) or die the next year. Chosen so the live demo is identical every time. Random mode stays available through `setDatabase`.
- **D-30 · Game over when no animal is left (reverses D-22), 2026-11-29.** Checked in `continueGame` after the year's results screen (so the player sees how the last animal was lost): `isGameOver(state)` → phase `end`, `end.gameOver = true`, never a win, no stars, reasons from the stats + the "needs first" and "emergency savings" lessons. Takes priority over retirement.
