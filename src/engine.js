// Farm Fund engine v2: ALL game rules, NO visuals.
// Every function takes the state and returns a NEW state (never mutate).
// Invalid action (wrong phase, locked, not enough money/hay) → returns the SAME state.
// Content (companies, years, news, events) comes only from the database (src/database.js).
// Randomness only through the seeded state.rng (same seed = same game).
// Owner: #3 Engine · Docs: docs/modules/engine.md · Tests: src/engine.test.js (npm test)

import { CONFIG, PHASES } from './config.js'
import { db } from './database.js'

// ---------------------------------------------------------------------------
// Seeded randomness (mulberry32)
// ---------------------------------------------------------------------------

function nextRandom(rng) {
  const t = (rng + 0x6d2b79f5) >>> 0
  let r = Math.imul(t ^ (t >>> 15), 1 | t)
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
  return { value: ((r ^ (r >>> 14)) >>> 0) / 4294967296, rng: t }
}

/** k distinct items, random order. */
function sample(rng, items, k) {
  const a = [...items]
  let r = rng
  const n = Math.min(k, a.length)
  for (let i = 0; i < n; i++) {
    const next = nextRandom(r)
    r = next.rng
    const j = i + Math.floor(next.value * (a.length - i))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return { picked: a.slice(0, n), rng: r }
}

function pickWeighted(rng, items) {
  const total = items.reduce((sum, it) => sum + (it.weight ?? 1), 0)
  const next = nextRandom(rng)
  let x = next.value * total
  for (const it of items) {
    x -= it.weight ?? 1
    if (x < 0) return { item: it, rng: next.rng }
  }
  return { item: items.at(-1), rng: next.rng }
}

// ---------------------------------------------------------------------------
// Small helpers (also used by screens, display only)
// ---------------------------------------------------------------------------

/** Prices are stored unrounded (inflation compounds) and rounded when shown or charged. */
export const price = (p) => Math.round(p)
/** 12500 → "$12,500" */
export const num = (n) => `${n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString('en-US')}`
export const money = (n) => `${num(n)} coins`
export const stockValue = (state) => Object.values(state.holdings).reduce((a, b) => a + b, 0)
export const hungryCount = (state) => state.animals.filter((a) => !a.fed).length
/** Bales one animal eats for the year (cow 5, pig 3, sheep 3, chicken 1). */
export const hayFor = (a) => (CONFIG.animals[a.type ?? 'cow'] ?? CONFIG.animals.cow).hay
/** Bales needed to feed every hungry animal. */
export const hayNeeded = (state) => state.animals.filter((a) => !a.fed).reduce((n, a) => n + hayFor(a), 0)
export const getCompany = (ticker) => db().byTicker[ticker] ?? { ticker, name: ticker, emoji: '📈', kidText: '', genericName: ticker }
export const offeredCompanies = (state) => state.offered.map(getCompany)
/** Held companies that are not on offer this year (can only be sold). */
export const otherHoldings = (state) => Object.keys(state.holdings).filter((t) => !state.offered.includes(t)).map(getCompany)
/** This year's news that mention `ticker`. */
export const newsFor = (state, ticker) => db().news.filter((n) => n.year === state.dataYear && n.tickers.includes(ticker)).map((n) => n.text)
/** The company's change over the previous real year (past performance), or null if unknown. */
export function lastYearChange(state, ticker) {
  const r = db().byTicker[ticker]?.returns[state.dataYear - 1]
  return r ? r.end - 1 : null
}
/** How the investments are split: [{ ticker, name, emoji, value, share }] biggest first. */
export function allocation(state) {
  const total = stockValue(state)
  return Object.entries(state.holdings)
    .map(([ticker, value]) => ({ ...getCompany(ticker), ticker, value, share: total ? value / total : 0 }))
    .sort((a, b) => b.value - a.value)
}
/** Is one company ≥ allInShare of the investments? (display hint; the lesson is recorded by midYearEvent) */
export const isAllIn = (state) => stockValue(state) > 0 && allocation(state)[0].share >= CONFIG.allInShare

const pct = (x) => `${Math.round(x * 1000) / 10}%`
const signedPct = (x) => `${x >= 0 ? '+' : '−'}${Math.round(Math.abs(x) * 100)}%`
const companyName = (ticker) => getCompany(ticker).name.replace(/\.$/, '') // no "Inc.." mid-sentence
const cowName = (id) => CONFIG.cowNames[(id - 1) % CONFIG.cowNames.length]
const newCow = (id) => ({ id, name: cowName(id), fed: true, weak: false, sick: false, healing: false })

// Multi-animal support. Cows stay untyped in state; pigs/sheep/chickens carry a `type`.
// priceMul/incomeMul scale the current (inflated) cow price/income, so every animal inflates
// with the cow and the cow's own numbers never change (its muls are 1). See CONFIG.animals.
const animalDef = (type) => CONFIG.animals[type] ?? CONFIG.animals.cow
const typeOf = (a) => a.type ?? 'cow'
const animalPrice = (state, type) => state.cowPrice * animalDef(type).priceMul // unrounded; round when shown/charged
const animalIncome = (state, type) => state.milkPrice * animalDef(type).incomeMul
const countType = (state, type) => state.animals.filter((a) => typeOf(a) === type).length
const animalName = (type, nth) => animalDef(type).names[nth % animalDef(type).names.length]
/** Build an animal (nth of its type, for the name). Cows stay untyped. */
function makeAnimal(id, type, nth) {
  if (type === 'cow') return newCow(id)
  return { id, type, name: animalName(type, nth), fed: true, weak: false, sick: false, healing: false }
}
const newAnimal = (state, type) => makeAnimal(state.nextId, type, countType(state, type))
const listNames = (names) => (names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`)
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x))
const inYear = (state) => state.phase === PHASES.YEAR

// Journal/lesson entries carry the game turn and age, never the real year.
const entry = (state, kind, text, extra = {}) => ({ turn: state.turn, age: state.age, kind, text, ...extra })

/** Basket section of a news item: its own `topic`, else the sector of the companies it names. */
export function newsTopic(item) {
  if (item.topic) return item.topic
  const sectors = (item.tickers ?? []).map((t) => db().byTicker[t]?.sector)
  const has = (topic) => sectors.some((s) => CONFIG.newsTopics[topic].includes(s))
  return has('energy') ? 'energy' : has('tech') ? 'tech' : 'world'
}
const lesson = (state, type, text, extra = {}) => ({ turn: state.turn, age: state.age, type, text, ...extra })

const herdValue = (state) =>
  state.animals.reduce((sum, a) => sum + Math.round(animalPrice(state, typeOf(a)) * (a.weak ? CONFIG.weakCowValueShare : 1)), 0)

/** Everything the farmer owns, as if sold today. */
export function breakdown(state) {
  return {
    cash: state.cash,
    savings: state.savings,
    stocks: stockValue(state),
    herd: herdValue(state),
    hay: state.hay * price(state.feedPrice),
  }
}
export const fortune = (state) => Object.values(breakdown(state)).reduce((a, b) => a + b, 0)

/** Per-type animal info for the HUD and the shop (display only): count, cap, current price & income. */
export function animalKinds(state) {
  return Object.entries(CONFIG.animals).map(([type, def]) => {
    const count = countType(state, type)
    return {
      type, label: def.label, emoji: def.emoji, produce: def.produce,
      price: price(animalPrice(state, type)),
      income: price(animalIncome(state, type)),
      count, max: def.max, full: count >= def.max,
    }
  })
}

// ---------------------------------------------------------------------------
// Setup & year flow
// ---------------------------------------------------------------------------

/** The scripted scenario block ({ startYear, retireAge, goal, offerAll }) or null for a classic database. */
export const getScenario = () => db().scenario ?? null

/** Allowed game options (start years from the database, retirement age and goal ranges). Used to clamp createInitialState options. */
export function getSetupOptions() {
  const sc = db().scenario ?? {}
  const goal = { ...CONFIG.goal }
  if (sc.goal) goal.default = sc.goal
  const retireAge = { ...CONFIG.retireAge, min: Math.max(CONFIG.retireAge.min, CONFIG.startingAge + 1) }
  if (sc.retireAge) retireAge.default = sc.retireAge
  return { startYears: [...db().years], startAge: CONFIG.startingAge, retireAge, goal }
}

/**
 * How hard is a goal? Solves the yearly growth needed to turn the starting fortune plus the
 * starting herd's yearly profit into the goal by the retirement age.
 * → { years, growth, label, emoji }  (label: comfortable | challenging | hard | very hard)
 */
export function goalDifficulty(retireAge, goal) {
  const years = Math.max(1, retireAge - CONFIG.startingAge)
  const start = CONFIG.startingCash + CONFIG.startingCows * CONFIG.cowPrice
  const yearly = CONFIG.startingCows * (CONFIG.milkPrice - CONFIG.animals.cow.hay * CONFIG.feedPrice)
  const fv = (r) => (r === 0 ? start + yearly * years : start * (1 + r) ** years + (yearly * ((1 + r) ** years - 1)) / r)
  let lo = -0.5
  let hi = 3
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2
    if (fv(mid) < goal) lo = mid
    else hi = mid
  }
  const growth = hi
  const [label, emoji] = growth <= 0.06 ? ['comfortable', '🟢'] : growth <= 0.12 ? ['challenging', '🟡'] : growth <= 0.16 ? ['hard', '🟠'] : ['very hard', '🔴']
  return { years, growth, label, emoji }
}

const emptyStats = () => ({
  years: 0, milk: 0, interest: 0, stockGain: 0, emergencyCost: 0, forcedSales: 0, cowsLost: 0,
  weakCows: 0, cowsDied: 0, treated: 0, idleCashYears: 0, investedYears: 0, allInYears: 0, noHayYears: 0, priceIndex: 1,
})

/**
 * New game. options: { seed, startYear, retireAge, goal } (all optional).
 * startYear must be one of getSetupOptions().startYears, otherwise a random one is drawn.
 */
export function createInitialState(options = {}) {
  const { years } = db()
  const setup = getSetupOptions()
  const seed = Number.isFinite(Number(options.seed)) ? Number(options.seed) >>> 0 : 1
  let rng = seed
  const sc = db().scenario
  let firstYear = Number(options.startYear)
  if (!years.includes(firstYear) && years.includes(sc?.startYear)) firstYear = sc.startYear // the scripted scenario starts where it says
  if (!years.includes(firstYear)) {
    const next = nextRandom(rng)
    rng = next.rng
    firstYear = years[Math.floor(next.value * years.length)]
  }
  const retireAge = clamp(Math.round(Number(options.retireAge) || setup.retireAge.default), setup.retireAge.min, setup.retireAge.max)
  const rawGoal = Number(options.goal) || setup.goal.default
  const goal = options.goal || !sc?.goal ? clamp(Math.round(rawGoal / setup.goal.step) * setup.goal.step, setup.goal.min, setup.goal.max) : sc.goal

  // Starting herd: the scenario's roster if it declares one, otherwise cows only (default game + tests).
  const roster = sc?.startingAnimals ?? { cow: CONFIG.startingCows }
  const startAnimals = []
  let nextId = 1
  for (const [type, n] of Object.entries(roster)) {
    for (let i = 0; i < n; i++) startAnimals.push({ ...makeAnimal(nextId++, type, i), fed: false })
  }

  const base = {
    phase: PHASES.YEAR,
    seed,
    rng,
    turn: 1,
    age: CONFIG.startingAge,
    retireAge,
    goal,
    firstYear, // HIDDEN real year: never render it
    dataYear: firstYear, // HIDDEN real year: never render it
    cash: CONFIG.startingCash,
    savings: 0,
    hay: 0,
    feedPrice: CONFIG.feedPrice,
    cowPrice: CONFIG.cowPrice,
    milkPrice: CONFIG.milkPrice,
    animals: startAnimals,
    nextId,
    offered: [],
    holdings: {},
    journal: [],
    lessons: [],
    lastEvent: null,
    lastResults: null,
    breaking: null,
    newsAlert: 0,
    pendingTreatment: null,
    stats: emptyStats(),
    end: null,
  }
  const intro = entry(base, 'info', `You are ${base.age}. You start your farm with ${money(base.cash)} and ${roster.cow ?? 0} cows.`)
  return startYear({ ...base, journal: [intro] })
}

/** Start of a year: hay price shock, cows hungry, 4 random companies on offer, the year's news. */
export function startYear(state) {
  const D = db()
  const info = D.yearInfo[state.dataYear] ?? { feedShock: 1 }
  const available = D.companies.filter((c) => c.returns[state.dataYear]).map((c) => c.ticker)
  // Scripted scenario: every company with data that year is on the shelf (unlocked over time).
  const { picked: offered, rng } = D.scenario?.offerAll ? { picked: available, rng: state.rng } : sample(state.rng, available, CONFIG.companiesPerYear)
  const feedPrice = state.feedPrice * (info.feedShock ?? 1)
  const s = {
    ...state,
    phase: PHASES.YEAR,
    rng,
    offered,
    feedPrice,
    cowPrice: state.cowPrice * (info.cowPriceShock ?? 1),
    animals: state.animals.map((a) => ({ ...a, fed: false })),
    lastEvent: null,
    lastResults: null,
    breaking: info.breakingNews ?? null,
    pendingTreatment: null,
  }
  const journal = [...s.journal, entry(s, 'info', `Year ${s.turn}: you are ${s.age}.`)]
  // All of the year's news: articles about other companies still hint at the whole market.
  const news = D.news.filter((n) => n.year === s.dataYear)
  if (news.length) journal.push(...news.map((n) => entry(s, 'news', n.text, { topic: newsTopic(n) })))
  else journal.push(entry(s, 'news', 'Quiet news this year. Look closely at each company before you invest.', { topic: 'world' }))
  if (info.breakingNews) journal.push(entry(s, 'news', `BREAKING NEWS: ${info.breakingNews.title}. ${info.breakingNews.text}`, { topic: newsTopic(info.breakingNews), breaking: true }))
  if ((info.cowPriceShock ?? 1) !== 1) {
    const dir = info.cowPriceShock < 1 ? 'dropped' : 'recovered'
    journal.push(entry(s, 'warning', `Cow prices ${dir}: a cow now costs ${money(s.cowPrice)} (was ${money(state.cowPrice)}).`))
  }
  if ((info.feedShock ?? 1) !== 1) {
    journal.push(entry(s, 'warning', `Hay prices jumped! A bale now costs ${money(feedPrice)} (was ${money(state.feedPrice)}).`))
  }
  journal.push(entry(s, 'info', `On the market this year: ${listNames(offered.map(companyName))}.`))
  return { ...s, journal, newsAlert: journal.filter((j) => j.kind === 'news' && j.turn === s.turn).length }
}

/** Game over: no animal is left on the farm (all died or had to leave). */
export const isGameOver = (state) => state.animals.length === 0

/**
 * After the results screen: game over if no animal is left (checked first, so the player
 * still sees the year's recap), else next year, or retirement at the chosen age.
 */
export function continueGame(state) {
  if (state.phase !== PHASES.RESULTS) return state
  if (isGameOver(state)) return { ...state, phase: PHASES.END, end: summarizeGameOver(state) }
  if (state.age >= state.retireAge) return { ...state, phase: PHASES.END, end: summarize(state) }
  const { years } = db()
  const next = years[(years.indexOf(state.dataYear) + 1) % years.length] ?? years[0]
  return startYear({ ...state, turn: state.turn + 1, dataYear: next })
}

// ---------------------------------------------------------------------------
// Feeding (always allowed during the year)
// ---------------------------------------------------------------------------

/** Buy `qty` bales. Not enough cash → unchanged. Hay keeps between years. */
export function buyHay(state, qty) {
  const n = Math.floor(qty)
  const cost = n * price(state.feedPrice)
  if (!inYear(state) || n <= 0 || cost > state.cash) return state
  return { ...state, cash: state.cash - cost, hay: state.hay + n }
}

/** Feed animal `id` with all the bales it eats (cow 5, pig 3, sheep 3, chicken 1) in one go. */
export function feedAnimal(state, id) {
  const cow = state.animals.find((a) => a.id === id)
  if (!inYear(state) || !cow || cow.fed || state.hay < hayFor(cow)) return state
  return { ...state, hay: state.hay - hayFor(cow), animals: state.animals.map((a) => (a.id === id ? { ...a, fed: true } : a)) }
}

/** Feed every hungry animal of `type` at once, as far as the hay in stock allows. */
export function feedType(state, type) {
  if (!inYear(state)) return state
  let s = state
  for (const a of state.animals) if ((a.type ?? 'cow') === type && !a.fed) s = feedAnimal(s, a.id)
  return s
}

/**
 * Planning gate. The "feed first" lock was removed (team decision 2026-11-29): players
 * may invest, buy cows and advance the year without feeding first. Kept as a function so
 * every screen/guard that calls it unlocks together; flip the body back to re-enable it.
 */
export function canAdvance() {
  return true
}

// ---------------------------------------------------------------------------
// Planning (locked until canAdvance, except selling stocks and the bank)
// ---------------------------------------------------------------------------

/** Buy an animal of `type` (default cow). It arrives already fed. Each type has its own price and cap. */
export function buyAnimal(state, type = 'cow') {
  const def = animalDef(type)
  const cost = price(animalPrice(state, type))
  if (!inYear(state) || !canAdvance(state) || state.cash < cost || countType(state, type) >= def.max) return state
  const animal = newAnimal(state, type)
  return {
    ...state,
    cash: state.cash - cost,
    animals: [...state.animals, animal],
    nextId: state.nextId + 1,
    journal: [...state.journal, entry(state, 'info', `You bought a ${def.label.toLowerCase()}: welcome, ${animal.name}!`)],
  }
}

/** Buy a cow. Kept for existing callers; delegates to buyAnimal. */
export const buyCow = (state) => buyAnimal(state, 'cow')

/** Invest in one of this year's offered companies (clamped to cash). */
export function buyStock(state, ticker, amount) {
  const amt = Math.min(Math.floor(amount), state.cash)
  if (!inYear(state) || !canAdvance(state) || !state.offered.includes(ticker) || amt <= 0) return state
  return { ...state, cash: state.cash - amt, holdings: { ...state.holdings, [ticker]: (state.holdings[ticker] ?? 0) + amt } }
}

/**
 * Price of ONE share at the start of this year, in whole dollars: the company's startPrice grown by
 * every yearly return before this year (from the company's first year of data).
 */
export function sharePrice(state, ticker) {
  const c = db().byTicker[ticker]
  if (!c) return 0
  const years = Object.keys(c.returns).map(Number).filter((y) => y < state.dataYear)
  const p = years.reduce((acc, y) => acc * c.returns[y].end, c.startPrice)
  return Math.max(1, Math.round(p))
}

/** Buy whole shares (1, 5, 10…) of an offered company at this year's share price. */
export function buyShares(state, ticker, shares) {
  const n = Math.floor(shares)
  const cost = n * sharePrice(state, ticker)
  if (n <= 0 || cost > state.cash) return state
  return buyStock(state, ticker, cost)
}

/** Sell ALL of a held company at its current value, offered this year or not. */
export function sellStock(state, ticker) {
  const value = state.holdings[ticker] ?? 0
  if (!inYear(state) || value <= 0) return state
  const holdings = { ...state.holdings }
  delete holdings[ticker]
  return { ...state, cash: state.cash + value, holdings }
}

/** cash → savings (clamped). */
export function deposit(state, amount) {
  const amt = Math.min(Math.floor(amount), state.cash)
  if (!inYear(state) || amt <= 0) return state
  return { ...state, cash: state.cash - amt, savings: state.savings + amt }
}

/** savings → cash (clamped). */
export function withdraw(state, amount) {
  const amt = Math.min(Math.floor(amount), state.savings)
  if (!inYear(state) || amt <= 0) return state
  return { ...state, cash: state.cash + amt, savings: state.savings - amt }
}

// ---------------------------------------------------------------------------
// Mid-year event
// ---------------------------------------------------------------------------

/** Mid-year price multiplier: from the database, else halfway between 1 and the yearly one. */
function midFor(ticker, year) {
  const r = db().byTicker[ticker]?.returns[year]
  if (!r) return 1
  return typeof r.mid === 'number' ? r.mid : 1 + (r.end - 1) / 2
}

/**
 * Pay a bill: cash → savings → stocks at the mid-year price (biggest holding first, only
 * what's needed). If even everything isn't enough, nothing is paid (unpaid = true).
 */
function payBill(state, cost) {
  const tickers = Object.keys(state.holdings)
  const atMid = tickers.reduce((sum, t) => sum + Math.floor(state.holdings[t] * midFor(t, state.dataYear)), 0)
  if (state.cash + state.savings + atMid < cost) return { state, paid: { cash: 0, savings: 0, stocks: [] }, unpaid: true }
  let rest = cost
  const fromCash = Math.min(state.cash, rest)
  rest -= fromCash
  const fromSavings = Math.min(state.savings, rest)
  rest -= fromSavings
  const holdings = { ...state.holdings }
  const sold = []
  for (const t of tickers.sort((a, b) => holdings[b] - holdings[a])) {
    if (rest <= 0) break
    const value = holdings[t]
    const mid = midFor(t, state.dataYear)
    if (value <= 0 || mid <= 0) continue
    const sellAll = Math.floor(value * mid) <= rest
    const soldValue = sellAll ? value : Math.min(value, Math.ceil(rest / mid))
    const got = sellAll ? Math.floor(value * mid) : rest
    holdings[t] = value - soldValue
    if (holdings[t] <= 0) delete holdings[t]
    rest -= got
    sold.push({ id: t, soldValue, got })
  }
  return {
    state: { ...state, cash: state.cash - fromCash, savings: state.savings - fromSavings, holdings },
    paid: { cash: fromCash, savings: fromSavings, stocks: sold },
    unpaid: false,
  }
}

/**
 * "Next year" button: lessons about the player's choices, then one random event from the
 * database pool (bill, newCow, cash, none). Sets lastEvent and phase = 'event'.
 */
export function midYearEvent(state) {
  if (!inYear(state) || !canAdvance(state)) return state
  let s = state
  const lessons = [...s.lessons]
  const journal = [...s.journal]
  const stats = { ...s.stats }

  const hungry = hungryCount(s)
  if (hungry > 0) {
    stats.noHayYears += 1
    lessons.push(lesson(s, 'noHay', `At ${s.age} you couldn't afford hay for ${hungry} cow${hungry > 1 ? 's' : ''}.`))
  }
  const invested = stockValue(s)
  if (invested > 0) {
    const top = Object.keys(s.holdings).sort((a, b) => s.holdings[b] - s.holdings[a])[0]
    const share = s.holdings[top] / invested
    if (share >= CONFIG.allInShare) {
      stats.allInYears += 1
      if (!lessons.some((l) => l.type === 'allIn' && l.id === top)) {
        lessons.push(lesson(s, 'allIn', `At ${s.age} you put ${Math.round(share * 100)}% of your investments in ${companyName(top)}.`, { id: top }))
      }
    }
  }

  // Scripted scenario: the year's own event. Otherwise one random event from the pool.
  const scripted = db().yearInfo[s.dataYear]?.farmEvent
  let ev = scripted
  if (!ev) {
    const picked = pickWeighted(s.rng, db().events)
    ev = picked.item
    s = { ...s, rng: picked.rng }
  }
  const lastEvent = {
    id: ev.id, kind: ev.kind, effect: ev.effect, when: `Year ${s.turn}, mid-year`, text: ev.text,
    cost: ev.cost ?? 0, paid: null, sickCow: null, animalLeft: null, calfName: null, calfNames: [], bonus: 0, treated: null,
  }
  let pendingTreatment = null

  if (ev.effect === 'bill') {
    const target = ev.targetsAnimal ? (s.animals.find((a) => !a.weak) ?? s.animals[0]) : null
    const bill = payBill(s, ev.cost)
    s = bill.state
    lastEvent.paid = bill.paid
    lastEvent.sickCow = target?.name ?? null
    if (bill.unpaid) {
      if (target) {
        s = { ...s, animals: s.animals.filter((a) => a.id !== target.id) }
        lastEvent.animalLeft = target.name
        stats.cowsLost += 1
        lessons.push(lesson(s, 'animalLeft', `At ${s.age} you couldn't pay a ${money(ev.cost)} bill, so ${target.name} went to live on a neighbor's farm.`))
      }
      journal.push(entry(s, 'event', `${ev.text} You couldn't pay it. ${ev.unpaid ?? ''}`.trim()))
    } else {
      const parts = []
      if (bill.paid.cash) parts.push(`${money(bill.paid.cash)} from cash`)
      if (bill.paid.savings) parts.push(`${money(bill.paid.savings)} from savings`)
      for (const x of bill.paid.stocks) parts.push(`${money(x.got)} by selling ${companyName(x.id)} (worth ${money(x.soldValue)} at the start of the year)`)
      stats.emergencyCost += ev.cost
      if (bill.paid.stocks.length) {
        stats.forcedSales += 1
        lessons.push(lesson(s, 'forcedSale', `At ${s.age} you had to sell ${listNames(bill.paid.stocks.map((x) => companyName(x.id)))} to pay a bill.`))
      }
      journal.push(entry(s, 'event', `${ev.text} Paid: ${parts.join(', ')}.`))
    }
  } else if (ev.effect === 'sick') {
    const target = s.animals.find((a) => !a.sick && !a.healing)
    if (target) {
      s = { ...s, animals: s.animals.map((a) => (a.id === target.id ? { ...a, sick: true, sickSince: s.turn, vetCost: ev.cost ?? CONFIG.vetCost } : a)) }
      pendingTreatment = { id: target.id, name: target.name, cost: ev.cost }
      lastEvent.sickCow = target.name
      journal.push(entry(s, 'event', `${ev.text} ${target.name} turned green and needs care.`))
    } else {
      journal.push(entry(s, 'event', 'A calm year on the farm. Nothing special happened.'))
    }
  } else if (ev.effect === 'newCow') {
    const born = []
    for (let i = 0; i < (ev.count ?? 1); i++) {
      if (countType(s, 'cow') >= animalDef('cow').max) break
      const calf = newCow(s.nextId)
      s = { ...s, animals: [...s.animals, calf], nextId: s.nextId + 1 }
      born.push(calf.name)
    }
    lastEvent.calfName = born[0] ?? null
    lastEvent.calfNames = born
    if (born.length) journal.push(entry(s, 'event', `${ev.text} Say hi to ${listNames(born)}.`))
    else journal.push(entry(s, 'event', `${ev.text} Your pen is full, so it went to a neighbor's farm.`))
  } else if (ev.effect === 'cash') {
    s = { ...s, cash: s.cash + (ev.amount ?? 0) }
    lastEvent.bonus = ev.amount ?? 0
    journal.push(entry(s, 'event', ev.text))
  } else {
    journal.push(entry(s, 'event', ev.text))
  }

  return { ...s, phase: PHASES.EVENT, lessons, journal, stats, lastEvent, pendingTreatment }
}

