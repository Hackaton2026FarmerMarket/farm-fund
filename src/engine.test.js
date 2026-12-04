// Executable spec for the engine v2 + database. Run: npm test (Node's built-in runner, no deps)
// Rule tests use a small FIXTURE database so data changes never break them; the real database
// is checked separately by validateDatabase. Docs: docs/modules/engine.md#tests

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import * as E from './engine.js'
import { setDatabase, validateDatabase, normalizeDatabase, rawDatabase, rawExtras, rawScenario } from './database.js'
import { CONFIG, PHASES } from './config.js'

const r = (end, mid) => (mid === undefined ? { end } : { end, mid })
const FIXTURE = {
  years: [
    { year: 2000, inflation: 0.02, recap: ['Computers sold well.'] },
    { year: 2001, inflation: 0.03 },
    { year: 2002, inflation: 0.1, feedShock: 1.25 },
  ],
  companies: ['A', 'B', 'C', 'D', 'E'].map((t, i) => ({
    ticker: t, name: `Company ${t}`, kidText: 'Makes things.',
    returns: { 2000: r(1.1 + i / 10, t === 'A' ? 0.5 : undefined), 2001: r(0.8), 2002: r(1.2) },
  })).concat([{ ticker: 'F', name: 'Company F', kidText: 'New.', returns: { 2001: r(2) } }]),
  news: [
    { year: 2000, text: 'Everyone wants a computer.', tickers: [] },
    { year: 2001, text: 'Company F is new.', tickers: ['F'] },
  ],
  events: [{ id: 'quiet', kind: 'neutral', effect: 'none', weight: 1, text: 'A calm year.' }],
}
const withEvents = (events) => setDatabase({ ...FIXTURE, events })
setDatabase(FIXTURE)

const start = (opts = {}) => E.createInitialState({ seed: 7, startYear: 2000, ...opts })
const feedAll = (s) => {
  // One animal at a time, like a player: when cash runs short the last ones stay hungry.
  for (const a of s.animals) {
    s = E.buyHay(s, Math.max(0, E.hayFor(a) - s.hay))
    s = E.feedAnimal(s, a.id)
  }
  return s
}
const treatAll = (s) => {
  for (const a of E.sickAnimals(s)) s = E.treatAnimal(s, a.id) // a careful player pays the vet, else the animals die (game over)
  return s
}
const playYear = (s) => E.continueGame(E.endYear(treatAll(E.midYearEvent(feedAll(s)))))

// --- setup -----------------------------------------------------------------

test('defaults: age 25, $10,000, retire at 65, goal 1M, 4 companies offered', () => {
  const s = E.createInitialState()
  assert.equal(s.age, 25)
  assert.equal(s.cash, 10_000)
  assert.equal(s.journal[0].text, `You are 25. You start your farm with 10,000 coins and ${CONFIG.startingCows} cows.`)
  assert.equal(s.retireAge, CONFIG.retireAge.default)
  assert.equal(s.goal, CONFIG.goal.default)
  assert.ok(FIXTURE.years.some((y) => y.year === s.firstYear))
  assert.equal(s.offered.length, 4)
  assert.equal(s.phase, PHASES.YEAR)
})

test('setup options come from the database and the config', () => {
  const o = E.getSetupOptions()
  assert.deepEqual(o.startYears, [2000, 2001, 2002])
  assert.equal(o.goal.min, 250_000)
  assert.equal(o.goal.max, 5_000_000)
})

test('player choices are respected and clamped', () => {
  const s = start({ startYear: 2001, retireAge: 50, goal: 500_000 })
  assert.equal(s.firstYear, 2001)
  assert.equal(s.retireAge, 50)
  assert.equal(s.goal, 500_000)
  assert.equal(start({ goal: 10 }).goal, 250_000)
  assert.equal(start({ goal: 9e9 }).goal, 5_000_000)
  assert.equal(start({ retireAge: 20 }).retireAge, CONFIG.retireAge.min)
  assert.ok([2000, 2001, 2002].includes(E.createInitialState({ startYear: 1990 }).firstYear))
})

test('same seed → same game', () => {
  const a = E.createInitialState({ seed: 123 })
  const b = E.createInitialState({ seed: 123 })
  assert.deepEqual(playYear(feedAll(a)), playYear(feedAll(b)))
})

