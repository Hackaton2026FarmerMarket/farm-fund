# Game design: rules, numbers and *why*

**Status:** 🟢 v2 playable (engine + screens, branch `v2-play`) · Numbers mirror `src/config.js` and the database contract in [database.md](database.md). Change them there **and** here.

## 1. Pitch

**Farm Fund** is a farm game where the player learns to manage money with real companies and a market story inspired by 2000–2010 (the yearly returns are fictional, see [data.md](data.md)). The player is a 25-year-old farmer with a few cows. Every year they first feed their animals, then decide what to do with the money left over: buy cows, save, or invest in the companies on offer that year after reading the news. Then the game jumps forward one year: the farmer gets one year older and the results come in.

**There is no setup page: the game starts right away.** The player is told their age (**25**) and what they own (**$10,000** and 6 cows). The retirement target uses defaults from `src/config.js`: **retire at 65 with $1,000,000** (shown in the HUD progress bar). The real start year is drawn at random and stays hidden.

**The game ends at the retirement age.** If their fortune reaches the goal, they **win** and see a summary of what went well. If not, they see a summary of **what happened and why**, plus a short **education text** to do better next time.

During the game the calendar year is **never shown**: only "Year 4 · Age 33". News is written without dates, so the player reasons like a real investor instead of remembering what happened next.

### Learning goals
1. **Needs first.** Take care of what you're responsible for before taking risks.
2. **Keep savings for emergencies.** Surprises happen; without a cushion you're forced into bad decisions.
3. **Don't put all your eggs in one basket.** One lucky bet can turn around; spreading out is safer.
4. **Inflation is real.** Prices go up every year; cash that sits still loses value.
5. **Time and compounding.** Investing early and steadily is what reaches big goals.

### Audience & tone
Young players. Gentle: animals never die, they "go to live on a neighbor's farm". Crises appear only through their effects on prices and daily life.

## 2. Screen

- **Center: the farm.** Pixel-art scene with environment (grass, trees, fences, barn in center), animal pens around the farmhouse. Healthy cows bob, hungry cows show a hay bubble, weak cows are gray with a red "!".
- **Top: HUD.** **Year N · Age A** (never a calendar year), cash, savings, animals, hay, and a **progress bar: fortune / goal** with years left.
- **Bottom bar:** Journal · Shop · Next year.
- **In-scene computer:** clickable laptop near the animals opens the stock market + bank modal.
- **Retirement screen:** won → highlights + stars; not won → reasons + education.

## 3. A year, step by step

1. **News.** The journal shows this year's articles (clues, never answers, never a date) and the 4 companies on offer.
2. **Feeding.** Every cow starts the year hungry. Buy hay, click each cow. **Buying stocks, buying cows and "Next year" are locked until every cow is fed**, or the player can't afford enough hay even after emptying savings. Selling stocks and the bank stay open.
3. **Planning (optional):** buy cows, buy extra hay (it keeps), save (+3%), invest in **this year's 4 companies**, sell anything you hold, or keep cash.
4. **Next year → mid-year event**, drawn at random: a vet bill, a broken fence, a calf, a prize at the fair, or a quiet year. Bills are paid **cash → savings → stocks at the mid-year price**; if even that can't cover it, nothing is paid and the animal leaves.
5. **One year later:** what happened in the world (the data's recap + the year's biggest winner and loser among the companies you saw, without dates), milk, interest, each holding before → after, inflation, animals weak or gone, **"You are now 31"**, fortune vs goal and years left.
6. **Retirement:** when the farmer reaches the chosen age, the game ends with the summary.

## 4. The economy

Money is in dollars. All values in `src/config.js`.

| Item | Value | Config | Why |
|---|---|---|---|
| Starting age | 25 | `startingAge` | Shown to the player at the start; 40 years of farming before 65 |
| Retirement age | 65 (default; 28–70 via URL, 28 = a 3-year live demo) | `retireAge` | Long enough for compounding to matter |
| Goal | $1,000,000 (default; $250k–$5M via URL) | `goal.default` | Needs investing: farming alone doesn't get there |
| Starting cash | $10,000 | `startingCash` | Feeding 6 cows ≈ half of it: needs first, then choices |
| Starting cows | 6 | `startingCows` | A full-looking pen; can lose a few and keep playing (was 3; with 6 the $1M goal is easier, see `npm run sim`) |
| Hay | $800 / cow / year | `feedPrice` | Feeding 6 cows ≈ 48% of starting cash |
| Cow | $800 | `cowPrice` | Pays back in ~1 year |
| Milk | $2,000 / healthy cow / year, weak 40% | `milkPrice`, `weakMilkShare` | Tuned with `npm run sim` |
| Savings | +3% / year | `savingsRate` | Safe, slightly above default inflation |
| Inflation | from the database, else 2% | `defaultInflation` | Hay, cow and milk prices all follow it |
| Companies offered | 4 per year | `companiesPerYear` | Enough to diversify, few enough to read |
| Max cows | 12 | `maxCows` | Layout limit (3 rows × 4 lanes in the pen) |
| Events | vet $500 · fence $1,500 · calf · fair +$3,000 · quiet | database, else `defaultEvents` | Emergencies sized to hurt without wiping out |

