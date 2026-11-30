# How the KB keeps itself up to date

**Status:** 🟢 active

The KB is only useful if it's true. Three layers keep it in sync with the code, all driven by one map and one script.

## The pieces

| Piece | File | Role |
|---|---|---|
| Code → doc map | `docs/kb-map.json` | Which doc(s) describe which code path. Longest prefix wins. |
| Sync engine | `scripts/kb/kb.mjs` | Zero-dependency Node script with 4 modes: `track`, `guard`, `session`, `check`. |
| Claude hooks | `.claude/settings.json` | Runs the engine automatically inside Claude Code. |
| Sync command | `.claude/skills/kb-sync/SKILL.md` | `/kb-sync` — full audit + repair. |
| Job skill | `.claude/skills/job/SKILL.md` | `/job [role]`: detects role from branch, loads `docs/jobs/<role>.md`, inbox, work loop. |
| Ownership | `docs/ownership.json` | Role → branch → owned files (code + docs). Unlisted = shared. |
| Inboxes | `docs/requests/<role>.md` | Cross-role requests (append-only, union-merged). |
| Union merge | `.gitattributes` | `changelog.md`, `decisions.md`, `requests/*` never conflict. |
| Git hook | `.githooks/pre-commit` | Reminds humans at commit time (never blocks). |
| Pending list | `.claude/.kb-pending.json` | Local, gitignored. Docs owed for code edited this session. |

## Layer 0 — Ownership (4 branches, nobody overwrites anybody)

- Role = current git branch looked up in `docs/ownership.json` (`ui`, `data`, `job-engine`, `job-farm`). On `main` / other branches: integration mode, nothing enforced. `KB_BRANCH=<branch>` overrides detection (testing).
- **PreToolUse** (`Edit|Write|MultiEdit|NotebookEdit`) → `kb.mjs own`: denies edits to files owned by another role, with a message pointing to `docs/requests/<owner>.md`.
- `track` / `guard` **route** docs owned by another role to that role's inbox, so the KB sync never asks an agent to edit a doc it may not touch.
- **Pre-commit** → `kb.mjs check --staged`: **refuses** commits on a role branch that stage another role's files (`--no-verify` to bypass), then the usual non-blocking doc reminder.
- `npm run kb:status` → board built from every doc's `**Status:**` line + open requests count per role.

## Layer 1 — Claude Code (automatic)

1. **SessionStart** → `kb.mjs session` prints: your role/brief/owned files (from the branch), open requests in your inbox, pending doc updates, docs older than their code in git, uncommitted code without doc changes. Claude sees this as context and offers `/kb-sync` if needed.
2. **PostToolUse** (`Edit|Write|MultiEdit|NotebookEdit`) → `kb.mjs track`:
   - Code file edited → looks up its docs in `kb-map.json`, adds them to the pending list and tells Claude "update X before finishing".
   - File in a folder not listed in `docs/architecture.md` (or a top-level `src/` folder not in `CLAUDE.md`) → also requires those docs. *(This is why architecture.md lists full folder paths.)*
   - File not covered by any rule → asks Claude to add a rule + doc.
   - A doc edited → clears pending entries for that doc.
3. **Stop** → `kb.mjs guard`: collects (a) the pending list from tracked edits and (b) every **uncommitted code file whose mapped doc is not also modified** (from `git status`). That second source catches files written via Bash, by teammates in their IDE, or by scripts. If anything is owed, it blocks **once** with the list. Claude updates the docs (or states in one sentence why no change is needed) and finishes. The second stop always passes (no infinite loops) and clears the list.

## Layer 2 — Humans without Claude

- **Pre-commit:** `kb.mjs check --staged` blocks commits touching another role's files (role branches only), then lists staged code files whose doc isn't staged (warning only).
- **`npm run kb:check`:** compares the last commit time of each doc with the last commit time of the files whose **most specific** rule names that doc (a catch-all like `src/` → architecture.md only counts files no narrower rule covers), plus uncommitted changes. Use `--strict` to exit 1 (e.g. in CI).

## Layer 3 — `/kb-sync`

In Claude Code, type `/kb-sync` after `git pull` or when told docs are stale. Claude runs the check, reads the code behind every stale doc, fixes the docs surgically, adds missing map rules / module docs, updates the status board and changelog.

## Common tasks

**New feature** (e.g. a `src/screens/Tutorial.jsx` screen):
1. Copy `docs/modules/_template.md` → `docs/modules/tutorial.md`.
2. Add `{ "match": ["src/screens/Tutorial"], "docs": ["docs/modules/tutorial.md"] }` to `docs/kb-map.json` (prefix match, so `Tutorial.jsx` and `Tutorial.css` are both covered).
3. Add the doc to the right role's `owns` in `docs/ownership.json`, and a row to the folder map in `architecture.md` and the owner table in `docs/README.md`.

**A doc that covers several paths:** list them all in one rule's `match`.

**Engine loader:** `src/database.js` is owned by #3 (in `docs/ownership.json`) and maps to `engine.md` + `database.md`.

**Data ↔ contract:** `src/data/` maps to both `docs/data.md` (#2, sourcing) and the shared `docs/database.md` (the data ↔ engine contract), so a data change prompts a contract check.

**One path needing several docs:** list several docs in the rule (e.g. `src/config.js` → engine.md + game-design.md).

**Silence a path:** add it to `ignore` in `kb-map.json`.

**README media:** `.github/readme/` (screenshots + GIFs) maps to `README.md`, so replacing an image reminds you to check its caption.

## Testing the hooks manually

```bash
echo '{"tool_input":{"file_path":"src/screens/Bank.jsx"}}' | node scripts/kb/kb.mjs track
echo '{"tool_input":{"file_path":"src/engine.js"}}' | KB_BRANCH=ui node scripts/kb/kb.mjs own   # → deny
npm run kb:status
echo '{}' | node scripts/kb/kb.mjs guard
node scripts/kb/kb.mjs session
rm .claude/.kb-pending.json   # reset
```

## Limitations

- `check` uses **commit** times: edited-but-uncommitted docs still look stale until committed.
- Prefix matching, not globs — keep rules simple.
- Hooks only run inside Claude Code sessions opened in this repo; run `/hooks` there to confirm they're loaded.

**Last updated:** 2026-11-30 — `.github/readme/` mapped to README.md; setup screen mapping removed.