test('only companies with data that year are offered', () => {
  for (let seed = 1; seed < 30; seed++) {
    assert.ok(!start({ seed }).offered.includes('F'))
  }
})

test('the real year never appears in player-facing text', () => {
  let s = start({ retireAge: 35 })
  while (s.phase !== PHASES.END) s = playYear(s)
  const texts = [...s.journal, ...s.lessons].map((x) => x.text).concat(s.end.reasons, s.end.highlights, s.end.education)
  for (const t of texts) assert.doesNotMatch(t, /\b(19|20)\d{2}\b/, t)
})

// --- feeding ---------------------------------------------------------------

test('buyHay costs the hay price; not enough cash changes nothing', () => {
  const s = E.buyHay(start(), 3)
  assert.equal(s.hay, 3)
  assert.equal(s.cash, CONFIG.startingCash - 3 * CONFIG.feedPrice)
  const poor = { ...start(), cash: 10 }
  assert.equal(E.buyHay(poor, 1), poor)
})

test('no feed-first lock: investing is allowed even with hungry cows (removed 2026-11-29)', () => {
  const s = start()
  assert.equal(E.hungryCount(s) > 0, true) // cows start hungry
  assert.equal(E.canAdvance(s), true) // never locked anymore
  assert.notEqual(E.buyStock(s, s.offered[0], 100), s) // can invest without feeding
})

// --- market ----------------------------------------------------------------

test('only offered companies can be bought; any holding can be sold', () => {
  const s = feedAll(start())
  const notOffered = ['A', 'B', 'C', 'D', 'E'].find((t) => !s.offered.includes(t))
  assert.equal(E.buyStock(s, notOffered, 100), s)
  const bought = E.buyStock(s, s.offered[0], 1000)
  assert.equal(bought.holdings[s.offered[0]], 1000)
  const held = { ...s, holdings: { [notOffered]: 500 } }
  const sold = E.sellStock(held, notOffered)
  assert.equal(sold.cash, s.cash + 500)
  assert.deepEqual(sold.holdings, {})
})

test('holdings follow their real return even when not offered; no data → unchanged', () => {
  const s = { ...feedAll(start()), holdings: { B: 1000, F: 1000 } } // 2000: B ×1.2, F no data
  const after = E.endYear(s)
  assert.equal(after.holdings.B, 1200)
  assert.equal(after.holdings.F, 1000)
})

// --- events ----------------------------------------------------------------

test('bill paid cash → savings → stocks at mid price', () => {
  withEvents([{ id: 'vet', effect: 'bill', cost: 2500, targetsAnimal: true, text: 'Vet!' }])
  let s = { ...feedAll(start()), cash: 1000, savings: 1000, holdings: { A: 1000 } } // A mid 0.5 in 2000
  s = E.midYearEvent(s)
  assert.equal(s.cash, 0)
  assert.equal(s.savings, 0)
  assert.deepEqual(s.lastEvent.paid.stocks, [{ id: 'A', soldValue: 1000, got: 500 }])
  assert.deepEqual(s.holdings, {})
  assert.equal(s.stats.forcedSales, 1)
  assert.ok(s.lessons.some((l) => l.type === 'forcedSale'))
  setDatabase(FIXTURE)
})

test('mid price falls back to halfway when the database has none', () => {
  withEvents([{ id: 'vet', effect: 'bill', cost: 600, targetsAnimal: true, text: 'Vet!' }])
  const s = E.midYearEvent({ ...feedAll(start()), cash: 0, savings: 0, holdings: { B: 1000 } }) // B end 1.2 → mid 1.1
  assert.deepEqual(s.lastEvent.paid.stocks, [{ id: 'B', soldValue: 546, got: 600 }])
  setDatabase(FIXTURE)
})

test('unaffordable bill → nothing paid, the sick cow leaves', () => {
  withEvents([{ id: 'vet', effect: 'bill', cost: 2500, targetsAnimal: true, text: 'Vet!' }])
  const s = E.midYearEvent({ ...feedAll(start()), cash: 0, savings: 0 })
  assert.equal(s.animals.length, CONFIG.startingCows - 1)
  assert.equal(s.lastEvent.animalLeft, 'Daisy')
  assert.equal(s.stats.cowsLost, 1)
  setDatabase(FIXTURE)
})

