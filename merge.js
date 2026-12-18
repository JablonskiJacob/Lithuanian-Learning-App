// Pairing secrets stay in a separate device-local storage entry, never in backups.
const syncSlot = key + '-pair-v1'
const deviceSlot = key + '-device'
const own = (x, k) => Object.prototype.hasOwnProperty.call(x, k)
const identical = (x, y) => JSON.stringify(x) === JSON.stringify(y)
const copy = (x) => JSON.parse(JSON.stringify(x))
const union = (a, b) => [...new Set([...a, ...b])]
const keys = (a, b) => union(Object.keys(a), Object.keys(b))
function validHistory(m) {
  const dict = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const timestamp = (v) => typeof v === 'string' && /^\d{13}:[a-f0-9]{16}$/.test(v)
  return (
    dict(m) &&
    dict(m.xp) &&
    dict(m.edits) &&
    Object.values(m.edits).every(timestamp) &&
    Object.values(m.xp).every(
      (day) =>
        dict(day) &&
        Object.entries(day).every(
          ([k, v]) => /^(shared|[a-f0-9]{16})$/.test(k) && Number.isSafeInteger(v) && v >= 0 && v < 1e8,
        ),
    )
  )
}
function randomId(n = 8) {
  return Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('')
}
function deviceId() {
  let id = localStorage.getItem(deviceSlot)
  if (!id) {
    id = randomId()
    localStorage.setItem(deviceSlot, id)
  }
  return id
}
function initialHistory(s) {
  return {
    edits: {},
    xp: Object.fromEntries(Object.entries(s.days).map(([day, n]) => [day, { shared: n }])),
  }
}
function editable(s) {
  return {
    goal: s.goal,
    last: s.grammar.last,
    ...Object.fromEntries(Object.entries(s.grammar.draft).map(([k, v]) => ['draft:' + k, v])),
    ...Object.fromEntries(s.custom.map((p) => ['phrase:' + normalize(p[0]), p])),
    ...Object.fromEntries(s.miss.map((w) => ['miss:' + w, true])),
    ...Object.fromEntries(s.grammar.review.map((id) => ['review:' + id, true])),
    ...Object.fromEntries(Object.entries(s.cards || {}).map(([k, c]) => ['card:' + k, c])),
    ...Object.fromEntries(Object.entries(s.activity || {}).map(([k, v]) => ['action:' + k, v])),
  }
}
let savedVersion = copy(state)
function recordChanges(s, prev, device) {
  const meta = (s.history ??= initialHistory(prev))
  const before = editable(prev),
    after = editable(s)
  const stamp = Date.now() + ':' + device
  for (const k of keys(before, after)) {
    if (!identical(before[k], after[k])) meta.edits[k] = stamp
  }
  for (const [day, n] of Object.entries(s.days)) {
    const diff = n - (prev.days[day] || 0)
    if (diff > 0) {
      const xp = (meta.xp[day] ??= {})
      xp[device] = (xp[device] || 0) + diff
    }
  }
}
function latest(a, b) {
  return a > b ? a : b
}
function mergeProgress(a, b) {
  // The same pre-pairing backup may exist on both devices. Count that shared baseline once.
  const left = a.history || initialHistory(a),
    right = b.history || initialHistory(b)
  const out = copy(a),
    edits = {},
    xp = {}
  for (const day of keys(left.xp, right.xp)) {
    const x = left.xp[day] || {},
      y = right.xp[day] || {}
    xp[day] = Object.fromEntries(keys(x, y).map((k) => [k, Math.max(x[k] || 0, y[k] || 0)]))
    out.days[day] = Object.values(xp[day]).reduce((sum, v) => sum + v, 0)
  }
  const x = editable(a),
    y = editable(b)
  const take = (k) => {
    const l = left.edits[k] || '',
      r = right.edits[k] || ''
    if (l || r) edits[k] = latest(l, r)
    if (l !== r) return l > r ? x[k] : y[k]
    if (!own(y, k)) return x[k]
    if (!own(x, k)) return y[k]
    if (k.startsWith('card:') && x[k].last !== y[k].last) return x[k].last > y[k].last ? x[k] : y[k]
    return JSON.stringify(x[k]) >= JSON.stringify(y[k]) ? x[k] : y[k]
  }
  out.history = { edits, xp }
  out.done = union(a.done, b.done).sort((i, j) => i - j)
  out.grammar.solved = { ...a.grammar.solved, ...b.grammar.solved }
  out.wins = { ...a.wins, ...b.wins }
  out.tests = Object.fromEntries(
    keys(a.tests, b.tests).map((k) => [k, Math.max(a.tests[k] || 0, b.tests[k] || 0)]),
  )
  out.goal = take('goal')
  out.grammar.last = take('last')
  out.custom = []
  out.miss = []
  out.grammar.review = []
  out.grammar.draft = {}
  out.cards = {}
  out.activity = {}
  for (const k of union(keys(x, y), keys(left.edits, right.edits)).sort()) {
    const v = take(k)
    if (v === undefined) continue
    const name = k.slice(k.indexOf(':') + 1)
    if (k.startsWith('phrase:')) out.custom.push(v)
    if (k.startsWith('miss:')) out.miss.push(name)
    if (k.startsWith('review:')) out.grammar.review.push(name)
    if (k.startsWith('draft:')) out.grammar.draft[name] = v
    if (k.startsWith('card:')) out.cards[name] = v
    if (k.startsWith('action:')) out.activity[name] = v
  }
  const notes = union(
    a.notes.map((n) => JSON.stringify(n)),
    b.notes.map((n) => JSON.stringify(n)),
  ).map((s) => JSON.parse(s))
  out.notes = notes
    .sort(
      (l, r) =>
        (r.at || Date.parse(r.day) || 0) - (l.at || Date.parse(l.day) || 0) ||
        JSON.stringify(l).localeCompare(JSON.stringify(r)),
    )
    .slice(0, 200)
  return validBackup(out)
}
function acceptProgress(data) {
  const other = validBackup(data)
  const merged = mergeProgress(state, other)
  if (identical(merged, state)) return
  if (!syncSession.protected) {
    localStorage.setItem(key + '-before-sync', JSON.stringify(state))
    syncSession.protected = true
  }
  localStorage.setItem(key, JSON.stringify(merged))
  Object.assign(g, merged.grammar)
  Object.assign(state, merged, { grammar: g })
  savedVersion = copy(state)
  header()
  if (!q && !document.querySelector('dialog[open]') && !main.querySelector('input:focus')) {
    if (main.querySelector('.hero') && page === 0) dashboard()
    else if (main.querySelector('.week')) notebook()
  }
}
