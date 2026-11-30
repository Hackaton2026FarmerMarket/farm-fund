#!/usr/bin/env node
// Knowledge-base sync + ownership engine. Zero dependencies. Docs: docs/kb-maintenance.md
//
//   node scripts/kb/kb.mjs own       Claude PreToolUse hook: blocks edits to files another role owns
//   node scripts/kb/kb.mjs track     Claude PostToolUse hook: records code edits -> docs to update
//   node scripts/kb/kb.mjs guard     Claude Stop hook: blocks once if docs are still pending
//   node scripts/kb/kb.mjs session   Claude SessionStart hook: role, brief, inbox, KB drift
//   node scripts/kb/kb.mjs status    Human CLI (npm run kb:status): module status board + inboxes
//   node scripts/kb/kb.mjs check     Human CLI (npm run kb:check): stale docs vs git history
//   node scripts/kb/kb.mjs check --staged [--strict]   pre-commit: ownership (blocking) + docs (reminder)

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const ROOT =
  process.env.CLAUDE_PROJECT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const MAP_FILE = path.join(ROOT, 'docs/kb-map.json')
const OWNERSHIP_FILE = path.join(ROOT, 'docs/ownership.json')
const PENDING_FILE = path.join(ROOT, '.claude/.kb-pending.json')
const inboxOf = (role) => `docs/requests/${role}.md`

// ---------- helpers ----------

const readJSON = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch {
    return fallback
  }
}

const readStdin = () => {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8') || '{}')
  } catch {
    return {}
  }
}

const safeRead = (rel) => {
  try {
    return fs.readFileSync(path.join(ROOT, rel), 'utf8')
  } catch {
    return ''
  }
}

const git = (...args) => {
  try {
    // trimEnd only: `git status --porcelain` lines start with a significant space
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trimEnd()
  } catch {
    return ''
  }
}

const loadMap = () => readJSON(MAP_FILE, { ignore: [], docPaths: ['docs/', 'CLAUDE.md'], rules: [] })
const loadRoles = () => readJSON(OWNERSHIP_FILE, { roles: {} }).roles
const loadPending = () => readJSON(PENDING_FILE, [])
const savePending = (items) => {
  fs.mkdirSync(path.dirname(PENDING_FILE), { recursive: true })
  fs.writeFileSync(PENDING_FILE, JSON.stringify(items, null, 2))
}

const toRel = (file) => path.relative(ROOT, path.resolve(ROOT, file)).split(path.sep).join('/')
const matches = (rel, prefix) => rel === prefix || rel.startsWith(prefix)
const startsWithAny = (rel, prefixes) => prefixes.some((p) => matches(rel, p))
const isIgnored = (rel, map) => rel.startsWith('..') || startsWithAny(rel, map.ignore)
const isDoc = (rel, map) => startsWithAny(rel, map.docPaths) && !rel.endsWith('.json')
const lastCommitTime = (p) => Number(git('log', '-1', '--format=%ct', '--', p)) || 0

/** Docs that must be reviewed when `rel` changes. Longest matching prefix wins. */
export function docsFor(rel, map = loadMap()) {
  let best = -1
  let docs = []
  for (const rule of map.rules) {
    for (const prefix of rule.match) {
      if (!matches(rel, prefix)) continue
      if (prefix.length > best) {
        best = prefix.length
        docs = [...rule.docs]
      } else if (prefix.length === best) {
        docs.push(...rule.docs)
      }
    }
  }
  return [...new Set(docs)]
}

// ---------- ownership ----------

/** Role key owning `rel` (longest prefix), or null when the path is shared. */
export function ownerOf(rel, roles = loadRoles()) {
  let best = -1
  let owner = null
  for (const [key, role] of Object.entries(roles)) {
    for (const prefix of role.owns) {
      if (matches(rel, prefix) && prefix.length > best) {
        best = prefix.length
        owner = key
      }
    }
  }
  return owner
}

/** Role of the current git branch, or null (main / unknown branch = integration, nothing enforced). */
export function currentRole(roles = loadRoles()) {
  const branch = process.env.KB_BRANCH || git('branch', '--show-current')
  const entry = Object.entries(roles).find(([, r]) => r.branch === branch)
  return entry ? entry[0] : null
}