/** Sick animals waiting for the vet. `dying`: she won't survive this year's end without treatment. */
export const sickAnimals = (state) =>
  state.animals.filter((a) => a.sick).map((a) => ({ id: a.id, name: a.name, cost: a.vetCost ?? CONFIG.vetCost, dying: a.sickSince < state.turn }))

/** Can the player pay the vet for this sick animal (default: the event's) right now? Cash only: savings and stocks are never touched automatically. */
export function canTreat(state, id = state.pendingTreatment?.id) {
  const t = sickAnimals(state).find((x) => x.id === id)
  return !!t && state.cash >= t.cost
}

/**
 * Pay the vet for a sick animal (default: the event's), cash only. The animal turns
 * green and gives no milk for the rest of the year, then she is healthy again.
 * Works any time in a year (shop) or mid-year. Can't pay → unchanged.
 */
export function treatAnimal(state, id = state.pendingTreatment?.id) {
  if (state.phase !== PHASES.EVENT && state.phase !== PHASES.YEAR) return state
  const t = sickAnimals(state).find((x) => x.id === id)
  if (!t || state.cash < t.cost) return state
  const paid = { cash: t.cost, savings: 0, stocks: [] }
  const isEvent = state.pendingTreatment?.id === t.id
  const s = {
    ...state,
    cash: state.cash - t.cost,
    animals: state.animals.map((a) => (a.id === t.id ? { ...a, sick: false, healing: true } : a)),
  }
  return {
    ...s,
    stats: { ...s.stats, treated: s.stats.treated + 1, emergencyCost: s.stats.emergencyCost + t.cost },
    pendingTreatment: isEvent ? null : s.pendingTreatment,
    lastEvent: isEvent ? { ...s.lastEvent, paid, treated: true } : s.lastEvent,
    journal: [...s.journal, entry(s, 'event', `You paid the vet ${money(t.cost)} from your cash. ${t.name} will rest and give no milk this year.`)],
  }
}

