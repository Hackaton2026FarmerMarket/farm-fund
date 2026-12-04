// Loads the game database, detects its format and turns it into ONE normalized shape the
// engine uses. Change the data file (companies, years, news, events) and the game adapts.
// Owner: #3 Engine · Contract: docs/database.md · Tests: src/engine.test.js
//
// Accepted formats (auto-detected):
//   A. contract format: { years[], companies[{ returns: { "2003": { end, mid } } }], news[], events[] }
//   B. data team format: { metadata, investments|companies[{ yearly_growth_percent: [..] }],
//                          newspaper: { editions: [{ year: 1, articles: [...] }] } }
//      Year numbers 1..N are mapped to calendar years starting at metadata.start_year
//      (or CONFIG.defaultBaseYear).
// An optional OVERLAY (src/data/extras.json, contract format) is merged on top, by calendar
// year and ticker: inflation/recaps per year, kid texts per company, extra news, events.
// Overlay entries for a year or ticker the main file doesn't have are ignored.
//
// The game plays the DEMO SCENARIO (src/data/scenario.json, contract format): 10 real years,
// a `scenario` block (start year, retirement age, goal, offerAll), and per year an optional
// breakingNews, farmEvent (scripted mid-year event) and cowPriceShock. The 14-company dataset
// (investment_market.json + extras.json) stays available through setDatabase().

import scenario from './data/scenario.json' with { type: 'json' }
import raw from './data/investment_market.json' with { type: 'json' }
import extras from './data/extras.json' with { type: 'json' }
import { CONFIG } from './config.js'

const EMOJI = [
  [/gold/i, '🪙'], [/hydro|renewable|electric/i, '⚡'], [/uranium/i, '⚛️'], [/copper|mining/i, '⛏️'],
  [/oil|gas|energy/i, '⛽'], [/semiconductor|chip/i, '🔌'], [/mobile|phone/i, '📱'],
  [/telecom/i, '📡'], [/aero|airline|plane/i, '✈️'], [/bank/i, '🏦'], [/it services|software/i, '🖥️'],
  [/tech/i, '💻'], [/food|drink/i, '🥤'], [/farm|tractor|agri/i, '🚜'], [/shop|retail/i, '🛒'],
]
const guessEmoji = (text = '') => EMOJI.find(([re]) => re.test(text))?.[1] ?? '📈'

/** Any accepted database format (+ optional overlay) → { years, yearInfo, companies, byTicker, news, events }. */
export function normalizeDatabase(input, overlay = null) {
  return applyOverlay(normalizeBase(input), overlay)
}

