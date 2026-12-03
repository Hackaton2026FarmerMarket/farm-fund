# Farm Fund — Knowledge Base

The KB describes the code **as it is**, plus the contract for parts not built yet (marked 🔴). If code and doc disagree, the code wins and the doc gets fixed (`/kb-sync` in Claude Code, or `npm run kb:check`).

## Find things fast

| I want to… | Read |
|---|---|
| Understand the game, its rules, numbers and *why* | [game-design.md](game-design.md) |
| Know who does what, when, and what's must-have | [team.md](team.md) |
| Start my job (`/job`) | [jobs/ui](jobs/ui.md) · [jobs/data](jobs/data.md) · [jobs/engine](jobs/engine.md) · [jobs/farm](jobs/farm.md) |
| Ask another person to change their file | append to `requests/<role>.md` |
| See how the code fits together | [architecture.md](architecture.md) |
| Code against the shared state / engine functions | [modules/engine.md](modules/engine.md) |
| Build a screen or the farm | its doc in [modules/](modules/) (board below) |
| Know the database format (data ↔ engine contract) | [database.md](database.md) |
| Edit news, multipliers, events, or verify prices | [data.md](data.md) |
| Find / credit assets, font, sounds; pixel-art rules | [assets.md](assets.md) |
| Pick a next feature (7 options with sprites ready) | [feature-ideas.md](feature-ideas.md) |
| Know how judges score us + prepare Q&A | [judging.md](judging.md) |
| Rehearse the demo | [demo.md](demo.md) |
| Set up, run, test, deploy | [setup.md](setup.md) |
| Code style + git workflow | [conventions.md](conventions.md) |
| Know why an idea was rejected | [decisions.md](decisions.md) |
| See what changed recently | [changelog.md](changelog.md) |
| Understand how this KB stays up to date | [kb-maintenance.md](kb-maintenance.md) |

## Status board

Run **`npm run kb:status`**. It reads the `**Status:**` line of every doc (each edited only by its owner, so nobody overwrites anyone) and lists open requests per person.

## Who owns which doc

| Owner (branch) | Docs |
|---|---|
| #1 UI (`ui`) | [jobs/ui](jobs/ui.md) · [app-shell](modules/app-shell.md) · [shop](modules/shop.md) · [market](modules/market.md) · [bank](modules/bank.md) · [events](modules/events.md) · [results](modules/results.md) · [end-screen](modules/end-screen.md) |
| #2 Data (`data`) | [jobs/data](jobs/data.md) · [data](data.md) |
| #3 Engine (`job-engine`) | [jobs/engine](jobs/engine.md) · [engine](modules/engine.md) · [game-design](game-design.md) |
| #4 Farm (`job-farm`) | [jobs/farm](jobs/farm.md) · [farm-scene](modules/farm-scene.md) · [assets](assets.md) · [demo](demo.md) |
| shared (minimal edits) | this file · [judging](judging.md) · [database](database.md) · [team](team.md) · [architecture](architecture.md) · [setup](setup.md) · [conventions](conventions.md) · [kb-maintenance](kb-maintenance.md) · append-only: [changelog](changelog.md) · [decisions](decisions.md) · [requests/](requests/) |

Source of truth: `docs/ownership.json`.

## Doc conventions

Module docs follow [modules/_template.md](modules/_template.md): **Status · Owner · Purpose · Files · Contract · Rules · UI · Edge cases · Open questions · Last updated**. Short, factual, present tense. Code only for contracts.
