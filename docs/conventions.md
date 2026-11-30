# Conventions

**Status:** 🟢

## Code
- Plain JavaScript, ES modules, no TypeScript. JSDoc on engine functions.
- 2 spaces, single quotes, no semicolons, trailing commas.
- **Engine:** pure functions, return new objects (`{ ...state, cash: state.cash - cost }`), never mutate, no React/DOM. Money in state is an integer (round after any multiplication); `feedPrice`/`cowPrice` stay unrounded.
- **Screens:** function components; props `{ game, act, onClose }`; never compute rules, so call `act(engineFn, ...args)`. Display-only math (rounding a price, a %) is fine.
- **Numbers** only in `src/config.js` or `src/data/*.json`.
- Components: PascalCase files (`EventPopup.jsx`); CSS classes BEM-ish, prefixed by component (`.cow__bubble`, `.cow--weak`).
- Player text: kid level, short, gentle (animals "go to live on a neighbor's farm").

## Ownership
One branch per role; you edit only what your role owns (`docs/ownership.json`), enforced by hooks. Need a change elsewhere → `docs/requests/<owner>.md`. Shared files (`App.jsx`, `index.css`, `package.json`, shared docs): minimal edits, announce in chat. Details: [team.md](team.md#ownership).

## Git
- Pull before you push. Small commits: `area: what` (`market: stall cards`, `engine: vet cascade`, `kb: update bank doc`).
- Commit the doc with the code. The pre-commit hook lists missing docs; Claude Code updates them automatically.
- `main` must always build (`npm run build`) and `npm test` must have 0 failures.

## Docs
- Module docs follow [modules/_template.md](modules/_template.md). Present tense, describe what the code *does*.
- New decision with trade-offs → [decisions.md](decisions.md). Every meaningful change → one line in [changelog.md](changelog.md).

**Last updated:** 2026-11-29 — team-plan conventions.
