# Stock market 📈

**Status:** 🟢 v2 · **Owner:** #1 UI · Files: `src/screens/Market.jsx`

## Purpose
Invest in this year's 4 companies using what the data tells you, and see how your money is split.

## Contract
```jsx
<Market game={game} act={act} onClose={fn} />
```
Engine: `offeredCompanies`, `otherHoldings`, `newsFor(game, ticker)`, `lastYearChange(game, ticker)`, `allocation`, `isAllIn`, `stockValue`, `act(buyStock, ticker, amount)`, `act(sellStock, ticker)`, `canAdvance`, `money`.

## UI
- Header: cash · invested. 🔒 line when buying is locked ("You can still sell").
- Amount picker: $1,000 · $5,000 · $10,000 · All cash (clamped to cash).
- **On the market this year**: one stall per offered company: its mark (`logo`, else emoji), name, sector, kid text, **last year's change** (▲ green / ▼ red, past performance only), **this year's news about it** (📰), you own $X, Buy / Sell all.
- **You still own**: held companies not on offer this year (dotted stall, sell only; they keep following their returns).
- **How your investments are split**: colored bar by company; 🥚🧺 warning when one company ≥ 80%.

## Rules
Buy only offered companies, only after feeding; sell anything any time in the year. The UI disables what the engine would refuse anyway.

**Last updated:** 2026-12-03 — a stall shows the company's pixel mark (`logo`) instead of its emoji when it has one.


## Shares (added 2026-11-29)
The computer shows the price of **one share** (`sharePrice(state, ticker)`: `startPrice` × every yearly return before this year, whole dollars) and +/- buttons that buy one share at a time. `buyShares(state, ticker, n)` costs `n × price` and still stores holdings in dollars (state contract unchanged).
