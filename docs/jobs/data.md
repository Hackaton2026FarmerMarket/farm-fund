# Job: Data & scenario

**Status:** 🟡 playable data merged + extras overlay; remaining: more news/years, optional real returns · **Who:** #2 · **Branch:** `data` · **Launch:** `/job data` (or just `/job` on branch `data`) · **Inbox:** `docs/requests/data.md`

## Mission
Deliver the **one fixed demo scenario** (2020 → 2022) with real, verified numbers and kid-friendly texts: stock multipliers, mid-year prices, inflation, the three scripted events, the news and the recaps. No randomness for now.

## You own (edit freely)
`src/data/*` (`rounds.json`, `companies.json`) · `docs/data.md` · `docs/jobs/data.md`

## Don't touch (request via their inbox)
`src/engine.js`, `src/config.js` → engine (#3) · `src/screens/` → UI (#1) · `src/scene/`, `public/` → farm (#4).

## Read first
`CLAUDE.md` → `docs/data.md` (schema = **your contract with the engine**) → `docs/game-design.md` §3–6 (story, why these companies, events)

## The contract rule
The engine reads `rounds.json` exactly as described in `docs/data.md`. You can change **values and texts** freely. Changing the **shape** (new field, renamed key, different event type) needs a request to #3 in `docs/requests/engine.md` *before* you merge, and the schema section of `docs/data.md` updated in the same commit.

## Steps

| # | Do | Done when |
|---|---|---|
| 1 | Verify `end` multipliers ZM/AMZN/DE/DAL for 2020, 2021, 2022 (Yahoo Finance, monthly **Adj Close**, first trading month of the year ÷ previous) | ticked in data.md checklist |
| 2 | Verify `mid` multipliers for the event months (Mar 2020, May 2021, Jul 2022) | ticked |
| 3 | Verify inflation (BLS CPI-U, Dec→Dec) and decide the 2022 `feedShock` | ticked; value + source noted in data.md |
| 4 | News: rewrite for kids, only facts known in January of that year, clues not answers (e.g. 2021 "everyone talks about Zoom's gain" = hype trap) | read aloud test: an 11-year-old understands every line |
| 5 | Recaps: match the verified numbers ("about 5×", "a third") | numbers ↔ text consistent |
| 6 | Events: texts for the 3 scripted events (cost 80 stays unless #3 agrees) | — |
| 7 | Companies: `kidText` + `genericName` (for the age open question) | — |
| 8 | Once the engine lands: `npm run sim` and check the story works (all-in Zoom ends worse than balanced) | report to #3 via their inbox if not |

## Definition of done
All checklist items in `docs/data.md` ticked, Status there set to ✅ · JSON valid (`npm run build` passes) · texts kid-level, gentle tone (war/pandemic only via prices and daily life).