/** A doc owned by someone else becomes a request in their inbox. */
function routeDoc(doc, role, roles) {
  if (!doc || !role) return doc
  const owner = ownerOf(doc, roles)
  return owner && owner !== role ? inboxOf(owner) : doc
}

const openRequests = (role) =>
  safeRead(inboxOf(role))
    .split('\n')
    .filter((l) => l.trim().startsWith('- [ ]'))
    .map((l) => l.trim())

// ---------- structural changes ----------

/** File lives in a folder the architecture doc / CLAUDE.md don't mention. */
function structuralDocs(rel) {
  if (!rel.startsWith('src/')) return []
  const out = []
  const dir = path.posix.dirname(rel) + '/'
  const top = rel.split('/').slice(0, 2).join('/') + '/' // e.g. src/screens/
  if (dir !== 'src/' && !safeRead('docs/architecture.md').includes(dir)) out.push('docs/architecture.md')
  if (top !== rel + '/' && !safeRead('CLAUDE.md').includes(top)) out.push('CLAUDE.md')
  return out
}

// ---------- modes ----------

function own() {
  const input = readStdin()
  const file = input.tool_input?.file_path || input.tool_input?.notebook_path
  if (!file) return
  const rel = toRel(file)
  if (isIgnored(rel, loadMap())) return
  const roles = loadRoles()
  const role = currentRole(roles)
  if (!role) return
  const owner = ownerOf(rel, roles)
  if (!owner || owner === role) return
  const o = roles[owner]
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'deny',
        permissionDecisionReason: `🔒 ${rel} belongs to ${o.label} (branch ${o.branch}). You are ${roles[role].label} on branch ${roles[role].branch}. Don't edit it: append a request to ${inboxOf(owner)} as "- [ ] from ${roles[role].label}: <what you need and why> (YYYY-MM-DD)" and continue with your own files. If the user explicitly wants this edit, they can switch to main.`,
      },
    }),
  )
}

function track() {
  const input = readStdin()
  const file = input.tool_input?.file_path || input.tool_input?.notebook_path
  if (!file) return
  const map = loadMap()
  const rel = toRel(file)
  if (isIgnored(rel, map)) return

  let pending = loadPending()

  // Editing a doc resolves every pending entry pointing at it.
  if (isDoc(rel, map)) {
    const before = pending.length
    pending = pending.filter((p) => p.doc !== rel)
    if (pending.length !== before) savePending(pending)
    return
  }

  const roles = loadRoles()
  const role = currentRole(roles)
  const docs = [...new Set([...docsFor(rel, map), ...structuralDocs(rel)].map((d) => routeDoc(d, role, roles)))]
  const added = []
  const targets = docs.length ? docs : [null] // null = unmapped file
  for (const doc of targets) {
    if (pending.some((p) => p.file === rel && p.doc === doc)) continue
    pending.push({ file: rel, doc, at: new Date().toISOString() })
    added.push(doc)
  }
  if (!added.length) return
  savePending(pending)

  const lines = added.map((d) => {
    if (!d) return `  • (no doc covers ${rel}) → add a rule to docs/kb-map.json and document it (new module? copy docs/modules/_template.md)`
    if (d.startsWith('docs/requests/')) return `  • ${d} (that doc belongs to another role: add a "- [ ]" request describing what changed)`
    return `  • ${d}`
  })
  emit('PostToolUse', `📚 KB sync: you changed ${rel}. Before you finish, update:\n${lines.join('\n')}\nKeep changes surgical (Status, Contract, Rules, Last updated). Log it in docs/changelog.md.`)
}

function guard() {
  const input = readStdin()
  const roles = loadRoles()
  const role = currentRole(roles)
  // Precise list from tracked Edit/Write calls + safety net from git: uncommitted code whose doc
  // is untouched (catches Bash-written files and teammates' IDE edits).
  const pending = [...loadPending()]
  for (const u of staleReport().uncommitted) {
    const doc = routeDoc(u.doc, role, roles)
    if (doc && doc.startsWith('docs/requests/')) continue // can't verify inbox requests from git alone
    if (!pending.some((p) => p.file === u.file && p.doc === doc)) pending.push({ ...u, doc })
  }
  if (!pending.length) return
  if (input.stop_hook_active) {
    // Already blocked once this turn: don't loop. `npm run kb:check` / /kb-sync catch real drift later.
    savePending([])
    return
  }
  const byDoc = new Map()
  for (const p of pending) {
    const key = p.doc ?? '(unmapped: add a rule to docs/kb-map.json)'
    byDoc.set(key, [...(byDoc.get(key) || []), p.file])
  }
  const list = [...byDoc].map(([doc, files]) => `- ${doc}  ← ${[...new Set(files)].join(', ')}`).join('\n')
  process.stdout.write(
    JSON.stringify({
      decision: 'block',
      reason: `📚 The knowledge base is out of sync with your code changes:\n${list}\n\nUpdate those docs to match the code (Status, Contract, Rules, "Last updated"); for docs/requests/* add a "- [ ]" request to that owner instead. Add one line to docs/changelog.md. Update CLAUDE.md only if commands, structure or golden rules changed. If a listed doc genuinely needs no change, say so in one sentence and finish.`,
    }),
  )
}

