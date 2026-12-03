# Feed shop 🏪

**Status:** 🟢 v2 · **Owner:** #1 UI · Files: `src/screens/Shop.jsx`

## Purpose
Buy hay (always) and cows (after feeding). First stop every year.

## Contract
```jsx
<Shop game={game} act={act} onClose={fn} />
```
Engine: `act(buyHay, qty)`, `act(buyCow)`, `canAdvance`, `hungryCount`, `price`, `money`.

## UI
- Two stalls. 🌾 Hay: price, "Hay keeps!", bales in stock vs hungry cows, **Buy N for the hungry cows** (green) and Buy 1 bale; warning to use the bank or sell stocks if cash is short.
- 🐄 Cow: price, yearly milk vs hay cost, herd n / 8; button says why it's disabled (🔒 feed first, pen full).
- Footer: prices rise every year (inflation).

**Last updated:** 2026-12-03 — icons: crate (title), vet (Vet row), hay, and each animal's idle sprite.
