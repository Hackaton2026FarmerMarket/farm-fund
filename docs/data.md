# Data: companies, years, news, events

**Status:** 🟢 playable · returns are **fictional, inspired by 2000–2010** (as stated in the file's metadata) · **Owner:** #2 Data

All content is pre-computed JSON in `src/data/`. No API is called during the game. Format and fallbacks: [database.md](database.md).

## Files

| File | Who edits | Content |
|---|---|---|
| `src/data/investment_market.json` | #2 Data (main file) | 14 companies with `yearly_growth_percent` for 10 years (year 1 = 2000), a newspaper with 2 articles per year |
| `src/data/extras.json` | anyone, overlay | Per year: inflation, feed shock, "what happened" recap. Per company: emoji, kid text, generic name. 3 extra news per year. 7 events |

`src/database.js` merges the overlay onto the main file by calendar year and ticker, so both files can be edited independently. An overlay entry for a company or year that isn't in the main file is ignored.

## Companies (14)

| Ticker | Name | Sector | Kid text (extras) |
|---|---|---|---|
| ABX | Golden Digger 🪙 | Gold | Digs gold out of big mines |
| INE | Innergex ⚡ | Hydroelectricity | Clean electricity from rivers and wind |
| CCO | Cameco ⚛️ | Uranium | Fuel for nuclear power plants |
| TECK.B | Teck ⛏️ | Copper and mining | Metals for wires and buildings |
| MSFT | Mega Soft 💻 | Technology | Windows and Office software |
| AAPL | Shiny Fruit 🍎 | Technology | Computers, music players, phones |
| INTC | Intel 🔌 | Semiconductors | Chips that power computers |
| BB | RIM (BerryPhone) 📱 | Mobile | Phones with tiny keyboards |
| NOK | Nokia 📞 | Telecom | Mobile phones |
| BBD.B | SkyTrain Works ✈️ | Aerospace | Airplanes and trains |
| GIB.A | CGI 🖥️ | IT services | Computer systems for banks and governments |
| SU | Sunny Oil ⛽ | Oil and gas | Fuel from oil sands |
| CNQ | Canadian Natural 🛢️ | Oil and gas | Oil and natural gas |
| NA | National Bank 🏦 | Banking | Savings and loans |

## Years (hidden from the player)

| Year | Market (avg of 14) | Mood (recap in extras) | Inflation |
|---|---|---|---|
| 2000 | +13.9% | Everything up | 2.7% |
| 2001 | +19.2% | Boom (phones, uranium) | 2.5% |
| 2002 | +0.1% | Split: tech up, mining/oil/planes down | 2.3% |
| 2003 | +22.1% | Big rebound | 2.8% |
| 2004 | +11.4% | Gold shines, phone makers struggle | 1.9% |
| 2005 | −12.9% | Hard year, steady ones still grow | 2.2% |
| 2006 | +12.6% | Energy/mining boom | 2.0% |
| 2007 | +12.1% | Calm growth | 2.1% |
| 2008 | −5.6% | Shaky; hay ×1.2 (drought) | 2.4% |
| 2009 | +12.6% | Recovery | 0.3% |

Inflation values are approximate Canadian CPI for those years. Recaps and extra news were written from the numbers above, so the clues stay consistent with what happens.

## Events (extras)

vet $500 (weight 3) · fence $1,500 (2) · roof $2,000 (1) · calf (2) · fair +$3,000 (2) · cheese +$1,500 (1) · quiet (2) → good + neutral = 54% of the weight.

## Writing rules (checked by `npm test`)

- **No year numbers** in any news or recap text (the date stays hidden).
- Kid level: one idea per sentence, no jargon without explanation. Crises only through effects on prices and daily life.
- News gives **clues**, not answers. The recap reveals what happened.
- Positive multipliers only (a −100% year is invalid), unique tickers.

## Ideas to improve

- More articles per year (4–6) and more years (a 35-year game repeats the 10 years 3.5 times).
- Optional `mid_year_percent` per company (forced-sale price; otherwise halfway between 1 and the yearly return).
- Real historical returns instead of fictional ones, if the team wants the "real history" claim.

**Last updated:** 2026-12-03 — each scripted company has a `logo` (its mark in `public/assets/companies/`); the 14-company file has it for the 6 companies drawn so far.

## Scenario data (2002–2011)

`src/data/scenario.json`: 12 real companies (Fizzy Cola, Mega Soft, Royal Piggy Bank, Net Nest, Shiny Fruit, Golden Digger, BerryPhone, SkyTrain Works, Sunny Oil, Bolt Motors, Happy Burger, Searchy). Yearly returns are the real annual stock price changes (source: companiesmarketcap.com annual price performance, price only, no dividends). Net Nest stops after 2009 (bankruptcy), Searchy starts 2005. Tim Hortons / Big Wheels were replaced by Happy Burger / Bolt Motors (no reliable data). Verify before publishing. **Names are sugarcoated:** the game shows fictional names (e.g. Mega Soft, Shiny Fruit); tickers stay real internally.

- 2026-11-29: `scenario.json` news now has a `topic` on ticker-less stories and on every breaking news, plus 11 new short stories (tech/energy) so both basket sections have content most years. Please verify (#2).