function staleReport() {
  const map = loadMap()
  const docTargets = new Map() // doc -> Set(code prefixes)
  for (const rule of map.rules) {
    for (const doc of rule.docs) {
      const set = docTargets.get(doc) || new Set()
      rule.match.forEach((m) => set.add(m))
      docTargets.set(doc, set)
    }
  }
  // A file only counts for the docs its MOST SPECIFIC rule names (so a catch-all like
  // `src/` → architecture.md doesn't go stale every time any source file changes).
  const tracked = git('ls-files').split('\n').filter((f) => f && !isIgnored(f, map) && !isDoc(f, map))
  const times = new Map()
  const timeOf = (f) => (times.has(f) ? times.get(f) : times.set(f, lastCommitTime(f)).get(f))
  const stale = []
  for (const [doc, prefixes] of docTargets) {
    const docTime = lastCommitTime(doc)
    const codeTime = Math.max(0, ...tracked.filter((f) => docsFor(f, map).includes(doc)).map(timeOf))
    if (codeTime > docTime) stale.push({ doc, prefixes: [...prefixes] })
  }
  // Uncommitted code changes whose doc isn't also modified.
  const dirty = git('status', '--porcelain', '-uall')
    .split('\n')
    .filter(Boolean)
    .map((l) => l.slice(3).replace(/^"|"$/g, '').split(' -> ').pop())
  const dirtyDocs = new Set(dirty.filter((f) => isDoc(f, map)))
  const uncommitted = []
  for (const f of dirty) {
    if (isIgnored(f, map) || isDoc(f, map) || f.endsWith('/')) continue
    const docs = docsFor(f, map)
    if (!docs.length) uncommitted.push({ file: f, doc: null })
    for (const d of docs) if (!dirtyDocs.has(d)) uncommitted.push({ file: f, doc: d })
  }
  return { stale, uncommitted }
}

function session() {
  const roles = loadRoles()
  const role = currentRole(roles)
  const pending = loadPending()
  const { stale, uncommitted } = staleReport()
  const out = ['📚 Farm Fund KB: CLAUDE.md is the entry point; docs/README.md indexes every doc. Read a module doc before editing its code.']
  if (role) {
    const r = roles[role]
    out.push(`👤 Branch ${r.branch} → you are ${r.label}. Your brief: ${r.brief} (or type /job). You own: ${r.owns.join(', ')}. Files owned by other roles are blocked; ask them via docs/requests/<role>.md. Unlisted files are shared: keep edits minimal.`)
    const inbox = openRequests(role)
    if (inbox.length) out.push(`📬 ${inbox.length} open request(s) for you in ${inboxOf(role)}:\n${inbox.join('\n')}`)
  } else {
    out.push(`👤 Branch "${git('branch', '--show-current') || '?'}" has no role (integration mode: nothing is blocked). Role branches: ${Object.values(roles).map((r) => `${r.branch} (${r.label})`).join(', ')}.`)
  }
  if (pending.length) out.push(`Pending doc updates from a previous session: ${[...new Set(pending.map((p) => p.doc ?? p.file))].join(', ')}`)
  if (stale.length) out.push(`Docs older than their code in git: ${stale.map((s) => s.doc).join(', ')}. Offer to run /kb-sync (only for docs this role owns or shared docs).`)
  if (uncommitted.length) out.push(`Uncommitted code changes without matching doc changes: ${[...new Set(uncommitted.map((u) => u.doc ?? `${u.file} (unmapped)`))].join(', ')}`)
  process.stdout.write(out.join('\n') + '\n')
}