test('newCow, cash and none effects', () => {
  withEvents([{ id: 'calf', effect: 'newCow', text: 'Calf!' }])
  const calf = E.midYearEvent(feedAll(start()))
  assert.equal(calf.animals.length, CONFIG.startingCows + 1)
  assert.equal(calf.animals.at(-1).fed, true)
  withEvents([{ id: 'fair', effect: 'cash', amount: 3000, text: 'Prize!' }])
  const fed = feedAll(start())
  assert.equal(E.midYearEvent(fed).cash, fed.cash + 3000)
  setDatabase(FIXTURE)
  assert.equal(E.midYearEvent(fed).phase, PHASES.EVENT)
})

test('all-in lesson once per company', () => {
  let s = feedAll(start({ retireAge: 40 }))
  s = E.buyStock(s, s.offered[0], 5000)
  s = E.midYearEvent(s)
  assert.equal(s.lessons.filter((l) => l.type === 'allIn').length, 1)
  assert.match(s.lessons.find((l) => l.type === 'allIn').text, /^At 25 you put 100%/)
})

// --- end of year -----------------------------------------------------------

test('hunger: unfed → sick (vet in the shop), unfed and already sick → unchanged, fed → fine', () => {
  const s = E.endYear({ ...start(), animals: [
    { id: 1, name: 'A', fed: false, weak: false, sick: false },
    { id: 2, name: 'B', fed: false, weak: false, sick: true, sickSince: start().turn },
    { id: 3, name: 'C', fed: true, weak: false, sick: false },
  ] })
  assert.equal(s.animals.find((a) => a.id === 1).sick, true)
  assert.deepEqual(s.lastResults.becameSick, ['A'])
  assert.equal(s.animals.find((a) => a.id === 3).sick, false)
  assert.equal(s.animals.length, 3)
})

test('vet in the shop: a hungry cow can be treated next year (cash only), else she dies', () => {
  let s = E.continueGame(E.endYear({ ...start(), animals: [{ id: 1, name: 'A', fed: false, weak: false, sick: false }] }))
  assert.equal(E.sickAnimals(s)[0].dying, true)
  const cash = s.cash
  s = E.treatAnimal(s, 1)
  assert.equal(s.cash, cash - CONFIG.vetCost)
  assert.equal(s.animals[0].healing, true)
  assert.equal(E.sickAnimals(s).length, 0)
  const sick = E.continueGame(E.endYear({ ...start(), animals: [{ id: 1, name: 'A', fed: false, weak: false, sick: false }] }))
  const dead = E.endYear(feedAll(sick))
  assert.deepEqual(dead.lastResults.died, ['A'])
})

test('endYear: milk, interest, inflation, age +1; not twice', () => {
  const s0 = { ...feedAll(start()), savings: 10_000 }
  const s = E.endYear(s0)
  assert.equal(s.cash, s0.cash + CONFIG.startingCows * CONFIG.milkPrice)
  assert.equal(s.savings, 10_300)
  assert.ok(Math.abs(s.feedPrice - CONFIG.feedPrice * 1.02) < 1e-9)
  assert.ok(Math.abs(s.milkPrice - CONFIG.milkPrice * 1.02) < 1e-9)
  assert.equal(s.age, 26)
  assert.equal(s.phase, PHASES.RESULTS)
  assert.equal(s.lastResults.age, 26)
  assert.equal(s.lastResults.recap[0], 'Computers sold well.')
  assert.match(s.lastResults.recap[1], /^Every company you saw grew this year! The best: Company E/)
  assert.equal(E.endYear(s), s)
})

test('recap is generated from the returns when the database has none', () => {
  const s = E.endYear(feedAll(start({ startYear: 2001 })))
  assert.ok(s.lastResults.recap.length > 0)
})

test('feed shock raises hay price at the start of its year', () => {
  assert.equal(start({ startYear: 2002 }).feedPrice, CONFIG.feedPrice * 1.25)
})

