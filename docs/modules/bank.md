# Bank 🏦

**Status:** 🟢 v2 · **Owner:** #1 UI · Files: `src/screens/Bank.jsx`

## Purpose
Safe savings at +3%/year, paid first when a bill comes. Teaches the emergency fund.

## Contract
```jsx
<Bank game={game} act={act} onClose={fn} />
```
Engine: `act(deposit, amount)`, `act(withdraw, amount)` (clamped), `money`; `CONFIG.savingsRate`.

## UI
Savings total, expected interest next year, the "savings pay first" explanation, Put in $1,000 / $5,000 / all cash, Take out $1,000 / $5,000 / everything, tip: keep one or two vet bills ($3,000–$5,000). Always open during the year.

**Last updated:** 2026-11-29 — v2, dollars.