**Balance (from `npm run sim`, database + extras, start 25 with $10k, retire at 65):** balanced play averages ~$5.2M and always reaches the $1M goal; all-in on one company ~$3.0M (always reaches $1M, but far more volatile); farming only ~$0.66M, saving only ~$0.51M, cash only ~$0.31M: none of them reach $1M. So the default goal is reached only by investing.

### Hunger
- Fed this year → healthy (a weak cow recovers).
- Not fed for one year → weak (40% milk, gray sprite turns **green**).
- Not fed two years in a row → leaves the farm (sprite turns **purple** briefly).
- **No animals left = game over.** When the last animal has died or left, the year's results are shown, then the game-over screen (never a win). It takes priority over retirement.

### Stocks
- Each company has a **yearly return** per year in the database, and optionally a mid-year price (if missing, halfway between 1 and the yearly return). The market shows **last year's change** and **this year's news** for each company.
- **Every year, 4 companies are drawn at random** among those with data that year. Only those can be bought.
- **Holdings carry over**: a company you hold keeps following its returns even when it's not on offer (no data that year → unchanged), and you can always sell it.

### Time & hidden years
- The game starts at the chosen year, then moves **one real year per game year**, wrapping to the first year after the last one. The real year is kept in the state (`dataYear`) but never displayed.
- Inflation and an optional hay price shock come from the same year.

### Retirement summary
- **Fortune** = cash + savings + stocks + herd (healthy cows at cow price, weak at half) + hay.
- **Won** (fortune ≥ goal): "You retired at 65 with $1,380,000: $380,000 more than your goal!" + highlights (investment gains, savings covered every emergency, diversification, healthy herd, total milk) + 1 tip. Stars: ⭐ at the goal, ⭐⭐ at 1.2× goal, ⭐⭐⭐ at 1.5× goal.
- **Not won**: the shortfall, then up to 4 reasons from what really happened: investments lost money, money invested in few years, cash sleeping while prices rose, all-in on one company, emergencies forced sales, cows lost or weak, a goal that needed more growth per year than is realistic. Then 1–3 **education texts** matching those reasons (compound interest, diversification, emergency fund, inflation, needs first, realistic goals, patience).
- **Lessons** collected during the game are dated by age: "At 33 you put 100% of your investments in Apple."

## 5. Content (from the database)

Everything content-related comes from `src/data/` and follows [database.md](database.md): companies, yearly returns, news, recaps, inflation, events. **Nothing is hard-coded in the engine**: add a company, a year or an event and the game uses it. Missing pieces have fallbacks (default inflation, default events, a recap generated from the year's biggest winner and loser). `npm test` validates the real database, including "no year number in any text".

## 6. Scope

- **Must-have:** setup choices, year loop with age, feeding with lock, 4 random companies per year, shop/market/bank, random events, results with age + goal, retirement summary (won / not won + why + education).
- **Nice-to-have:** save/continue (localStorage), animations, music, more events, more data years.
- **Cut:** crops, leaderboard, accounts, live API, mobile app.

## 7. Implementation choices

Logged in [decisions.md](decisions.md) (D-15 onward). Change them if the team disagrees.
- Seeded randomness: the app gives a seed (`Date.now()`, or `?seed=` for a repeatable demo); the engine never calls `Math.random`.
- The sick cow is the first healthy cow. Unaffordable bill → nothing paid, the cow leaves.
- Forced stock sales: biggest holding first, only what's needed, at the mid-year price.
- Cows bought during a year and newborn calves arrive fed.
- Prices (hay, cow, milk) are stored unrounded and rounded when shown or charged.
- All of the year's news is shown (not only news about the 4 offered companies): there are few articles per year, and they hint at the whole market.

## 8. Open questions

- [ ] Let the player pick retirement age / goal again later (engine still supports it: `createInitialState({ retireAge, goal })`, URL params)?
- [ ] More data years: a 35-year game repeats a 10-year database 3.5 times.
- [ ] Target age of players: real names vs generic names (`genericName`).

**Last updated:** 2026-11-29 — min retirement age 28 for a 3-year demo.

- 2026-11-29: news basket sections (tech / energy / world) configured in `CONFIG.newsTopics`; no gameplay numbers changed.
