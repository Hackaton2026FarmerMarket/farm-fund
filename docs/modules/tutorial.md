# Tutorial (first year)

**Status:** done · **Owner:** #1 UI · **Last updated:** 2026-12-03 (new farmer sprite)

## Contract
`src/screens/Tutorial.jsx` — big farmer (strip `animation-strips/farmer-idle-16x24-2f.svg` at 8x, blinking) + speech bubble, 6 steps (HUD, cows, news, shop, computer, next year), yellow ring on the target element (found by CSS selector). Local state only, no engine call. Shown in `App.jsx` while `turn === 1`, phase `year`, no modal open (the breaking-news popup is hidden in year 1), until finished/skipped; `?fake` skips it; restart shows it again.

## Tone
Small bubble, short texts tied to the project's *why* (`public/pitch.html`): understand responsibility for money choices (they have consequences), needs first, clues not answers, inflation, savings for surprises, many baskets, time. Never "get rich / retire" as the goal.

## Open questions
- Optional "replay tutorial" button.
