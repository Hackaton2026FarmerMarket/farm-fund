# Database contract (data ↔ engine)

**Status:** 🟢 the engine reads `src/data/investment_market.json` (data team format, auto-detected) + the overlay `src/data/extras.json` through `src/database.js` · **Owner:** shared. #2 Data fills the file, #3 Engine reads it. Change the *shape* only together; values and texts are free.

The game is **database-driven**: the engine hard-codes no ticker, no year, no event. Add or remove companies, years, news or events in the file and the game adapts on the next load. `npm test` runs `validateDatabase()` on the real file, so a broken entry fails the tests with a clear message instead of crashing the demo.

## File and formats

The engine reads **one file: `src/data/investment_market.json`** (one import line in `src/database.js`). `normalizeDatabase()` auto-detects two formats:

- **Data team format** (current file): `metadata`, `investments[]` with `yearly_growth_percent: [12, -9, …]` (one number per year, in %) and optional `mid_year_percent`, `newspaper.editions[{ year: 1, articles: [{ headline, body, related_tickers }] }]`. Year 1 = `metadata.start_year` if present, else **2000**. Optional top-level `years[]` and `events[]` as below.
- **Contract format** (below): calendar years as keys.

Both become the same normalized shape, so either can be edited freely.

**Overlay (`src/data/extras.json`, contract format)** is merged on top, by calendar year and ticker: `years[]` (inflation, feedShock, recap), `companies[]` (display fields only: emoji, logo, kidText, genericName…), `news[]` (appended), `events[]` (replaces the event list). Overlay entries for a year or ticker the main file doesn't have are ignored (validation warns about unknown tickers). This lets the data team keep editing their file without merge conflicts with text additions.

### Contract format

```json
{
  "years": [
    { "year": 2000, "inflation": 0.034, "feedShock": 1, "recap": ["Internet companies crashed after years of hype.", "…"] }
  ],
  "companies": [
    {
      "ticker": "AAPL",
      "name": "Apple",
      "logo": "shiny-fruit",
      "emoji": "🍎",
      "kidText": "Makes computers and music players.",
      "genericName": "a computer maker",
      "returns": {
        "2000": { "end": 0.42, "mid": 0.8 },
        "2001": { "end": 1.47 }
      }
    }
  ],
  "news": [
    { "year": 2000, "text": "Everyone wants to buy shares of new internet companies.", "tickers": ["AMZN"] },
    { "year": 2000, "text": "Oil prices are climbing.", "tickers": [] }
  ],
  "events": [
    { "id": "vet", "kind": "bad", "effect": "bill", "cost": 80, "targetsAnimal": true, "weight": 3,
      "text": "One of your cows is sick! The vet costs 80 coins.",
      "unpaid": "Without the vet, the cow went to live on a neighbor's farm." },
    { "id": "calf", "kind": "good", "effect": "newCow", "weight": 2, "text": "A calf is born on your farm!" },
    { "id": "fair", "kind": "good", "effect": "cash", "amount": 60, "weight": 2, "text": "Your milk won a prize at the fair!" },
    { "id": "quiet", "kind": "neutral", "effect": "none", "weight": 2, "text": "A calm year on the farm." }
  ]
}
```

## Fields

| Field | Required | Meaning | If missing |
|---|---|---|---|
| `years[].year` | ✔ | Real calendar year (≈2000–2010). **Never shown to the player.** | — |
| `years[].inflation` | | Price increase that year (`0.034` = 3.4%) | `defaultInflation` (2%) |
| `years[].feedShock` | | Extra multiplier on hay price that year (food crisis) | `1` |
| `years[].recap` | | "What happened in the world" lines for the results screen. The engine always adds the year's biggest winner/loser among the companies the player saw (or "every company fell/grew") | only the generated line |
| `companies[].ticker` | ✔ | Unique id | — |
| `companies[].name`, `emoji`, `kidText` | ✔ / opt. / ✔ | Shown on the market stall | emoji → 📈 |
| `companies[].logo` | | The company's 16px mark, a file name in `public/assets/companies/` (`"shiny-fruit"` → `shiny-fruit.svg`); lowercase letters, digits and `-` only (validated) | the emoji is shown |
| `companies[].genericName` | | "an airline", for younger players | name |
| `companies[].returns[year].end` | ✔ per listed year | Price at start of next year ÷ price at start of this year (`0.42` = −58%) | company not offered that year; held value unchanged |
| `companies[].returns[year].mid` | | Price at mid-year ÷ start of year (forced sales) | `1 + (end − 1) / 2` |
| `news[].year` | ✔ | Which year the article belongs to | — |
| `news[].text` | ✔ | Kid-friendly headline. **No dates, no year numbers, nothing that gives the year away.** | — |
| `news[].tickers` | | Companies it's about (informative; **all** of the year's news is shown, since there are few articles per year) | general |
| `events` (whole list) | | Mid-year events | `CONFIG.defaultEvents` (vet, fence, calf, fair, quiet) |
| `events[].effect` | ✔ | `bill` (pay `cost`) · `newCow` · `cash` (+`amount`) · `none` | — |
| `events[].weight` | | Relative chance | `1` |
| `events[].targetsAnimal`, `unpaid` | | For bills: an animal leaves if the bill can't be paid | — |

## How the engine uses it

- **Year sequence:** the start year **chosen by the player** (`getSetupOptions().startYears` lists the database years; missing → random), then +1 real year per game year, wrapping to the first year after the last. The real year is stored in state as `dataYear` and never displayed.
- **Offer:** each year, `companiesPerYear` (4) companies drawn at random (seeded) among those with `returns[dataYear]`. Fewer available → all of them.
- **News:** all articles of `dataYear`.
- **End of year:** every holding × `returns[dataYear].end` (missing → unchanged).
- **Mid-year event:** one event drawn by `weight`.

## Validation (`validateDatabase`, run by `npm test`)

**Errors** (test fails): no companies, no years, missing ticker, duplicate ticker, a return that isn't a positive multiplier (−100% or worse), unknown event `effect`, a bill without a positive `cost`, a news or recap text containing a year like 2003 (would reveal the date).
**Warnings**: a year with fewer than `companiesPerYear` companies, news mentioning an unknown ticker.

Check your edits with `npm test` (or `node -e "import('./src/database.js').then(d => console.log(d.validateDatabase(d.rawDatabase)))"`).

## v1 files

`rounds.json` and `companies.json` (v1, 2020–2022) are no longer read by the engine. `companies.json` is still imported by the v1 Market screen until #1 moves it to `offeredCompanies(game)`; then #2 can delete both.

**Last updated:** 2026-12-03 — optional `companies[].logo` (the company mark in `public/assets/companies/`); extras.json overlay; recap = data lines + generated winner/loser.

## Scenario file (`src/data/scenario.json`, contract format)

The default database. Extra fields: `scenario {id, startYear, retireAge, goal, offerAll}` (`offerAll` = every company with data that year is on the shelf, so unlocking = a company's first `returns` year); per company `delistedAfter` (later years: shares worth 0); per year `cowPriceShock` (multiplier on cow price), `breakingNews {title, text}` and `farmEvent {id, kind, effect, text, cost?, amount?, count?}`. A year with a `farmEvent` uses it instead of the random pool. New event effect `sick` (needs a `cost`). Texts never contain years (validated). The old 14-company dataset stays loadable via `setDatabase(rawDatabase, rawExtras)`.

- 2026-11-29: news items and `breakingNews` accept an optional `topic` (`tech|energy|world`); without it, the sector of the `tickers` decides (`CONFIG.newsTopics`). `database.js` passes `topic` through.