function normalizeBase(input) {
  const db = input ?? {}
  const rawCompanies = db.companies ?? db.investments ?? []
  const isIndexed = rawCompanies.some((c) => Array.isArray(c.yearly_growth_percent))
  const base = Number(db.metadata?.start_year ?? db.metadata?.base_year ?? CONFIG.defaultBaseYear)

  // --- companies + returns keyed by calendar year
  const companies = rawCompanies.map((c) => {
    const returns = {}
    if (isIndexed) {
      ;(c.yearly_growth_percent ?? []).forEach((pct, i) => {
        if (typeof pct !== 'number') return
        const mid = c.mid_year_percent?.[i]
        returns[base + i] = { end: 1 + pct / 100, ...(typeof mid === 'number' ? { mid: 1 + mid / 100 } : {}) }
      })
    } else {
      for (const [year, r] of Object.entries(c.returns ?? {})) returns[Number(year)] = { ...r }
    }
    const label = `${c.sector ?? ''} ${c.industry ?? ''} ${c.category ?? ''} ${c.name ?? ''}`
    return {
      ticker: c.ticker,
      name: c.name ?? c.ticker,
      emoji: c.emoji ?? guessEmoji(label),
      logo: typeof c.logo === 'string' ? c.logo : null, // mark in public/assets/companies/<logo>.svg (emoji when null)
      kidText: c.kidText ?? c.description ?? c.sector ?? c.industry ?? '',
      genericName: c.genericName ?? (c.sector ? `a ${String(c.sector).toLowerCase()} company` : c.name),
      delistedAfter: typeof c.delistedAfter === 'number' ? c.delistedAfter : null, // later years: shares are worthless
      sector: c.sector ?? c.category ?? '',
      startPrice: Number(c.startPrice ?? c.initial_price ?? CONFIG.defaultSharePrice),
      returns,
    }
  })

  // --- news
  let news = []
  if (Array.isArray(db.news)) {
    news = db.news.map((n) => ({ year: Number(n.year), text: n.text, tickers: n.tickers ?? [], topic: n.topic }))
  } else if (db.newspaper?.editions) {
    for (const ed of db.newspaper.editions) {
      const year = isIndexed || ed.year < 1000 ? base + Number(ed.year) - 1 : Number(ed.year)
      for (const a of ed.articles ?? []) {
        news.push({
          year,
          text: a.body ? `${a.headline}: ${a.body}` : a.headline,
          tickers: a.related_tickers ?? a.tickers ?? [],
        })
      }
    }
  }

  // --- years: explicit list, else every year that has at least one company return
  const yearInfo = {}
  for (const y of db.years ?? []) yearInfo[Number(y.year)] = { ...y }
  const fromReturns = companies.flatMap((c) => Object.keys(c.returns).map(Number))
  const years = [...new Set([...Object.keys(yearInfo).map(Number), ...fromReturns])].sort((a, b) => a - b)
  for (const y of years) {
    const info = yearInfo[y] ?? {}
    yearInfo[y] = {
      inflation: typeof info.inflation === 'number' ? info.inflation : CONFIG.defaultInflation,
      feedShock: typeof info.feedShock === 'number' ? info.feedShock : 1,
      recap: Array.isArray(info.recap) ? info.recap : null, // null → engine builds one from the returns
      cowPriceShock: typeof info.cowPriceShock === 'number' ? info.cowPriceShock : 1,
      breakingNews: info.breakingNews ?? null, // { title, text } shown mid-year
      farmEvent: info.farmEvent ? { weight: 1, ...info.farmEvent } : null, // scripted mid-year event
    }
  }

  const events = (Array.isArray(db.events) && db.events.length ? db.events : CONFIG.defaultEvents).map((e) => ({
    weight: 1,
    ...e,
  }))

  return { scenario: db.scenario ?? null, years, yearInfo, companies, byTicker: Object.fromEntries(companies.map((c) => [c.ticker, c])), news, events }
}

function applyOverlay(D, ov) {
  if (!ov) return D
  const extra = Object.fromEntries((ov.companies ?? []).map((c) => [c.ticker, c]))
  const companies = D.companies.map((c) => {
    if (!extra[c.ticker]) return c
    const { ticker: _t, returns: _r, ...display } = extra[c.ticker]
    return { ...c, ...display }
  })
  const yearInfo = { ...D.yearInfo }
  for (const y of ov.years ?? []) {
    const cur = yearInfo[Number(y.year)]
    if (!cur) continue // a year the main file doesn't play
    yearInfo[Number(y.year)] = {
      ...cur,
      inflation: typeof y.inflation === 'number' ? y.inflation : cur.inflation,
      feedShock: typeof y.feedShock === 'number' ? y.feedShock : cur.feedShock,
      recap: Array.isArray(y.recap) ? y.recap : cur.recap,
    }
  }
  const news = [
    ...D.news,
    ...(ov.news ?? []).filter((n) => yearInfo[Number(n.year)]).map((n) => ({ year: Number(n.year), text: n.text, tickers: n.tickers ?? [], topic: n.topic })),
  ]
  const events = Array.isArray(ov.events) && ov.events.length ? ov.events.map((e) => ({ weight: 1, ...e })) : D.events
  return { ...D, companies, byTicker: Object.fromEntries(companies.map((c) => [c.ticker, c])), yearInfo, news, events }
}

