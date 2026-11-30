#!/usr/bin/env node
// Plays the game with several strategies until retirement, using ONLY engine functions.
// Default database = the scripted demo scenario (10 fixed years: one run per strategy, deterministic).
// With a non-scenario database it plays from every start year × several seeds. Prints the average fortune at retirement and how often each
// goal (250k / 1M / 5M) is reached. Used to balance src/config.js.
// Goal: the balanced player ends richer on average than all-in and cash-only players.
// Run: npm run sim [retireAge]   (exit code 1 if the goal fails)
// Docs: docs/modules/engine.md#simulation

import * as E from '../src/engine.js'

const SCENARIO = E.getScenario()
const RETIRE_AGE = Number(process.argv[2]) || SCENARIO?.retireAge || 65
const SEEDS = [1, 2, 3, 4, 5]
const GOALS = SCENARIO ? [100_000, 120_000, 150_000] : [250_000, 1_000_000, 5_000_000]
const RESERVE = 6_000 // emergency fund the careful strategies keep in savings

/** Feed every cow: buy missing hay, withdraw savings if needed, then click each cow. */
function feed(s) {
  const need = Math.max(0, E.hungryCount(s) - s.hay)
  const cost = need * E.price(s.feedPrice)
  if (cost > s.cash) s = E.withdraw(s, cost - s.cash)
  s = E.buyHay(s, Math.min(need, Math.floor(s.cash / E.price(s.feedPrice))))
  for (const a of s.animals) s = E.feedAnimal(s, a.id)
  return s
}

const topUpSavings = (s) => (s.savings < RESERVE ? E.deposit(s, RESERVE - s.savings) : s)
const spread = (s, share) => {
  const each = Math.floor((s.cash * share) / s.offered.length)
  for (const t of s.offered) s = E.buyStock(s, t, each)
  return s
}
/** Sell everything we hold that is no longer on offer (bankrupt or dropped), then go on. */
const cleanUp = (s) => Object.keys(s.holdings).filter((t) => !s.offered.includes(t)).reduce((x, t) => E.sellStock(x, t), s)

const STRATEGIES = {
  // What the game teaches: emergency fund, grow the herd, spread the rest over the 4 companies.
  balanced: (s) => {
    s = topUpSavings(cleanUp(s))
    if (s.cash > E.price(s.cowPrice) * 2) s = E.buyCow(s)
    return spread(s, 0.8)
  },
  // Everything in one company each year, no savings.
  allIn: (s) => E.buyStock(s, s.offered[0], s.cash),
  // Feed, keep everything as cash.
  hoarder: (s) => s,
  // Feed, everything to the bank.
  saver: (s) => E.deposit(s, s.cash),
  // Grow the herd, save the rest, never invest.
  farmer: (s) => {
    if (s.cash > E.price(s.cowPrice) * 2) s = E.buyCow(s)
    return E.deposit(s, s.cash)
  },
}

function play(plan, seed, startYear) {
  let s = E.createInitialState({ seed, startYear, retireAge: RETIRE_AGE, goal: SCENARIO ? undefined : 1_000_000 })
  while (s.phase !== 'end') {
    s = plan(feed(s))
    if (!E.canAdvance(s)) throw new Error(`locked at age ${s.age}`)
    s = E.midYearEvent(s)
    if (s.pendingTreatment) s = E.canTreat(s) ? E.treatAnimal(s) : E.skipTreatment(s) // always pay the vet when we can
    s = E.continueGame(E.endYear(s))
  }
  return s.end.fortune
}

const fmt = (n) => E.money(n).padStart(12)
const startYears = SCENARIO ? [undefined] : E.getSetupOptions().startYears
const seeds = SCENARIO ? [1] : SEEDS
console.log(`\nRetire at ${RETIRE_AGE} · ${SCENARIO ? `scripted scenario (goal ${E.money(SCENARIO.goal)})` : `${startYears.length} start years × ${SEEDS.length} seeds per strategy`}\n`)
console.log(`${'strategy'.padEnd(10)}${'average'.padStart(12)}${'worst'.padStart(12)}${'best'.padStart(12)}   ${GOALS.map((g) => `≥${E.money(g)}`.padStart(11)).join('')}`)
const avg = {}
for (const [name, plan] of Object.entries(STRATEGIES)) {
  const results = startYears.flatMap((y) => seeds.map((seed) => play(plan, seed, y)))
  avg[name] = results.reduce((a, b) => a + b, 0) / results.length
  const rates = GOALS.map((g) => `${Math.round((100 * results.filter((f) => f >= g).length) / results.length)}%`.padStart(11))
  console.log(`${name.padEnd(10)}${fmt(avg[name])}${fmt(Math.min(...results))}${fmt(Math.max(...results))}   ${rates.join('')}`)
}

const ok = avg.balanced > avg.allIn && avg.balanced > avg.hoarder
console.log(`\nBalance goal: balanced ends richer than allIn and hoarder on average: ${ok ? '✔' : '✘'}\n`)
process.exitCode = ok ? 0 : 1