/** Don't pay the vet: the cow stays sick and will not make it through next year. */
export function skipTreatment(state) {
  const t = state.pendingTreatment
  if (state.phase !== PHASES.EVENT || !t) return state
  return {
    ...state,
    pendingTreatment: null,
    lastEvent: { ...state.lastEvent, treated: false },
    journal: [...state.journal, entry(state, 'warning', `You didn't treat ${t.name}. She stays sick and won't give milk. The shop's vet can still treat her.`)],
  }
}

/** The player closed the BREAKING NEWS bubble. */
/** The player opened the news basket: the plane alert and the unread badge go away. */
export function readNews(state) {
  return state.newsAlert ? { ...state, newsAlert: 0 } : state
}

/**
 * This year's news only (older stories are not kept), grouped by basket section
 * (tech / energy / world), plus the farm diary of everything so far (events, results, warnings, info).
 */
export function newsBasket(state) {
  const basket = { tech: [], energy: [], world: [], diary: [] }
  for (const j of [...state.journal].reverse()) {
    const item = { ...j, fresh: j.turn === state.turn }
    if (j.kind !== 'news') basket.diary.push(item)
    else if (j.turn === state.turn) (basket[j.topic] ?? basket.world).push(item) // only this year's news
  }
  return basket
}

export function dismissBreaking(state) {
  return state.breaking ? { ...state, breaking: null } : state
}

