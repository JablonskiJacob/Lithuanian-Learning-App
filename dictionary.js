const nounPatterns = {
  as: 'as o ui ą u e e|ai ų ams us ais uose ai',
  a: 'a os ai ą a oje a|os ų oms as omis ose os',
  ė: 'ė ės ei ę e ėje e|ės ių ėms es ėmis ėse ės',
}
const models = [
  ['Knyga', 'Skaitau knygą.'],
  ['Daina', 'Klausau dainos.'],
  ['Mama', 'Duodu mamai knygą.'],
  ['Duona', 'Noriu duonos.'],
  ['Šeima', 'Mano šeima čia.'],
  ['Jūra', 'Plaukiu jūroje.'],
  ['Kava', 'Noriu kavos.'],
  ['Arbata', 'Norėčiau arbatos.'],
  ['Sriuba', 'Valgau sriubą.'],
  ['Komanda', 'Man patinka komanda.'],
  ['Kaina', 'Kokia kaina?'],
  ['Upė', 'Matau upę.'],
  ['Saulė', 'Šviečia saulė.'],
  ['Katė', 'Matau katę.'],
  ['Draugė', 'Einu su drauge.'],
  ['Dainininkė', 'Klausau dainininkės.'],
  ['Stalas', 'Knyga ant stalo.'],
  ['Langas', 'Atidarau langą.'],
  ['Namas', 'Gyvenu name.'],
  ['Miestas', 'Dirbu mieste.'],
  ['Draugas', 'Einu su draugu.'],
  ['Vaikas', 'Vaikas skaito.'],
  ['Miškas', 'Einu į mišką.'],
  ['Ežeras', 'Matau ežerą.'],
  ['Koncertas', 'Einu į koncertą.'],
  ['Bilietas', 'Turiu bilietą.'],
  ['Stadionas', 'Einu į stadioną.'],
  ['Autobusas', 'Važiuoju autobusu.'],
]
const paradigms = models.map(([word, example]) => {
  const type = word.endsWith('as') ? 'as' : word.slice(-1),
    stem = word.slice(0, -type.length).toLowerCase()
  const forms = nounPatterns[type].split('|').map((line) => line.split(' ').map((e) => stem + e))
  if (word === 'Katė') forms[1][1] = 'kačių'

  return { word, example, forms, gender: type === 'as' ? 'Masculine' : 'Feminine' }
})
const latin = (x) =>
  normalize(x)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
