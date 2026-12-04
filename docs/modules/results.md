# One year later 📅

**Status:** 🟢 v2 · **Owner:** #1 UI · Files: `src/screens/Results.jsx`

## Purpose
What happened in the world and on the farm, the farmer's new age, and progress toward the goal.

## Contract
```jsx
<Results game={game} act={act} />   // phase 'results', non-dismissable → act(continueGame)
```
Reads `game.lastResults` (shape in [engine.md](engine.md#lastresults)).

## UI
- Title: **One year later: you are now A**.
- 🌍 World: the year's recap from the data + "Biggest winner / loser" among the companies you saw (or "Every company you saw fell / grew").
- 🏡 Farm: milk, savings interest, a table of every holding *before → after, ±%*, a **Total stocks** row (before → after, ±$ and ±%, from `lastResults.stocksTotal`), cows that became weak or left.
- 🛒 Prices: inflation, hay before → after; note when savings grew slower than prices.
- 🎯 Goal: progress bar, fortune of goal, years to go.
- Button: **Next year →** (**Continue →** when no animal is left: game over follows), or **Retire 🏖️** when the farmer reached the retirement age.

**Last updated:** 2026-12-03 — heading icons: calendar (title), newspaper (what happened), milk (your farm).
