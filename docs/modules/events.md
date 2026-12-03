# Mid-year event popup ⚡

**Status:** 🟢 v2 · **Owner:** #1 UI / #3 engine (logic in `midYearEvent`) · Files: `src/screens/EventPopup.jsx`

## Purpose
After "Next year", one random event from the database (or the default list): a bill (vet, fence, roof), a calf, a cash prize, or a quiet year. The bill shows whether the player's savings protected them.

## Contract
```jsx
<EventPopup game={game} act={act} />   // phase 'event', non-dismissable → act(endYear)
```
Reads `game.lastEvent` (shape in [engine.md](engine.md#lastevent)), `getCompany`, `money`.

## UI
- Title by kind: ⚠️ Uh-oh! · 🎉 Good news! · 🌤️ Mid-year, then "Year N, mid-year" and the event text.
- For bills: 🪙 from cash · 🏦 from savings · 📉 "Sold X: worth $A, sold for $B in a hurry"; ✅ "Paid without touching your investments" when no stock was sold.
- Cow left (red), calf name, cash bonus (green). Button: One year later →.

Sounds (hurt, power_up, coin) belong to the farm scene (#4), not this popup.

## Scenario events (v3)

- `scenario.json` gives each year a scripted `farmEvent` (no randomness) and an optional `breakingNews {title, text}`. Effects: `bill`, `newCow` (`count` for twins), `cash`, `none`, **`sick`**.
- **BREAKING NEWS** (`screens/BreakingNews.jsx`): red bubble popping out at the start of the year (`game.breaking`); *Got it* → `dismissBreaking`.
- **Sick animals / the vet:** a cow gets sick from the `sick` event (scenario or the random `vet` event) **or from hunger** (unfed at year end → sick, `lastResults.becameSick`). The **shop always has a Vet row**: one *Treat ($X)* button per sick animal → `treatAnimal(state, id)` (**cash only**; works in the year and at the event). Treated = no milk this year, then healthy. Untreated = no milk and she dies at the end of the next year (`lastResults.died`; `sickAnimals()[i].dying` flags the last year). "One year later" is never blocked.

**Last updated:** 2026-12-03 — title icon by tone: heart (bad), star (good), calendar (neutral).
