# Demo (≈ 2–3 minutes)

**Status:** 🟡 scripted 10-year scenario, to rehearse · **Owner:** #4 (branch `job-farm`)

Judges score the live demo on its own criterion, and it **breaks ties** ([judging.md](judging.md)). Stability beats features.

## URL

`http://localhost:5173/` — the game plays the **scripted scenario** (`src/data/scenario.json`): real companies and real market events, 10 years, identical every time (no randomness, any `?seed` gives the same game). The calendar year is never shown. Age 25 → 35, goal $120,000. Retiring early for a short demo: `?retire=28` (3 years).

## The 10 years (hidden dates in brackets are for us only)

| Year | Age | New on the market | BREAKING NEWS | Farm event |
|---|---|---|---|---|
| 1 (2002) | 25 | Fizzy Cola, Mega Soft, Royal Piggy Bank, Net Nest (4) | Accounting scandals (Shady Energy/Fibbing Phone) | Drought: hay +30% |
| 2 (2003) | 26 | + Shiny Fruit, Golden Digger (6) | Mad cow crisis: cow prices halve | A calf is born |
| 3 (2004) | 27 | + BerryPhone, SkyTrain Works (8) | Searchy goes public | **Sick cow**: treat $500 or she dies next year |
| 4 (2005) | 28 | + Sunny Oil, Bolt Motors, Happy Burger, Searchy (12) | Hurricane Katrina; cow prices recover | County fair +$3,000 |
| 5 (2006) | 29 | — | — | Twin calves |
| 6 (2007) | 30 | — | Shiny Fruit reveals the FruitPhone | **Sick/injured cow**: $1,500 |
| 7 (2008) | 31 | — | Lehman Brothers bankrupt | Food prices: hay +20% |
| 8 (2009) | 32 | — | Net Nest and Big Wheels bankrupt (Net Nest is gone after this year) | Quiet |
| 9 (2010) | 33 | — | Flash crash | A calf is born |
| 10 (2011) | 34 | — | BerryPhone loses the phone war | **Sick cow**: $500 |

Sick-cow rule: the cow turns green. **Treated** (cash → savings → investments): green and **no milk for that year**, then healthy. **Not treated**: no milk, and she **dies at the end of the following year**.

## Script

| Step | Do | Say |
|---|---|---|
| 1 | The **BREAKING NEWS bubble** pops up → *Got it* → farm + journal | "I'm 25, $10,000, 3 cows, 2 pigs, 2 sheep and 3 chickens. Big events pop up like on TV, and I never see the date." |
| 2 | Feed the cows (needs first) → Computer → 4 companies | "Only 4 companies at first; more unlock each year." |
| 3 | Invest, Next year → results with real % | "Real companies, real returns." |
| 4 | Year 3: sick cow → *Treat* (or *Don't treat* to show the consequence) | "Savings let me pay the vet; no savings = a hard choice." |
| 5 | Year 7–8: crash, Net Nest bankrupt | "Putting everything in one company can go to zero." |
| 6 | Retirement summary: reasons + 💡 education | "The game explains why, from what I did." |

Tip: `npm run sim` shows that the balanced player ends at ≈$136k (goal met), all-in ≈$106k, only cash ≈$78k.

## Before going on stage


- [ ] `main` pulled; `npm test` + `npm run build` green
- [ ] Rehearsed twice with the URL above, < 2:30
- [ ] Offline backup: `npm run build && npm run preview`
- [ ] Vercel URL open in a second tab
- [ ] Screen recording of a full run on the laptop
- [ ] Browser zoom fits HUD + farm + journal on the projector; notifications off
- [ ] No merge to `main` in the last 45 minutes

## Pitch slides (2–3)

1. Problem: kids don't practice money decisions before they're real.
2. Our answer: needs first, undated market, consequences, a personal debrief. Show the 5 lessons.
3. Next steps: classroom mode with a shared seed, real returns, crops and other animals.

**Last updated:** 2026-11-29 — scripted 10-year scenario (real companies, breaking news, sick cows).
