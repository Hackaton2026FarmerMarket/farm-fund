---
name: job
description: Start or resume your Farm Fund hackathon job (ui, data, engine or farm). Detects the role from the git branch (ui, data, job-engine, job-farm), loads the brief from docs/jobs/, handles the request inbox, and works step by step inside the files that role owns. Use when someone types /job, /job <role>, or asks to work on their part/task/job.
---

# /job [ui | data | engine | farm]

You are working on ONE focused job of the Farm Fund hackathon. Four people work in parallel on four branches; ownership keeps them from overwriting each other.

## 1. Find your role
- If an argument was given (`ui`, `data`, `engine`, `farm`), that's the role.
- Else read `docs/ownership.json` and match `git branch --show-current` against each role's `branch`.
- If on `main` or an unknown branch with no argument: ask the user which role they are, then switch: `git fetch origin && git switch <branch>` (create it from `origin/main` if it doesn't exist: `git switch -c <branch> origin/main`).
- If an argument was given but the current branch is a different role's branch, stop and ask before switching.

## 2. Load context
1. Read your brief: `docs/jobs/<role>.md` (the `brief` field in ownership.json). It has the mission, steps and definition of done.
2. Read `CLAUDE.md` and the docs listed under "Read first" in the brief.
3. Read your inbox `docs/requests/<role>.md`. Open items (`- [ ]`) are requests from teammates: do the quick or blocking ones first, tick them `- [x] … → answer`.

## 3. Find where you are
`git log --oneline -10`, the Status line of your docs (`npm run kb:status`), and for the engine `npm test`. Resume at the first unfinished step of the brief.

## 4. Work loop (per step)
1. Pull main into your branch first: `git pull --rebase origin main` (fallback: `git merge origin/main`).
2. Do the step, only in files your role owns (listed in `docs/ownership.json`) plus minimal edits to shared files.
3. Verify: `npm test`, `npm run lint`, `npm run build` (and `npm run dev` checks the brief asks for).
4. Update your docs (the KB hooks list them), update the **Status:** line of your module docs, add one line to `docs/changelog.md`.
5. Commit on your branch (`area: what`), push the branch, and when the step works, merge it into main:
   `git switch main && git pull && git merge --no-ff <branch> && npm test && npm run build && git push && git switch <branch>`
   (Ask the user before the first merge to main of the session.)
6. Tell the user in 2–3 lines what is done and what's next.

## 5. Never
- Edit a file owned by another role. The PreToolUse hook blocks it anyway. Instead append to their inbox `docs/requests/<owner>.md`: `- [ ] from <your label>: <what + why> (YYYY-MM-DD)`, and tell the user to ping that teammate.
- Rewrite shared files (App.jsx, index.css, CLAUDE.md, README, team.md, architecture.md) beyond the minimal change; mention it to the user so they can announce it.
- Add randomness (one fixed scenario for now, decisions.md D-11).

When the brief's definition of done is met, set its Status line to 🟢 and say so.
