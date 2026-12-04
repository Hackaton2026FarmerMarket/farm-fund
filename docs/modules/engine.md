# Engine: the shared contract

**Status:** 🟢 v2 implemented and played end to end in the browser (29 tests, sim balanced) · v1 compatibility aliases removed · **Owner:** #3 (branch `job-engine`) · Files: `src/engine.js`, `src/database.js`, `src/config.js`, `src/engine.test.js`, `src/mock/fakeState.js`, `scripts/simulate.mjs`

## Purpose
Holds **all the rules and no visuals**. Each function takes the state and returns a new state. Screens never calculate; they call the engine and display the result. Invalid actions (wrong phase, locked, not enough money/hay, company not offered) return the **same state object**, so a UI bug can never corrupt the game.

Content comes only from the database through `src/database.js` ([database.md](../database.md)). No ticker, year or event is hard-coded: change the data file and the game adapts. Randomness only through the seeded `state.rng`: same seed = same game.

## State

```js
{
  phase: 'year',            // 'year' | 'event' | 'results' | 'end'
  seed: 42, rng: 42,        // seed from the app (Date.now() or ?seed=); rng advances on each draw
  turn: 1,                  // game year, shown as "Year N"
  age: 25,                  // farmer's age (config startingAge), +1 at each year end
  retireAge: 65,            // default (URL ?retire= can set 35–70)
  goal: 1_000_000,          // default (URL ?goal= can set $250k–$5M)
  firstYear: 2003,          // HIDDEN real start year (random, or URL ?start=). Never render it
  dataYear: 2003,           // HIDDEN real year being played. Never render it
  cash: 10_000, savings: 0, hay: 0,
  feedPrice: 800, cowPrice: 3_000, milkPrice: 2_000,   // unrounded, all follow inflation
  animals: [{ id: 1, name: 'Daisy', fed: false, weak: false }],
  nextId: 4,
  offered: ['AAPL', 'SU', 'NA', 'ABX'],  // this year's companies (the only ones you can buy)
  holdings: { AAPL: 9_200, BB: 3_100 },  // any ticker held (> 0); BB may not be offered anymore
  journal: [{ turn, age, kind, text }],  // kind: info | news | event | results | warning
  lessons: [{ turn, age, type, text, id? }], // type: noHay | allIn (id = ticker) | forcedSale | weak | animalLeft
  lastEvent: null,          // set by midYearEvent (below)
  lastResults: null,        // set by endYear (below)
  stats: { years, milk, interest, stockGain, emergencyCost, forcedSales, cowsLost, weakCows,
           idleCashYears, investedYears, allInYears, noHayYears, priceIndex },
  end: null,                // retirement summary when phase === 'end' (below)
}
```

### `lastEvent`
```js
{ id: 'vet', kind: 'bad', effect: 'bill' | 'newCow' | 'cash' | 'none', when: 'Year 4, mid-year', text: '…', cost: 2_500,
  paid: { cash, savings, stocks: [{ id: 'BB', soldValue: 600, got: 500 }] } | null,   // "worth 600, sold for 500"
  sickCow: 'Daisy' | null, animalLeft: 'Daisy' | null, calfName: 'Mabel' | null, bonus: 0 }
```

### `lastResults`
```js
{ turn: 3, age: 33,                                   // age AFTER the year ("You are now 33")
  recap: ['A hard year: …', 'Biggest winner this year: Apple Inc. (+18%).'],  // data lines + generated winner/loser
  milk: 8_400, interest: 180,
  stocks: { AAPL: { before: 7_800, after: 9_200, change: 0.18 } },  // every holding
  stocksTotal: { before: 7_800, after: 9_200, gain: 1_400, change: 0.18 },  // all holdings together
  inflation: 0.02, feedPriceBefore: 832, feedPriceAfter: 849,
  fortune: 48_100, goal: 1_000_000, yearsLeft: 32, becameSick: ['Rosie'], left: [] }
```

### `end` (retirement summary)
```js
{ won: true, gameOver: undefined /* true when no animal is left: won false, stars 0, reasons = why */, age: 65, goal: 1_000_000, fortune: 1_380_000, difference: 380_000, stars: 0–3,
  breakdown: { cash, savings, stocks, herd, hay },
  stats: { … },                       // copy of state.stats
  highlights: ['You retired at 65 with …', …],   // won: what went well
  reasons: ['You retired at 65 with …: $357,700 short …', …],  // lost: shortfall + why (max 4)
  education: ['Invested money grows, and then its growth grows too…', …] }    // 1–3 short lessons
```
Stars: 0 when the goal isn't reached; 1 at goal, 2 at ≥ 1.2× goal, 3 at ≥ 1.5× goal.