function lookup(w) {
  return paradigms.find((x) => x.forms.flat().includes(normalize(w)))
}
function wordForms(word) {
  const noun = paradigms.find((x) => x.word === word)
  const v = conjugations.find((x) => normalize(word) === x[0])
  if (v)
    return `<table><tr><th>Who</th><th>Present</th><th>Past</th><th>Future</th></tr>${[
      'aš',
      'tu',
      'jis / ji',
      'mes',
      'jūs',
      'jie / jos',
    ]
      .map(
        (p, i) =>
          `<tr><td>${p}</td>${v
            .slice(2)
            .map((l) => '<td>' + l.split(' ')[i] + '</td>')
            .join('')}</tr>`,
      )
      .join(
        '',
      )}</table><button class="badge" onclick="document.getElementById('dictionary').close();page=3;header();verbLab(${conjugations.indexOf(v)})">Verb studio →</button>`
  if (!noun) return ''
  return `<h3>${noun.gender} noun</h3><p lang="lt">${noun.example}</p><table><tr><th>Case</th><th>Singular</th><th>Plural</th></tr>${roles.map(([name], i) => `<tr><td>${name}</td><td>${noun.forms[0][i]}</td><td>${noun.forms[1][i]}</td></tr>`).join('')}</table><small>Some plural forms and direct address are uncommon for objects and materials.</small>`
}
function wordInfo(i) {
  const [w, e] = deck()[i],
    item = state.cards[uid(w)]
  const source = lessons.find((l) => l.words.some((pair) => pair[0] === w))
  const box = document.getElementById('dictionary')
  box.innerHTML = `<button class="back" onclick="this.parentNode.close()">✕ Close</button><div class="label">${source?.title || 'Personal phrase'}</div><div class="row entry"><h2 class="expand">${esc(w)}</h2>${sound(w)}</div><p>${esc(e)} · ${item ? (item.due <= today() ? 'Due now' : 'Review in ' + (item.due - today()) + 'd') : 'New'}</p>${wordForms(w)}
 ${
   source
     ? '<h3>From the same lesson</h3><div class="chips">' +
       source.words
         .filter((a) => a[0] !== w)
         .slice(0, 4)
         .map((a) => '<button onclick="wordInfo(' + all.indexOf(a) + ')">' + esc(a[0]) + '</button>')
         .join('') +
       '</div>'
     : ''
 }`
  if (!box.open) box.showModal()
  box.scrollTop = 0
}
function book() {
  wrap(`<div class="label">Dictionary & phrasebook</div><h1>Words</h1><p>Search in either language. Try a form like <b>knygą</b>. Select an entry to see related words and available tables.</p>
 <input id="find" type="search" placeholder="Search words or translations" aria-label="Search words" oninput="filterBook(this.value)">
 <details class="card"><summary>Add my own phrase</summary><p>Personal phrases use a Lithuanian browser voice when available.</p><form class="row"><input required maxlength="140" placeholder="Lithuanian" aria-label="Lithuanian"><input required maxlength="140" placeholder="English" aria-label="English"><button class="primary">Add</button></form></details>
 <div id="list"></div>`)
  filterBook('')
  main.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    const pair = [...e.target.querySelectorAll('input')].map((x) => x.value.trim())
    if (pair.includes('') || deck().some((x) => normalize(x[0]) === normalize(pair[0])))
      return toast('Enter a new Lithuanian phrase and its translation.')
    state.custom.unshift(pair)
    save()
    book()
  }
}
function filterBook(term) {
  const query = latin(term),
    root = lookup(term)?.word
  document.getElementById('list').innerHTML =
    [{ title: 'My phrases', words: state.custom, id: -1 }, ...lessonOrder.map((id) => ({ ...lessons[id], id }))]
      .map(({ title, words, id }, j) => {
        const matches = words.filter(
          ([a, b]) =>
            [a, b].some((x) => latin(x).includes(query)) ||
            a === root ||
            conjugations.some(
              (c) =>
                c[0] === normalize(a) && c.slice(2).some((t) => t.split(' ').includes(normalize(term))),
            ),
        )
        return matches.length
          ? `<section class="card"><div class="row between"><h3>${title}</h3><button class="badge" onclick="${id < 0 ? 'reviewWords(state.custom)' : 'preview(' + id + ')'}">${id < 0 ? 'Practice' : 'Open lesson'} →</button></div>${matches
              .map((pair) => {
                const [a, b] = pair
                return `<div class="entry row"><button class="expand wordlink" onclick="wordInfo(${deck().indexOf(pair)})">${esc(a)} ${wordForms(a) ? '▤' : '›'}<small>${esc(b)}</small></button>${sound(a)}${j ? '' : `<button aria-label="Remove phrase" onclick="removeWord(${words.indexOf(pair)})">×</button>`}</div>`
              })
              .join('')}</section>`
          : ''
      })
      .join('') || '<p>No matches. Try the dictionary form.</p>'
}
function removeWord(i) {
  if (!confirm('Remove this phrase from practice?')) return
  const [w] = state.custom.splice(i, 1)[0]
  delete state.cards[uid(w)]
  state.miss = state.miss.filter((x) => x !== w)
  save()
  book()
}

function linkTerms() {
  const areas = main.querySelectorAll('h3[lang="lt"],h2[lang="lt"],.entry h2[lang="lt"]')
  for (const area of areas) {
    const nodes = [],
      walk = document.createTreeWalker(area, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) nodes.push(walk.currentNode)
    for (const node of nodes) {
      const bits = node.data.split(/(\p{L}+)/u)
      const parts = bits.map((word) => {
        if (!word.trim()) return word
        const base =
          lookup(word)?.word ||
          conjugations.find((c) =>
            c.slice(2).some((x) => x.split(' ').includes(normalize(word))),
          )?.[0] ||
          word
        const index = all.findIndex((a) => normalize(a[0]) === normalize(base))
        if (index < 0) return word
        const btn = document.createElement('button')
        btn.textContent = word
        btn.className = 'term'
        btn.title = 'Open dictionary'
        btn.onclick = () => wordInfo(index)
        return btn
      })
      node.replaceWith(...parts)
    }
  }
}
