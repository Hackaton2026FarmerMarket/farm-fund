# Retirement summary 🏁

**Status:** 🟢 v2 · **Owner:** #1 UI · Files: `src/screens/End.jsx`

## Purpose
At the chosen retirement age: did the player reach their goal? Won → what went well. Not won → what happened and why, using the player's own game. Always a short education text. Turns the game into a lesson.

## Contract
```jsx
<End game={game} onRestart={fn} />   // phase 'end', replaces the layout; onRestart → new game
```
Reads `game.end` (shape in [engine.md](engine.md#end-retirement-summary)) and `game.lessons`.

## UI
- Game over (`end.gameOver`, no animal left): a separate, minimal screen (`GameOver` in `End.jsx`): night graveyard, one plain tombstone, "Game over", one line ("Your last animal is gone."), ONE lesson (`end.education[0]`), **Try again**. No fortune table, no lists.
- Won: **🏖️ Happy retirement!** + stars (1 at the goal, 2 at 1.2×, 3 at 1.5×). Not won: **🧾 Retirement day**.
- Big fortune, "goal $X at age A", progress bar (green when won, amber when short).
- 🎉 What went well (`end.highlights`) or 🔍 What happened (`end.reasons`: shortfall + up to 4 causes).
- 💡 Good to know (`end.education`, 1–3 texts) on a green card.
- 📦 Fortune breakdown: cash, savings, investments, cows, hay.
- 📝 Moments to remember: lessons dated by age.
- Play again → a new game (new random start year).

**Last updated:** 2026-12-03 — game over shows the team's gravestone (with flowers, in colour) under a CSS night sky; no graveyard backdrop.
