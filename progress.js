const today = () => {
  const d = new Date()
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
}
const deck = () => [...all, ...state.custom]
const uid = (w) => 'v:' + w
const intervals = [1, 3, 7, 14, 30, 60]
state.cards ??= {}
state.notes ??= []
state.activity ??= {}
state.wins ??= {}
state.tests ??= {}
state.goal ??= 20
function save() {
  try {
    const prev = localStorage.getItem(key),
      stamp = String(today())
    if (prev && localStorage.getItem(key + '-stamp') !== stamp) {
      localStorage.setItem(key + '-snapshot', prev)
      localStorage.setItem(key + '-stamp', stamp)
    }
    recordChanges(state, savedVersion, deviceId())
    localStorage.setItem(key, JSON.stringify(state))
    savedVersion = copy(state)
    scheduleSync()
    return true
  } catch {
    toast('Browser storage unavailable. Export a backup from Notebook before closing.')
    return false
  }
}
function revisit(id, ok) {
  const old = state.cards[id],
    now = today()
  if (ok && old?.last === now) return
  const level = ok ? Math.min((old?.level ?? -1) + 1, intervals.length - 1) : -1
  state.cards[id] = { level, last: now, due: now + (intervals[level] || 1) }
}
for (const i of state.done)
  for (const [w] of lessons[i].words)
    state.cards[uid(w)] ??= { level: 0, last: today() - 1, due: today() }
for (const id of Object.keys(g.solved))
  state.cards['g:' + id] ??= { level: 0, last: today() - 1, due: today() }
const due = (id) => state.cards[id]?.due <= today()
const dueWords = () =>
  deck()
    .filter(([w]) => due(uid(w)))
    .sort((a, b) => state.cards[uid(a[0])].due - state.cards[uid(b[0])].due)
const dueRules = () => tasks.filter((t) => due('g:' + t.id))
function logMiss(kind, question, guess, answer, why, lesson = -1) {
  state.notes.unshift({ kind, question, guess, answer, why, lesson, at: Date.now(), day: date() })
  state.notes.length = Math.min(200, state.notes.length)
}
function earn(area, points = 2) {
  state.days[date()] = (state.days[date()] || 0) + points
  state.activity[area] = today()
  save()
  header()
}
function validBackup(data) {
  const text = (x) => typeof x === 'string' && x.length <= 1000
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const ints = (x, n) => Number.isInteger(x) && x >= 0 && x < n
  const list = (x, f) => Array.isArray(x) && x.every(f)
  const map = (x, f) => obj(x) && Object.values(x).every(f)
  const known = (id) => tasks.some((t) => t.id === id)
  if (data && data.grammar === undefined && data.done && data.days)
    data.grammar = { solved: {}, draft: {}, review: [], last: 0 }
  const gram = data?.grammar
  if (
    !obj(data) ||
    (data.history !== undefined && !validHistory(data.history)) ||
    Object.keys(data).some(
      (k) =>
        ![
          'done',
          'custom',
          'miss',
          'days',
          'grammar',
          'cards',
          'notes',
          'activity',
          'wins',
          'tests',
          'goal',
          'history',
        ].includes(k),
    ) ||
    !list(data.done, (i) => ints(i, lessons.length)) ||
    !list(data.custom, (p) => p?.length === 2 && list(p, text)) ||
    !list(data.miss, text) ||
    !map(data.days, (n) => ints(n, 1e8)) ||
    !obj(gram) ||
    !ints(gram.last, 12) ||
    !map(gram.solved, (x) => x === true) ||
    !Object.keys(gram.solved).every(known) ||
    !list(gram.review, known) ||
    !map(gram.draft, text) ||
    !map(
      data.cards || {},
      (c) =>
        obj(c) &&
        ints(c.level + 1, 7) &&
        Number.isInteger(c.level) &&
        Number.isInteger(c.last) &&
        Number.isInteger(c.due),
    ) ||
    !list(
      data.notes || [],
      (n) =>
        obj(n) &&
        [n.kind, n.question, n.guess, n.answer, n.why, n.day].every(text) &&
        ints(n.lesson + 1, 13) &&
        Number.isInteger(n.lesson),
    ) ||
    !map(data.activity || {}, Number.isInteger) ||
    !map(data.wins || {}, (x) => x === true) ||
    !map(data.tests || {}, (v) => ints(v, 101)) ||
    ![10, 20, 30, 50].includes(data.goal ?? 20)
  )
    throw Error('Invalid backup')
  return data
}
function downloadProgress() {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ labas: 2, data: state })], { type: 'application/json' }),
  )
  a.download = 'Labas-' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