// ---------------------------------------------------------------------------
// End of year
// ---------------------------------------------------------------------------

/** Sum of all holdings before → after, with the gain/loss in $ and in %. */
function stocksTotal(stocks) {
  let before = 0
  let after = 0
  for (const s of Object.values(stocks)) {
    before += s.before
    after += s.after
  }
  return { before, after, gain: after - before, change: before > 0 ? after / before - 1 : 0 }
}

/** World recap: the database's lines (if any) + the year's biggest winner and loser among the companies you saw. */
function recapFor(state, year) {
  const given = db().yearInfo[year]?.recap ?? []
  const movers = db().companies
    .filter((c) => c.returns[year] && (state.offered.includes(c.ticker) || state.holdings[c.ticker]))
    .map((c) => ({ name: c.name, change: c.returns[year].end - 1 }))
    .sort((a, b) => b.change - a.change)
  if (!movers.length) return [...given]
  const best = movers[0]
  const worst = movers.at(-1)
  const line = (c) => `${c.name} (${signedPct(c.change)})`
  if (best.change < 0) return [...given, `Every company you saw fell this year. The smallest drop: ${line(best)}.`]
  if (worst.change >= 0 && movers.length > 1) return [...given, `Every company you saw grew this year! The best: ${line(best)}.`]
  const lines = [...given, `Biggest winner this year: ${line(best)}.`]
  if (movers.length > 1) lines.push(`Biggest loser: ${line(worst)}.`)
  return lines
}