test('years run in real order and wrap around; turn and age advance', () => {
  let s = start({ startYear: 2002 })
  s = playYear(s)
  assert.equal(s.dataYear, 2000)
  assert.equal(s.turn, 2)
  assert.equal(s.age, 26)
  assert.ok(s.animals.every((a) => !a.fed))
})

// --- retirement ------------------------------------------------------------

test('the game ends at the chosen retirement age', () => {
  let s = start({ retireAge: 35 })
  while (s.age < 34) s = playYear(s)
  assert.equal(s.phase, PHASES.YEAR)
  assert.equal(s.age, 34)
  s = playYear(s)
  assert.equal(s.phase, PHASES.END)
  assert.equal(s.end.age, 35)
})

test('won: summary with highlights, stars and a tip', () => {
  let s = { ...start({ retireAge: 35, goal: 250_000 }), cash: 400_000 }
  while (s.phase !== PHASES.END) s = playYear(s)
  assert.equal(s.end.won, true)
  assert.ok(s.end.stars >= 1)
  assert.ok(s.end.highlights[0].startsWith('You retired at 35'))
  assert.ok(s.end.education.length >= 1)
  assert.equal(E.score(s).fortune, s.end.fortune)
})

test('lost: summary explains why and teaches something', () => {
  let s = start({ retireAge: 35, goal: 5_000_000 })
  while (s.phase !== PHASES.END) s = playYear(s)
  assert.equal(s.end.won, false)
  assert.equal(s.end.stars, 0)
  assert.match(s.end.reasons[0], /short of your/)
  assert.ok(s.end.reasons.length >= 2)
  assert.ok(s.end.education.length >= 1)
})

test('a 45-year game never crashes', () => {
  setDatabase(rawDatabase, rawExtras) // the real data
  let s = E.createInitialState({ seed: 99, retireAge: 70, goal: 1_000_000 })
  let years = 0
  while (s.phase !== PHASES.END) {
    // Hay and the vet come first: raise cash from savings, then stocks, when it runs short.
    if (s.cash < s.animals.length * 12 * E.price(s.feedPrice)) {
      s = E.withdraw(s, s.savings)
      for (const t of Object.keys(s.holdings)) s = E.sellStock(s, t)
    }
    s = feedAll(s)
    // Keep a reserve for hay and the vet: a player who spends it all starves the herd → game over.
    const spare = () => Math.max(0, s.cash - s.animals.length * 8 * E.price(s.feedPrice))
    for (const t of s.offered) s = E.buyStock(s, t, Math.floor(spare() / 8))
    s = E.deposit(s, Math.floor(spare() / 4))
    s = E.continueGame(E.endYear(treatAll(E.midYearEvent(s))))
    years++
  }
  // Ends at retirement, or earlier by game over if the (naive) bot lets its herd die out: both are clean endings.
  if (s.end.gameOver) assert.equal(s.animals.length, 0)
  else {
    assert.equal(years, 70 - CONFIG.startingAge)
    assert.equal(s.end.age, 70)
  }
  assert.ok(Number.isFinite(s.end.fortune))
  setDatabase(FIXTURE)
})

// --- database --------------------------------------------------------------

test('the real database (+ extras overlay) is valid', () => {
  const { errors, warnings } = validateDatabase(rawDatabase, rawExtras)
  assert.deepEqual(errors, [])
  assert.deepEqual(warnings, [])
})

test('overlay adds texts by ticker/year and ignores unknown ones', () => {
  const D = normalizeDatabase(FIXTURE, {
    companies: [{ ticker: 'A', emoji: '🍎', kidText: 'Apples.' }, { ticker: 'ZZZ', kidText: 'ghost' }],
    years: [{ year: 2001, inflation: 0.05, recap: ['Calm.'] }, { year: 1990, inflation: 0.5 }],
    news: [{ year: 2001, text: 'Apples are popular.', tickers: ['A'] }, { year: 1990, text: 'Old.', tickers: [] }],
  })
  assert.equal(D.byTicker.A.emoji, '🍎')
  assert.equal(D.byTicker.ZZZ, undefined)
  assert.equal(D.yearInfo[2001].inflation, 0.05)
  assert.equal(D.yearInfo[1990], undefined)
  assert.equal(D.news.filter((n) => n.text === 'Apples are popular.').length, 1)
  assert.equal(D.news.some((n) => n.text === 'Old.'), false)
})

