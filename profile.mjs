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
export function validateProfile(data) {
  const text = (x) => typeof x === 'string' && x.length <= 1000
  const obj = (x) => x && typeof x === 'object' && !Array.isArray(x)
  const ints = (x, n) => Number.isInteger(x) && x >= 0 && x < n
  const list = (x, f) => Array.isArray(x) && x.every(f)
  const map = (x, f) => obj(x) && Object.values(x).every(f)
  const known = (id) => /^(?:[0-9]|10|11)-[0-4]$/.test(id)
  if (data && data.grammar === undefined && data.done && data.days)
    data.grammar = { solved: {}, draft: {}, review: [], last: 0 }
  const gram = data?.grammar
  if (
    !obj(data) ||
    Object.keys(gram || {}).some((k) => !['review', 'solved', 'last', 'draft'].includes(k)) ||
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
    !list(data.done, (i) => ints(i, 20)) ||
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