/**
 * "One year later": hunger → milk → savings interest → stocks × real yearly return →
 * inflation → the farmer gets one year older. Sets lastResults and phase = 'results'.
 */
export function endYear(state) {
  if (state.phase !== PHASES.YEAR && state.phase !== PHASES.EVENT) return state
  if (state.pendingTreatment) state = skipTreatment(state) // no vet visit = not treated
  const D = db()
  const info = D.yearInfo[state.dataYear] ?? { inflation: CONFIG.defaultInflation }
  const inflation = typeof info.inflation === 'number' ? info.inflation : CONFIG.defaultInflation
  const lessons = [...state.lessons]
  const stats = { ...state.stats }

  // 1. Hunger: an unfed animal gets sick (the vet is in the shop). Already sick and unfed: unchanged.
  const left = []
  const becameSick = []
  const animals = []
  for (const a of state.animals) {
    if (a.fed || a.sick) animals.push(a)
    else {
      becameSick.push(a.name)
      animals.push({ ...a, sick: true, healing: false, sickSince: state.turn, vetCost: CONFIG.vetCost })
    }
  }
  stats.weakCows += becameSick.length
  if (becameSick.length) lessons.push(lesson(state, 'weak', `At ${state.age} ${listNames(becameSick)} went hungry and got sick.`))

  // 2. Sickness: a sick cow that was not treated last year dies; sick or recovering cows give no milk
  const died = []
  const sickNow = []
  const recovered = []
  const herd = []
  let milk = 0
  for (const a of animals) {
    if (a.sick && a.sickSince < state.turn) {
      died.push(a.name)
      continue
    }
    if (a.sick) sickNow.push(a.name)
    else if (a.healing) recovered.push(a.name)
    else milk += Math.round(animalIncome(state, typeOf(a)) * (a.weak ? CONFIG.weakMilkShare : 1))
    herd.push(a.healing ? { ...a, healing: false } : a)
  }
  animals.length = 0
  animals.push(...herd)
  stats.cowsDied += died.length
  if (died.length) lessons.push(lesson(state, 'died', `At ${state.age} ${listNames(died)} was sick and could not be treated.`))

  // 3. Savings interest
  const interest = Math.round(state.savings * CONFIG.savingsRate)

  // 4. Stocks: every holding follows its real return (no data that year → unchanged)
  const holdings = {}
  const stocks = {}
  for (const [t, before] of Object.entries(state.holdings)) {
    const co = D.byTicker[t]
    const gone = co?.delistedAfter != null && state.dataYear > co.delistedAfter // bankrupt: shares are worth nothing
    const end = co?.returns[state.dataYear]?.end ?? (gone ? 0 : 1)
    const after = Math.round(before * end)
    if (after > 0) holdings[t] = after
    stocks[t] = { before, after, change: end - 1 }
    stats.stockGain += after - before
  }

  // 5. Inflation (prices for next year)
  const feedPrice = state.feedPrice * (1 + inflation)
  const next = {
    ...state,
    phase: PHASES.RESULTS,
    animals,
    cash: state.cash + milk,
    savings: state.savings + interest,
    holdings,
    feedPrice,
    cowPrice: state.cowPrice * (1 + inflation),
    milkPrice: state.milkPrice * (1 + inflation),
    age: state.age + 1,
  }

  stats.years += 1
  stats.milk += milk
  stats.interest += interest
  stats.priceIndex *= 1 + inflation
  const f = fortune(next)
  if (f > 0 && next.cash / f >= CONFIG.idleCashShare) stats.idleCashYears += 1
  if (f > 0 && stockValue(next) / f >= CONFIG.investedShare) stats.investedYears += 1

  const recap = recapFor(state, state.dataYear)
  const lastResults = {
    turn: state.turn,
    age: next.age,
    recap,
    milk,
    interest,
    stocks,
    stocksTotal: stocksTotal(stocks),
    inflation,
    feedPriceBefore: state.feedPrice,
    feedPriceAfter: feedPrice,
    fortune: f,
    goal: state.goal,
    yearsLeft: Math.max(0, state.retireAge - next.age),
    becameSick,
    left,
    died,
    sickNow,
    recovered,
  }

  const journal = [...state.journal, ...recap.map((text) => entry(state, 'results', text))]
  journal.push(entry(state, 'results', `Your farm: +${money(milk)} from milk, +${money(interest)} savings interest.`))
  let inflationLine = `Prices rose ${pct(inflation)}. Hay now costs ${money(feedPrice)} (was ${money(state.feedPrice)}).`
  if (inflation > CONFIG.savingsRate) inflationLine += ` Your savings earned ${pct(CONFIG.savingsRate)}, so your money buys less than last year.`
  journal.push(entry(state, 'results', inflationLine))
  if (left.length) journal.push(entry(state, 'warning', `${listNames(left)} went to live on a neighbor's farm.`))
  if (died.length) journal.push(entry(state, 'warning', `${listNames(died)} was too sick to recover and passed away. Healthy cows need the vet in time.`))
  if (recovered.length) journal.push(entry(state, 'results', `${listNames(recovered)} is healthy again!`))
  if (becameSick.length) journal.push(entry(state, 'warning', `${listNames(becameSick)} got sick from hunger. The vet in the shop can treat ${becameSick.length > 1 ? 'them' : 'her'}.`))
  journal.push(
    entry(state, 'results', next.age >= state.retireAge
      ? `You are now ${next.age}: time to retire! Fortune ${money(f)}, goal ${money(state.goal)}.`
      : `You are now ${next.age}. Fortune ${money(f)} of your ${money(state.goal)} goal, ${lastResults.yearsLeft} years to go.`),
  )

  return { ...next, lessons, journal, stats, lastResults }
}