test('display helpers: news per company, last year, allocation', () => {
  let s = feedAll(start({ startYear: 2001 }))
  const t = s.offered[0]
  assert.ok(Math.abs(E.lastYearChange(s, t) - (FIXTURE.companies.find((c) => c.ticker === t).returns[2000].end - 1)) < 1e-9)
  assert.equal(E.lastYearChange(start({ startYear: 2000 }), t), null)
  s = E.buyStock(s, t, 3000)
  s = E.buyStock(s, s.offered[1], 1000)
  assert.deepEqual(E.allocation(s).map((a) => a.value), [3000, 1000])
  assert.equal(E.isAllIn(s), false)
  assert.ok(E.progress(s).share > 0)
  setDatabase(FIXTURE)
})

test('validation catches broken data', () => {
  const bad = {
    ...FIXTURE,
    companies: [...FIXTURE.companies, { ticker: 'A', name: 'Dup', returns: { 2000: { end: -1 } } }],
    news: [{ year: 2000, text: 'In 2000 things happened.', tickers: [] }],
    events: [{ id: 'x', effect: 'explode' }],
  }
  const { errors } = validateDatabase(bad)
  assert.ok(errors.some((e) => e.includes('Duplicate ticker A')))
  assert.ok(errors.some((e) => e.includes('positive multiplier')))
  assert.ok(errors.some((e) => e.includes('reveals a year')))
  assert.ok(errors.some((e) => e.includes('unknown effect')))
})

test('data-team format (yearly_growth_percent + newspaper) is understood', () => {
  const D = normalizeDatabase({
    metadata: { period_years: 2 },
    investments: [{ ticker: 'X', name: 'X Co', sector: 'Gold', yearly_growth_percent: [10, -20] }],
    newspaper: { editions: [{ year: 1, articles: [{ headline: 'Gold up', body: 'Shiny.', related_tickers: ['X'] }] }] },
  })
  assert.deepEqual(D.years, [2000, 2001])
  assert.ok(Math.abs(D.byTicker.X.returns[2001].end - 0.8) < 1e-9)
  assert.equal(D.byTicker.X.emoji, '🪙')
  assert.deepEqual(D.news[0], { year: 2000, text: 'Gold up: Shiny.', tickers: ['X'] })
  assert.equal(D.events.length, CONFIG.defaultEvents.length) // no events → defaults
  assert.equal(D.yearInfo[2000].inflation, CONFIG.defaultInflation)
})

// --- the scripted demo scenario (src/data/scenario.json) ---------------------

/** Plays the scenario until the start of turn `turn` (feeding, no investing, paying the vet). */
function scenarioAt(turn, seed = 1) {
  setDatabase(rawScenario)
  let s = E.createInitialState({ seed })
  while (s.turn < turn && s.phase !== PHASES.END) {
    s = E.midYearEvent(feedAll(s))
    if (s.pendingTreatment) s = E.treatAnimal(s)
    s = E.continueGame(E.endYear(s))
  }
  return s
}

test('scenario: valid data, starts at 25 and retires at 35 with its own goal', () => {
  const { errors, warnings } = validateDatabase(rawScenario)
  assert.deepEqual(errors, [])
  assert.deepEqual(warnings, [])
  const s = scenarioAt(1)
  assert.equal(s.age, 25)
  assert.equal(s.retireAge, 35)
  assert.equal(s.goal, rawScenario.scenario.goal)
  assert.deepEqual(s.offered, ['KO', 'RY', 'NT', 'SU'])
  // every company has its own mark on the farm computer, and the file exists
  for (const c of rawScenario.companies) assert.ok(existsSync(new URL(`../public/assets/companies/${c.logo}.svg`, import.meta.url)), `${c.ticker} logo`)
  setDatabase(FIXTURE)
})

test('scenario: companies unlock 4 → 6 → 8 → all', () => {
  const counts = [1, 2, 3, 4, 8, 9].map((t) => scenarioAt(t).offered.length)
  assert.deepEqual(counts, [4, 6, 8, 12, 12, 11]) // Nortel disappears after bankruptcy
  setDatabase(FIXTURE)
})