## Functions

| Function | Rule |
|---|---|
| `getSetupOptions()` | `{ startYears: [2000…2009], startAge: 25, retireAge: { min, max, default }, goal: { min, max, step, default } }`. Used to validate/clamp options (no setup page today) |
| `createInitialState({ seed, startYear, retireAge, goal })` | All optional. Invalid/missing start year → random (seeded). Age and goal clamped to the ranges. Then `startYear` |
| `startYear(state)` | Hay × the year's `feedShock`, cows hungry, draw `offered` (`companiesPerYear` among companies with data that year), journal: year header, **all** news of that real year, the offer list |
| `buyHay`, `feedAnimal`, `canAdvance` | Feed first: locked until every cow is fed or hay is unaffordable even after emptying savings |
| `buyCow` | Needs `canAdvance`, cash, < `maxCows`; arrives fed |
| `buyStock(state, ticker, amount)` | Needs `canAdvance` and `ticker ∈ offered`; clamp to cash |
| `sellStock(state, ticker)` | Any holding, offered or not, any time in phase `year` |
| `deposit` / `withdraw` | Phase `year`, clamped |
| `midYearEvent(state)` | Needs `canAdvance`. Lessons (noHay, allIn once per company). One event drawn by weight from the database (or `CONFIG.defaultEvents`): `bill` → cash → savings → stocks at mid price (biggest first; unaffordable → nothing paid, the targeted cow leaves) · `newCow` → calf (fed) · `cash` → +amount · `none`. Phase `event` |
| `endYear(state)` | Hunger (unfed → sick, treat at the shop vet) → milk (`milkPrice`, weak × `weakMilkShare`) → +3% savings → each holding × its real return (no data → unchanged) → inflation on hay, cow and milk prices → `age + 1` → stats, `lastResults`, journal. Phase `results` |
| `feedType(state, type)` | Feeds every hungry animal of one type (cow, pig, sheep, chicken) as far as the hay allows. Used by the pen's **Feed all** button |
| `isGameOver(state)` | `true` when `animals` is empty |
| `continueGame(state)` | **no animals left → phase `end` with `summarizeGameOver`** (game over). Else `age ≥ retireAge` → phase `end` with `end = summarize(state)`. Else next real year (wraps to the first after the last), `turn + 1`, `startYear` |
| `summarize(state)` | Builds the `end` summary: win highlights or loss reasons (investments lost, little invested, idle cash vs inflation, all-in, forced sales, lost/weak cows, over-ambitious goal) + matching education texts |
| `fortune(state)`, `breakdown(state)` | cash + savings + stocks + herd (weak = half) + hay at current prices |
| `score(state)` | `{ won, fortune, goal, stars, breakdown }` |
| `goalDifficulty(retireAge, goal)` | `{ years, growth, label, emoji }`: yearly growth needed to turn the starting farm + its yearly profit into the goal; comfortable ≤ 6%, challenging ≤ 12%, hard ≤ 16%, very hard |
| `progress(state)` | `{ fortune, goal, share, yearsLeft }` for the HUD |
| Market helpers | `offeredCompanies`, `otherHoldings` (held, not offered), `newsFor(state, ticker)`, `lastYearChange(state, ticker)` (previous real year or null), `allocation(state)`, `isAllIn(state)` |
| Helpers | `price(p)`, `money(n)` ("$12,500"), `stockValue`, `hungryCount`, `hayFor(animal)` (bales it eats: cow 5, pig 3, sheep 3, chicken 1), `hayNeeded`, `getCompany(ticker)` |

`src/database.js`: `db()`, `normalizeDatabase(raw, overlay?)`, `validateDatabase(raw, overlay?)` → `{ errors, warnings }`, `setDatabase(raw, overlay?)` (tests, sim, future scenario picker), `rawDatabase`, `rawExtras`.