function status() {
  const roles = loadRoles()
  const map = loadMap()
  const docs = [...new Set(map.rules.flatMap((r) => r.docs).concat(Object.values(roles).map((r) => r.brief)))]
    .filter((d) => d.endsWith('.md') && d !== 'CLAUDE.md')
    .sort()
  console.log('📋 Status board (from each doc\'s **Status:** line)\n')
  for (const doc of docs) {
    const line = safeRead(doc).split('\n').find((l) => l.startsWith('**Status:**'))
    if (!line) continue
    const owner = ownerOf(doc, roles)
    const statusText = line.replace('**Status:**', '').split('·')[0].trim()
    console.log(`  ${(owner ? roles[owner].label : 'shared').padEnd(10)} ${doc.padEnd(30)} ${statusText}`)
  }
  console.log('\n📬 Open requests')
  for (const [key, r] of Object.entries(roles)) {
    const open = openRequests(key)
    console.log(`  ${r.label.padEnd(10)} ${open.length ? `${open.length} open → ${inboxOf(key)}` : '—'}`)
  }
}

function check(args) {
  const map = loadMap()
  const strict = args.includes('--strict')
  if (args.includes('--staged')) {
    const roles = loadRoles()
    const role = currentRole(roles)
    const staged = git('diff', '--cached', '--name-only').split('\n').filter(Boolean)

    // 1. Ownership (blocking): on a role branch, never commit another role's files.
    if (role) {
      const foreign = staged
        .filter((f) => !isIgnored(f, map))
        .map((f) => [f, ownerOf(f, roles)])
        .filter(([, o]) => o && o !== role)
      if (foreign.length) {
        console.log(`🔒 Commit refused: you are ${roles[role].label} (branch ${roles[role].branch}) but these files belong to someone else:`)
        for (const [f, o] of foreign) console.log(`  ${f} → ${roles[o].label} (branch ${roles[o].branch})`)
        console.log(`   Unstage them (git restore --staged <file>) and add a request to docs/requests/<role>.md instead.`)
        console.log('   Really intended (agreed with the owner)? git commit --no-verify')
        process.exit(1)
      }
    }

    // 2. Docs (reminder only).
    const stagedSet = new Set(staged)
    const missing = []
    for (const f of staged) {
      if (isIgnored(f, map) || isDoc(f, map)) continue
      const docs = docsFor(f, map).map((d) => routeDoc(d, role, roles))
      if (!docs.length) missing.push(`  ${f} → no doc covers it (add a rule to docs/kb-map.json)`)
      for (const d of docs) if (!stagedSet.has(d)) missing.push(`  ${f} → ${d}`)
    }
    if (!missing.length) return console.log('📚 KB check: docs staged alongside code ✔')
    console.log(`📚 KB check: these code changes have no matching doc change in this commit:\n${[...new Set(missing)].join('\n')}`)
    console.log('   Fix: update the docs, or run Claude Code and type /kb-sync. (Commit continues: this is a reminder.)')
    if (strict) process.exit(1)
    return
  }
  const { stale, uncommitted } = staleReport()
  if (!stale.length && !uncommitted.length) return console.log('📚 KB check: all docs are in sync with the code ✔')
  if (stale.length) {
    console.log('📚 Docs whose code changed in a LATER commit than the doc itself:')
    for (const s of stale) console.log(`  ${s.doc}  (code: ${s.prefixes.join(', ')})`)
  }
  if (uncommitted.length) {
    console.log('📚 Uncommitted code changes without a matching doc change:')
    for (const u of uncommitted) console.log(`  ${u.file} → ${u.doc ?? 'no doc (add a rule to docs/kb-map.json)'}`)
  }
  console.log('Fix: update those docs, or open Claude Code and type /kb-sync')
  if (strict) process.exit(1)
}

function emit(hookEventName, additionalContext) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName, additionalContext } }))
}

// ---------- main ----------

const [mode, ...args] = process.argv.slice(2)
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
if (isMain) {
  const modes = { own, track, guard, session, status, check: () => check(args) }
  try {
    if (modes[mode]) modes[mode]()
    else console.log('usage: kb.mjs own|track|guard|session|status|check [--staged] [--strict]')
  } catch (err) {
    // A KB helper must never break the coding session or a commit.
    console.error(`kb.mjs ${mode}: ${err.message}`)
  }
}
