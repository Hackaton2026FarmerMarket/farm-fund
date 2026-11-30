# Setup, tooling & deploy

**Status:** 🟢 local setup · 🔴 Vercel not connected yet

## Requirements
- Node **22+** (JSON import attributes + `node --test` globs). Tested on Node 26 / npm 11.
- Git.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install deps. `prepare` runs `git config core.hooksPath .githooks` → pre-commit ownership check + KB reminder |
| `npm run dev` | Vite dev server → http://localhost:5173 (`?fake` = fake state) |
| `npm test` | `node --test "src/**/*.test.js"`: engine spec, no extra deps |
| `npm run sim` | Plays the scenario with 4 strategies and prints scores; fails if balanced doesn't win |
| `npm run lint` | oxlint (`.oxlintrc.json`: React plugin, rules-of-hooks = error) |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Serve `dist/` locally (offline demo backup) |
| `npm run kb:check` | Docs older than their code (see [kb-maintenance.md](kb-maintenance.md)) |
| `npm run kb:status` | Status board from every doc's Status line + open requests per person |

## Dependencies

| Package | Why |
|---|---|
| `react`, `react-dom` 19 | UI |
| `vite` 8, `@vitejs/plugin-react` | Dev server + build |
| `oxlint` | Fast linter |

No other runtime deps. Adding one? Keep it tiny, update this table, and `CLAUDE.md` if it adds a command.

## Config files

| File | Purpose |
|---|---|
| `vite.config.js` | Vite + React plugin |
| `.oxlintrc.json` | Lint rules |
| `.claude/settings.json` | Claude Code hooks that keep the KB in sync (committed, shared) |
| `.claude/skills/kb-sync/SKILL.md` | `/kb-sync` command |
| `.claude/skills/job/SKILL.md` | `/job` command (start/resume your role's job) |
| `.githooks/pre-commit` | **Blocks** commits touching another role's files (role branches); doc reminder (non-blocking) |
| `.gitattributes` | `merge=union` for append-only docs (changelog, decisions, requests) |
| `docs/kb-map.json` | Which doc covers which code path |
| `docs/ownership.json` | Role → branch → owned files |

Gitignored: `node_modules`, `dist`, `.claude/settings.local.json`, `.claude/.kb-pending.json`.

## Deploy (Vercel)

1. vercel.com → *Add New Project* → import `Hackaton2026FarmerMarket/farm-fund`.
2. Framework preset **Vite** (build `npm run build`, output `dist`). No env vars.
3. Every push to `main` deploys; branches get preview URLs. Share the production URL with judges.

**Last updated:** 2026-11-29 — kb:status, ownership pre-commit, .gitattributes.