test('scenario: the same game every time, whatever the seed', () => {
  const a = scenarioAt(11, 1)
  const b = scenarioAt(11, 999)
  assert.equal(a.phase, PHASES.END)
  assert.deepEqual(a.end, b.end)
  assert.deepEqual(a.lastResults, b.lastResults)
  setDatabase(FIXTURE)
})

test('scenario: BREAKING NEWS shows at the start of a big year and can be closed', () => {
  assert.equal(scenarioAt(1).breaking, null) // year 1 starts calm
  let s = scenarioAt(2)
  assert.match(s.breaking.title, /mad cow/i)
  s = E.dismissBreaking(s)
  assert.equal(s.breaking, null)
  assert.equal(E.dismissBreaking(s), s)
  assert.equal(scenarioAt(5).breaking, null) // the calm year has none
  setDatabase(FIXTURE)
})

test('scenario: the news basket sorts stories into tech / energy / world and the plane alert clears once read', () => {
  let s = scenarioAt(1)
  assert.ok(s.newsAlert >= 2) // every story of the year
  const basket = E.newsBasket(s)
  assert.ok(basket.tech.length > 0 && basket.energy.length > 0 && basket.world.length > 0)
  assert.ok(E.newsBasket(scenarioAt(2)).world.some((n) => n.breaking && /cow/i.test(n.text))) // breaking news is in the basket too
  assert.ok(basket.tech.every((n) => n.fresh)) // only year 1 so far
  s = E.readNews(s)
  assert.equal(s.newsAlert, 0)
  assert.equal(E.readNews(s), s)
  assert.ok(['tech', 'energy', 'world'].every((k) => E.newsBasket(scenarioAt(3))[k].every((n) => n.turn === 3))) // only this year's news
  assert.equal(E.newsTopic({ tickers: ['SU', 'F'] }), 'energy') // sector decides when no topic is given
  assert.equal(E.newsTopic({ tickers: ['AAPL'] }), 'tech')
  assert.equal(E.newsTopic({ tickers: ['RY'] }), 'world')
  setDatabase(FIXTURE)
})

test('scenario: the mad cow year halves cow prices, then they recover', () => {
  const before = scenarioAt(1).cowPrice
  const crash = scenarioAt(2).cowPrice
  assert.ok(crash < before * 0.6)
  assert.ok(scenarioAt(4).cowPrice > crash * 1.5)
  setDatabase(FIXTURE)
})

test('scenario: a sick cow must be dealt with before the year ends', () => {
  let s = scenarioAt(3) // the first sick-cow year
  s = E.midYearEvent(feedAll(s))
  assert.equal(s.lastEvent.effect, 'sick')
  assert.ok(s.pendingTreatment)
  assert.equal(E.endYear(s).phase, 'results') // not blocked: no vet visit = not treated
  const cow = s.animals.find((a) => a.id === s.pendingTreatment.id)
  assert.equal(cow.sick, true)
  setDatabase(FIXTURE)
})

test('scenario: treating costs money, the cow gives no milk this year, then recovers', () => {
  let s = E.midYearEvent(feedAll(scenarioAt(3)))
  const cash = s.cash
  const cost = s.pendingTreatment.cost
  const id = s.pendingTreatment.id
  // every animal's income except the sick one (which gives none this year)
  const healthyMilk = s.animals
    .filter((a) => a.id !== id)
    .reduce((sum, a) => sum + Math.round(s.milkPrice * CONFIG.animals[a.type ?? 'cow'].incomeMul), 0)
  s = E.treatAnimal(s)
  assert.equal(s.pendingTreatment, null)
  assert.equal(s.cash, cash - cost)
  assert.equal(s.animals.find((a) => a.id === id).healing, true)
  s = E.endYear(s)
  assert.equal(s.lastResults.milk, healthyMilk)
  assert.equal(s.lastResults.recovered.length, 1)
  const cow = s.animals.find((a) => a.id === id)
  assert.equal(cow.healing, false)
  assert.equal(cow.sick, false)
  setDatabase(FIXTURE)
})

