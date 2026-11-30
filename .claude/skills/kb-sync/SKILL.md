---
name: kb-sync
description: Audit and repair the Farm Fund knowledge base (CLAUDE.md + docs/) against the current code. Use after pulling teammates' work, when the SessionStart hook reports stale docs, when `npm run kb:check` complains, or when asked to sync / update / fix the docs or KB.
---

# /kb-sync — bring the KB back in line with the code

The code is the truth; the KB must describe it. Work through these steps in order.

0. **Ownership.** On a role branch (see `docs/ownership.json`) only fix docs your role owns or shared docs; for other roles' stale docs, append a request to `docs/requests/<owner>.md`.
1. **Find drift.** Run `node scripts/kb/kb.mjs check`. Also run `git log --oneline -15` and `git status` to see what changed recently.
2. **For each stale or flagged doc:**
   - Read the doc, then read every code path mapped to it in `docs/kb-map.json`.
   - Fix only what is wrong or missing: `Status`, `Files`, `Public API` (exported names + signatures), `State touched`, `Rules`, `Open questions`. Do not rewrite sections that are still accurate.
   - Bump the `Last updated` line (date + one-phrase reason).
3. **Unmapped files.** For any file no rule covers, add a rule to `docs/kb-map.json`. If it is a new feature, create `docs/modules/<name>.md` from `docs/modules/_template.md` and link it in `docs/README.md`.
4. **Cross-cutting docs.**
   - New folder or moved file → `docs/architecture.md` (tree + data flow).
   - New/changed engine function or state field → `docs/modules/engine.md` (State, Functions, Implementation status table) **and** `src/mock/fakeState.js`.
   - Gameplay rule or number changed → `docs/game-design.md` (must match `src/config.js` and `src/data/rounds.json`).
   - Engine test un-`todo`'d → implementation status table in `docs/modules/engine.md`.
   - New npm script / dependency → `docs/setup.md` and the Commands section of `CLAUDE.md`.
   - Module finished / started → the doc's own `**Status:**` line (`npm run kb:status` shows the board).
   - Team, timeline or priorities changed → `docs/team.md`.
5. **Log.** Add one line per meaningful change to the top of `docs/changelog.md`.
6. **Verify.** Run `node scripts/kb/kb.mjs check` again. Note: it compares *commit* times, so docs edited but not yet committed will still show as stale until the commit — that is expected. Report what you changed in 3–6 bullets.