// ---------------------------------------------------------------------------
// Retirement summary & score
// ---------------------------------------------------------------------------

const EDUCATION = {
  compound: 'Invested money grows, and then its growth grows too. That is compound interest: the earlier you start, the bigger the snowball.',
  diversify: "Don't put all your eggs in one basket: spread your money over several companies, so one bad company can't sink everything.",
  emergency: 'Keep some savings for surprises. Then a vet bill never forces you to sell your investments at a bad moment.',
  inflation: 'Prices go up a little every year. Money that just sits as cash buys less and less, so let part of it work for you.',
  needs: 'Healthy animals are your income. Feeding them first protects everything else.',
  goal: 'Big goals need time. Retiring a few years later, or aiming a bit lower, makes the growth you need each year much smaller.',
  patience: 'Markets go up and down. People who stay calm and keep investing through bad years usually end up ahead.',
}

/** Retirement summary: won or not, why, and a little education. */
export function summarize(state) {
  const st = state.stats
  const b = breakdown(state)
  const total = fortune(state)
  const won = total >= state.goal
  const years = Math.max(1, st.years)
  const highlights = []
  const reasons = []
  const tips = new Set()

  if (won) {
    highlights.push(`You retired at ${state.age} with ${money(total)}: ${money(total - state.goal)} more than your ${money(state.goal)} goal!`)
    if (st.stockGain > 0) highlights.push(`Your investments earned ${money(st.stockGain)} over ${years} years.`)
    if (st.forcedSales === 0 && st.emergencyCost > 0) highlights.push('Your savings paid for every emergency: you never had to sell investments in a hurry.')
    if (st.allInYears === 0 && st.investedYears > 0) highlights.push('You spread your money over several companies.')
    if (st.cowsLost === 0) highlights.push('Every cow stayed healthy and on your farm.')
    highlights.push(`Your cows gave you ${money(st.milk)} of milk in total.`)
    tips.add('compound')
  } else {
    reasons.push(`You retired at ${state.age} with ${money(total)}: ${money(state.goal - total)} short of your ${money(state.goal)} goal.`)
  }

  // Weak spots: explain a loss, and still teach after a win.
  const spots = []
  if (st.stockGain < 0) spots.push(['patience', `Your investments lost ${money(-st.stockGain)} overall.`])
  if (st.investedYears < years / 3) spots.push(['compound', `You had money invested in only ${st.investedYears} of your ${years} years, so most of it grew slowly.`])
  if (st.idleCashYears >= years / 2) spots.push(['inflation', `In ${st.idleCashYears} of ${years} years most of your fortune sat as cash, while prices rose ${pct(st.priceIndex - 1)} in total.`])
  if (st.allInYears > 0) {
    const when = st.allInYears === 1 ? 'Once' : `${st.allInYears} times`
    spots.push(['diversify', st.stockGain < 0
      ? `${when} you had almost all your investments in one company. When it fell, everything fell.`
      : `${when} you had almost all your investments in one company. It worked out, but if that company had crashed, everything would have crashed.`])
  }
  if (st.forcedSales > 0) spots.push(['emergency', `Emergencies forced you to sell investments ${st.forcedSales} time${st.forcedSales > 1 ? 's' : ''} because your savings were too small.`])
  if (st.cowsDied > 0) spots.push(['emergency', `${st.cowsDied} cow${st.cowsDied === 1 ? '' : 's'} got sick and was not treated, so ${st.cowsDied === 1 ? 'she' : 'they'} did not make it. Savings let you pay the vet right away.`])
  if (st.cowsLost > 0 || st.weakCows > 0) spots.push(['needs', `${st.cowsLost} cow${st.cowsLost === 1 ? '' : 's'} left and ${st.weakCows} became weak, so you earned less milk.`])
  const need = goalDifficulty(state.retireAge, state.goal)
  if (!won && need.growth > 0.12) spots.push(['goal', `Your goal needed your money to grow about ${pct(need.growth)} every year for ${need.years} years: that is ${need.label}.`])

  if (won) {
    for (const [key] of spots.slice(0, 1)) tips.add(key)
  } else {
    for (const [key, text] of spots.slice(0, 4)) {
      reasons.push(text)
      tips.add(key)
    }
    if (reasons.length === 1) {
      reasons.push('Your choices were careful, but the market had hard years and the goal needed more growth.')
      tips.add('patience')
    }
  }

  const ratio = total / state.goal
  const stars = !won ? 0 : ratio >= CONFIG.stars.three ? 3 : ratio >= CONFIG.stars.two ? 2 : 1
  return {
    won,
    age: state.age,
    goal: state.goal,
    fortune: total,
    difference: total - state.goal,
    stars,
    breakdown: b,
    stats: { ...st },
    highlights,
    reasons,
    education: [...tips].slice(0, 3).map((k) => EDUCATION[k]),
  }
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

/** Game-over summary (no animals left): same shape as `summarize`, plus `gameOver: true`. Never a win. */
export function summarizeGameOver(state) {
  const st = state.stats
  const base = summarize(state)
  const reasons = [`At ${state.age} the last animal left your farm. With no animals there is no farm, so the game is over.`]
  if (st.cowsDied > 0) reasons.push(`${plural(st.cowsDied, 'sick animal', 'sick animals')} did not get the vet in time.`)
  if (st.cowsLost > 0) reasons.push(`${plural(st.cowsLost, 'animal', 'animals')} had to leave because a bill could not be paid.`)
  if (st.weakCows > 0) reasons.push(`Animals went hungry ${plural(st.weakCows, 'time', 'times')}.`)
  reasons.push(`You had ${money(base.fortune)} when the farm closed (goal ${money(state.goal)}).`)
  return { ...base, won: false, gameOver: true, stars: 0, highlights: [], reasons, education: [EDUCATION.needs, EDUCATION.emergency] }
}

/** Score for the end screen (also works mid-game: "if you retired now"). */
export function score(state) {
  const s = state.end ?? summarize(state)
  return { won: s.won, fortune: s.fortune, goal: s.goal, stars: s.stars, breakdown: s.breakdown }
}

/** Progress toward the goal for the HUD: { fortune, goal, share 0..1, yearsLeft }. */
export function progress(state) {
  const f = fortune(state)
  return { fortune: f, goal: state.goal, share: Math.min(1, f / state.goal), yearsLeft: Math.max(0, state.retireAge - state.age) }
}