const EFFECTS = ['bill', 'newCow', 'cash', 'none', 'sick']
const REVEALS_YEAR = /\b(19|20)\d{2}\b/

/** Checks a raw database. Errors break the game; warnings degrade it. → { errors, warnings } */
export function validateDatabase(input, overlay = null) {
  const errors = []
  const warnings = []
  const db = normalizeDatabase(input, overlay)
  for (const c of overlay?.companies ?? []) {
    if (!db.byTicker[c.ticker]) warnings.push(`Overlay mentions unknown ticker ${c.ticker} (ignored).`)
  }
  if (!db.companies.length) errors.push('No companies found (expected "companies" or "investments").')
  if (!db.years.length) errors.push('No years found (no company has any yearly return).')
  const seen = new Set()
  for (const c of db.companies) {
    if (!c.ticker) errors.push(`A company has no ticker (${c.name}).`)
    if (seen.has(c.ticker)) errors.push(`Duplicate ticker ${c.ticker}.`)
    if (c.logo !== null && !/^[a-z0-9-]+$/.test(c.logo)) errors.push(`${c.ticker}: logo must be a file name like "shiny-fruit" (got "${c.logo}").`)
    seen.add(c.ticker)
    for (const [year, r] of Object.entries(c.returns)) {
      if (!(typeof r.end === 'number' && r.end > 0)) errors.push(`${c.ticker} ${year}: return must give a positive multiplier (got ${r.end}).`)
    }
  }
  for (const y of db.years) {
    const n = db.companies.filter((c) => c.returns[y]).length
    if (!db.scenario?.offerAll && n < CONFIG.companiesPerYear) warnings.push(`Year ${y}: only ${n} companies have data (the game offers ${CONFIG.companiesPerYear}).`)
    if (n === 0) errors.push(`Year ${y}: no company can be bought.`)
  }
  for (const n of db.news) {
    if (/\b(19|20)\d{2}\b/.test(n.text ?? '')) errors.push(`News reveals a year (the date must stay hidden): "${n.text}"`)
    for (const t of n.tickers) if (!seen.has(t)) warnings.push(`News mentions unknown ticker ${t}.`)
  }
  for (const r of Object.values(db.yearInfo)) {
    for (const line of r.recap ?? []) if (REVEALS_YEAR.test(line)) errors.push(`Recap reveals a year: "${line}"`)
    const b = r.breakingNews
    if (b && !(b.title && b.text)) errors.push('A breakingNews needs a title and a text.')
    if (b && REVEALS_YEAR.test(`${b.title} ${b.text}`)) errors.push(`Breaking news reveals a year: "${b.title}"`)
    if (r.farmEvent && REVEALS_YEAR.test(r.farmEvent.text ?? '')) errors.push(`Farm event reveals a year: "${r.farmEvent.text}"`)
  }
  const scripted = Object.values(db.yearInfo).map((r) => r.farmEvent).filter(Boolean)
  for (const e of [...db.events, ...scripted]) {
    if (!EFFECTS.includes(e.effect)) errors.push(`Event ${e.id}: unknown effect "${e.effect}" (use ${EFFECTS.join(', ')}).`)
    if ((e.effect === 'bill' || e.effect === 'sick') && !(e.cost > 0)) errors.push(`Event ${e.id}: a ${e.effect} event needs a positive cost.`)
  }
  return { errors, warnings }
}

let active = normalizeDatabase(scenario)

/** The database the engine plays with. */
export const db = () => active

/** Swap the database (tests, simulations, a future "choose a scenario" screen). */
export function setDatabase(input, overlay = null) {
  active = normalizeDatabase(input, overlay)
  return active
}

export { scenario as rawScenario, raw as rawDatabase, extras as rawExtras }