## Config (`src/config.js`)
`startingAge 25 · retireAge { 35–70, default 65 } · goal { $250k–$5M, step $50k, default $1M } · defaultBaseYear 2000 · startingCash 10,000 · startingCows 6 · maxCows 12 · feedPrice 800 · cowPrice 3,000 · milkPrice 2,000 (tuned) · weakMilkShare 0.4 · savingsRate 0.03 · defaultInflation 0.02 · companiesPerYear 4 · weakCowValueShare 0.5 · allInShare 0.8 · idleCashShare 0.6 · investedShare 0.1 · stars { three 1.5, two 1.2 } · defaultEvents [vet, fence, calf, fair, quiet]`. Mirrored in [game-design.md](../game-design.md#4-the-economy).

## Tests
`npm test`: 29 tests. Rule tests run on a small **fixture database** (so data edits never break them); separate tests validate the **real** database and the data team's format. Covered: setup choices + clamping, same seed → same game, offer only from companies with data, the real year never appears in any player text, feeding lock, buy only offered / sell anything, holdings follow returns when not offered, bill cascade + mid fallback + unpaid, event effects, all-in once, hunger, year end, generated recap, feed shock, year wrap-around, retirement at the chosen age, won and lost summaries, a 40-year game on real data, the overlay merge, the market helpers.

## Simulation
`npm run sim [retireAge]` plays 5 strategies × every start year × 5 seeds on the real database until retirement. Results below were measured before `extras.json` (default inflation, 5 events); with extras and the current start (age 25, $10,000), at 65: balanced $5.2M avg (100% reach the $1M goal), allIn $3.0M, farmer $664k, saver $512k, hoarder $309k (none of the last three reach $1M):

| Strategy | Avg fortune at 65 | Reaches $5M at 65 | Avg at 45 | Reaches $250k at 45 |
|---|---|---|---|---|
| balanced (savings reserve, cows, spread over 4) | $4.09M | 16% | $314k | 100% |
| allIn (one company, no savings) | $2.25M | 0% | $233k | 40% |
| farmer (cows + savings, no stocks) | $772k | 0% | $216k | 20% |
| saver (all to the bank) | $628k | 0% | $166k | 0% |
| hoarder (cash only) | $416k | 0% | $138k | 0% |

Goal (exit 1 if broken): balanced ends richer than allIn and hoarder. So $250k = reachable early with good play or late by just farming; $1M = needs investing; $5M = rare, excellent play.

## Fake state
`src/mock/fakeState.js` = full v2 state (year 4, age 33, a weak cow, a held-but-not-offered company, forced sale, results, and a lost `end`; `wonSummary` exported to try the win screen). Open `/?fake`; set `phase` to `event`, `results` or `end`.

## Open questions
- [ ] Partial stock sales (`sellStock(state, id, amount?)`).
- [ ] Save/continue with localStorage (long games).
- [ ] With 10 years of data, a 35-year game repeats the cycle 3.5 times: more data years would help (#2).

**Last updated:** 2026-12-03 — `database.js` passes `companies[].logo` through and validates it (file-name characters only); the scenario test checks every logo file exists.

## Scenario support (v3)

- `createInitialState()` takes start year, retire age and goal from `scenario` (default 25 → 35, goal $120,000); `startYear` offers all companies with data when `offerAll`, applies `cowPriceShock`, sets `state.breaking`.
- `midYearEvent` plays the year's scripted `farmEvent`; `sick` sets `state.pendingTreatment {id, name, cost}`. New functions: `sickAnimals`, `canTreat(state, id?)`, `treatAnimal(state, id?)`, `skipTreatment`, `dismissBreaking`, `getScenario`. `treatAnimal` pays from cash only; `endYear` is not blocked: a pending treatment counts as skipped.
- Animals have `sick` / `healing`; sick or healing cows give no milk; a cow sick since an earlier turn dies (`lastResults.died`, `stats.cowsDied`). `delistedAfter` makes held shares worth 0.
- `npm run sim` plays the scenario once per strategy (deterministic). 40 tests (11 scenario tests).

- 2026-11-29 (news basket): state gains `newsAlert` (count of this year's stories); news journal entries carry `topic` (`tech|energy|world`) and `breaking`; new exports `newsTopic(item)`, `readNews(state)`, `newsBasket(state)`; `CONFIG.newsTopics` maps sectors to topics; `fakeState` has `newsAlert`. See `modules/news-basket.md`.

- 2026-11-29: `newsBasket(state)` also returns `diary[]` (non-news journal entries); the year-start journal note no longer mentions years until retirement.