async function restore(file, slot) {
  try {
    if (!file && !slot) return
    if (file?.size > 3000000) throw Error()
    const json = JSON.parse(slot ? localStorage.getItem(key + slot) : await file.text())
    const data = validBackup(slot ? json : json.labas === 2 ? json.data : null)
    if (
      !confirm(
        'Restore ' +
          data.done.length +
          ' vocabulary lessons and ' +
          Object.keys(data.grammar.solved).length +
          ' grammar answers? Your current progress will be saved as an undo copy. This device will be unlinked to prevent automatic merging.',
      )
    )
      return
    localStorage.setItem(key + '-undo', JSON.stringify(state))
    localStorage.setItem(key, JSON.stringify(data))
    stopSync()
    localStorage.removeItem(syncSlot)
    localStorage.removeItem(key + '-round')
    location.reload()
  } catch {
    toast('Could not restore this copy. Check the file and browser storage.')
  }
}
function notebook() {
  let snap = false,
    undo = false
  try {
    snap = !!localStorage.getItem(key + '-snapshot')
    undo = !!localStorage.getItem(key + '-undo')
  } catch {}
  wrap(`<div class="label">Your learning history</div><h1>Notebook</h1><p>Review recent corrections or save your progress for another device.</p>
 <div class="pairGrid">${syncPanel()}${installGuide()}</div><div class="study"><section><div class="card"><h2>Practice history</h2><div class="week">${[6, 5, 4, 3, 2, 1, 0].map((i) => `<div><b>${state.days[date(i)] || 0}</b><div class="stem" style="height:${5 + Math.min(80, ((state.days[date(i)] || 0) * 70) / state.goal)}px"></div>${date(i).slice(0, 3)}</div>`).join('')}</div><small>XP per day · last seven days</small></div>
 <h2>My corrections</h2>${state.notes.length ? state.notes.map((n) => `<div class="card correction"><div class="label">${esc(n.kind)} · ${esc(n.day)}</div><h3>${esc(n.question)}</h3><del>${esc(n.guess)}</del> → <strong>${esc(n.answer)}</strong><p>${esc(n.why)}</p>${n.lesson >= 0 ? `<button class="badge" onclick="openGrammar(${n.lesson})">Read lesson →</button>` : ''}</div>`).join('') : '<p>When you make a mistake, your answer, the correction and a study note will appear here.</p>'}</section>
 <aside><section class="card"><h3>Daily XP goal</h3><div class="chips">${[10, 20, 30, 50].map((x) => `<button aria-pressed="${x === state.goal}" onclick="state.goal=${x};save();notebook()">${x}</button>`).join('')}</div><small>${Object.values(state.cards).filter((c) => c.level >= 2).length} items at a week or longer between reviews.</small></section>
 <section class="card word"><h3>Progress backups</h3><p>Progress lives in this browser. Export before changing browsers, moving the app or clearing site data.</p>
 <button class="primary" onclick="downloadProgress()">Export progress ↓</button><button class="back" onclick="document.getElementById('backup').click()">Import a backup</button><input hidden type="file" id="backup" accept=".json" onchange="restore(this.files[0]);this.value=''">
 <small>The first save each day keeps a local copy of the previous session. Clearing browser storage removes both.</small>
 ${snap ? '<button class="back" onclick="restore(null,\x27-snapshot\x27)">Restore previous snapshot</button>' : ''}${undo ? '<button class="back" onclick="restore(null,\x27-undo\x27)">Undo last restore</button>' : ''}</section></aside></div>`)
  mountSync()
}