test('scenario: an untreated cow dies the following year', () => {
  let s = E.midYearEvent(feedAll(scenarioAt(3)))
  const id = s.pendingTreatment.id
  const herd = s.animals.length
  s = E.skipTreatment(s)
  s = E.endYear(s)
  assert.equal(s.animals.length, herd) // still here after the first year, but sick
  assert.deepEqual(s.lastResults.sickNow.length, 1)
  s = E.continueGame(s)
  s = E.endYear(E.midYearEvent(feedAll(s)))
  assert.equal(s.animals.some((a) => a.id === id), false)
  assert.equal(s.lastResults.died.length, 1)
  assert.equal(s.stats.cowsDied, 1)
  setDatabase(FIXTURE)
})

test('scenario: can\'t pay the vet → treatment refused, skipping still works', () => {
  let s = E.midYearEvent(feedAll(scenarioAt(3)))
  s = { ...s, cash: 0 } // savings are never touched automatically
  assert.equal(E.canTreat(s), false)
  assert.equal(E.treatAnimal(s), s)
  assert.equal(E.skipTreatment(s).pendingTreatment, null)
  setDatabase(FIXTURE)
})

test('scenario: twin calves are born together', () => {
  let s = E.midYearEvent(feedAll(scenarioAt(5)))
  assert.equal(s.lastEvent.calfNames.length, 2)
  setDatabase(FIXTURE)
})

test('scenario: Nortel shares become worthless after the bankruptcy', () => {
  setDatabase(rawScenario)
  let s = scenarioAt(9) // the year after Nortel's last price
  s = { ...s, holdings: { NT: 1000 }, cash: 0 }
  s = E.endYear({ ...s, animals: s.animals.map((a) => ({ ...a, fed: true })) })
  assert.equal(s.holdings.NT, undefined)
  assert.equal(s.lastResults.stocks.NT.after, 0)
  setDatabase(FIXTURE)
})

test('shares: price follows the yearly returns, buying shares costs shares × price', () => {
  let s = scenarioAt(3)
  const t = s.offered[0]
  const price = E.sharePrice(s, t)
  assert.ok(price >= 1)
  const cash = s.cash
  s = E.buyShares(s, t, 5)
  assert.equal(s.cash, cash - 5 * price)
  assert.equal(s.holdings[t], 5 * price)
  assert.equal(E.buyShares(s, t, 1e9), s) // can't afford
  setDatabase(FIXTURE)
})

test('feedType feeds every hungry animal of one type, limited by hay', () => {
  let s = start()
  s = { ...s, hay: 7, animals: s.animals.map((a) => ({ ...a, fed: false })) }
  const cows = s.animals.filter((a) => (a.type ?? 'cow') === 'cow')
  const after = E.feedType(s, 'cow')
  assert.equal(after.animals.filter((a) => (a.type ?? 'cow') === 'cow' && a.fed).length, 1) // 5 bales each: only 1 of 7
  assert.equal(after.hay, 2)
  assert.ok(cows.length > 1)
})

test('game over: the last animal dies untreated → results, then the game-over end screen', () => {
  const s0 = feedAll(start())
  const lone = { ...s0.animals[0], sick: true, sickSince: s0.turn - 1, fed: true }
  const r = E.endYear({ ...s0, animals: [lone] })
  assert.equal(r.phase, PHASES.RESULTS) // the player still sees what happened
  assert.equal(r.animals.length, 0)
  assert.equal(E.isGameOver(r), true)
  const end = E.continueGame(r)
  assert.equal(end.phase, PHASES.END)
  assert.equal(end.end.gameOver, true)
  assert.equal(end.end.won, false)
  assert.equal(end.end.stars, 0)
})

test('game over: last animal leaves for an unpaid bill', () => {
  withEvents([{ id: 'vet', effect: 'bill', cost: 2500, targetsAnimal: true, text: 'Vet!' }])
  const s0 = feedAll(start())
  const ev = E.midYearEvent({ ...s0, animals: [s0.animals[0]], cash: 0, savings: 0 })
  assert.equal(ev.animals.length, 0)
  assert.equal(E.continueGame(E.endYear(ev)).end.gameOver, true)
  setDatabase(FIXTURE)
})

test('no game over while at least one animal lives', () => {
  const r = E.endYear(feedAll(start()))
  assert.equal(E.isGameOver(r), false)
  assert.equal(E.continueGame(r).phase, PHASES.YEAR)
})
