const menuDrawings = [
  'M3 10 12 3l9 7v10H3Z M9 20v-7h6v7',
  'M3 12h3l3-8 5 16 3-8h4',
  'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  'M2 9l10-5 10 5-10 5Z M6 11v6q6 5 12 0v-6 M22 9v7',
  'M6 3h14v18H6z M3 7h5M3 12h5M3 17h5M11 8h5M11 12h4',
]
function menuIcon(i) {
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${menuDrawings[i]}"/></svg>`
}
function quickFive() {
  const words = poolWords()
  const dueNow = dueWords().filter((w) => all.includes(w))
  const pairs = [...new Map([...mix(dueNow), ...mix(words)].map((p) => [p[0], p])).values()]
  const known = tasks.filter((t) => g.solved[t.id])
  const grammar = mix(dueRules().length ? dueRules() : known).slice(0, 2)
  const items = grammar.map((t) => ({
    ...t,
    lesson: t.i,
    kind: 'rule',
    options: t.options.length > 1 ? t.options : null,
    variants: alternativeAnswers[t.id],
  }))
  for (let i = 0; items.length < 5; i++) {
    const pair = pairs[i % pairs.length]
    const type = i % 2 === 0 ? 'hear' : 'listen'
    if (i >= pairs.length) {
      items.push(soundTest()[0])
      continue
    }
    items.push(listening(pair, type, words))
  }
  return mix(items)
}
function saveRun() {
  try {
    const value = { ...run, pos: run.pos + (run.lock ? 1 : 0) }
    if (value.pos < value.items.length) localStorage.setItem(key + '-round', JSON.stringify(value))
    else localStorage.removeItem(key + '-round')
  } catch {}
}
function unfinished() {
  try {
    const value = JSON.parse(localStorage.getItem(key + '-round'))
    return value?.mode === 'quick' && value.items?.length === 5 && value.pos >= 0 && value.pos < 5
      ? value
      : null
  } catch {
    return null
  }
}
function startQuick() {
  run = unfinished()
  if (!run) return drill('quick')
  drillStep()
}
function quickLink() {
  const last = unfinished()
  return `<button class="quickRound" onclick="startQuick()"><span class="roundMark">5</span><span class="expand"><b>${last ? 'Resume Quick Five' : 'Quick Five'}</b><small>${last ? last.pos + ' of 5 answered on this device' : 'A short mix from your studies'}</small></span><span aria-hidden="true">→</span></button>`
}
