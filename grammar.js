const units = ['Building sentences', 'Nouns and cases', 'Time and conversation']
const g = (state.grammar ??= { solved: {}, review: [], draft: {}, last: 0 })
const tasks = chapters.flatMap((c, i) =>
  c.slice(5).map((line, j) => {
    const [prompt, answers, why] = line.split('|'),
      options = answers.split('/')
    return { id: i + '-' + j, i, prompt, options, answer: options[0], why }
  }),
)
const sheet = (i) => tasks.filter((t) => t.i === i)
const count = (i) => sheet(i).filter((t) => g.solved[t.id]).length
const progress = () => tasks.filter((t) => g.solved[t.id]).length
const wrap = (html) => {
  releaseVoice()
  stopAudio()
  main.innerHTML = '<div class="grammar">' + html + '</div>'
  linkTerms()
  scrollTo(0, 0)
}
const back = '<button class="back" onclick="show(3)">← Grammar</button>'
const num = (i) => String(i + 1).padStart(2, '0')
function course() {
  const next = count(g.last) < 5 ? g.last : chapters.findIndex((c, i) => count(i) < 5)
  wrap(`<section class="hero"><div class="label">Grammar · ${progress()} of 60 solved</div><h1>How Lithuanian works</h1><p>${next < 0 ? 'All worksheets complete. Test yourself across the course.' : 'Lesson ' + num(next) + ' · ' + chapters[next][0]}</p><button class="primary" onclick="${next < 0 ? 'review(true)' : 'readLesson(' + next + ')'}">${next < 0 ? 'Mixed practice' : progress() ? 'Continue lesson' : 'Begin lesson'} →</button><span class="paperart" aria-hidden="true">knyg<em>a</em><br>knyg<em>ą</em><br>knyg<em>os</em></span></section>
 <div class="grid"><section>${units.map((u, k) => `<h2>${u}</h2>${chapters.map(([title, desc], i) => (Math.floor(i / 4) === k ? `<button class="lesson ${next === i ? 'current' : ''}" onclick="readLesson(${i})"><span class="tile" style="background:${['#e0f4e9', '#ffeec4', '#eae4ff'][k]}">${num(i)}</span><span class="expand"><b>${title}</b><small>${desc}</small></span><span class="mini">${count(i) === 5 ? '✓' : count(i) + '/5'}</span></button>` : '')).join('')}`).join('')}</section>
 <aside><div class="card word"><div class="label">Interactive guide</div><h2>Seven cases</h2><p>Change a noun’s job and watch its ending move.</p><button class="back" onclick="explore()">Open case explorer →</button></div>
 <div class="card"><h3>Second look · ${g.review.length}</h3><p>${g.review.length ? 'Try these again without the answer in front of you.' : 'Questions you miss or reveal will appear here.'}</p><button class="badge" onclick="review(${!g.review.length})">${g.review.length ? 'Review mistakes' : 'Mixed practice'} →</button></div>
 <div class="card"><h3>Verb studio</h3><p>Switch between people and tenses, then hide the verbs and test a prediction.</p><button class="badge" onclick="verbLab()">Try a verb →</button></div><div class="card"><h3>Reading room</h3><p>Put the rules together in a short story. Tap a highlighted phrase to find out why it works.</p><button class="badge" onclick="story()">Read a day in town →</button></div></aside></div>`)
}
const roles = [
  ['Nominative', 'Kas?', 'Who is here?', '* yra čia.', 'The subject is here.'],
  ['Genitive', 'Kieno?', 'Whose book?', 'Čia * knyga.', 'The owner goes before the thing owned.'],
  ['Dative', 'Kam?', 'Who receives it?', 'Duodu * knygą.', 'The recipient gets the book.'],
  ['Accusative', 'Ką?', 'Who do I see?', 'Matau *.', 'The person seen is the object.'],
  ['Instrumental', 'Su kuo?', 'Who comes along?', 'Einu su *.', 'Su marks a companion.'],
  [
    'Locative',
    'Kur?',
    'Where is the action?',
    'Dirbu *.',
    'The ending expresses location inside a place.',
  ],
  ['Vocative', '—', 'Who am I addressing?', 'Labas, *!', 'Address the person directly.'],
]
const sets = [
  ['Jonas', 'Jon|as Jon|o Jon|ui Jon|ą Jon|u miest|e Jon|ai', 'town'],
  ['Rūta', 'Rūt|a Rūt|os Rūt|ai Rūt|ą Rūt|a mokykl|oje Rūt|a', 'school'],
  ['Eglė', 'Egl|ė Egl|ės Egl|ei Egl|ę Egl|e kavin|ėje Egl|e', 'café'],
]
function explore(k = 0, r = 0) {
  const [name, list, place] = sets[k],
    forms = list.split(' '),
    [role, ask, meaning, frame, why] = roles[r]
  const mark = (f) => f.replace('|', '<mark>') + '</mark>'
  wrap(
    back +
      `<h1>Seven cases</h1><p>Choose a person, then a job. For location we switch to a place with the same basic ending.</p><div class="chips">${sets.map(([n], i) => `<button aria-pressed="${k === i}" onclick="explore(${i},${r})">${n}</button>`).join('')}</div>
 <div class="caseview"><section class="card focus"><div class="label">${role} · ${ask}</div><p>${meaning}</p><h2 lang="lt">${frame.replace('*', mark(forms[r]))}</h2><p>${why}</p><button class="back" onclick="readLesson(${[4, 5, 7, 4, 8, 6, 8][r]})">Read the lesson →</button></section><section class="card">${roles.map(([label], j) => `<button class="caseRow" aria-pressed="${r === j}" onclick="explore(${k},${j})"><span>${label}${j === 5 ? ' · ' + place : ''}</span><b>${mark(forms[j])}</b></button>`).join('')}</section></div>`,
  )
}
function story() {
  const parts = [
    'Vakar dirbau|Yesterday I worked|The -au ending gives the speaker and past tense.|9',
    'mieste|in town|The locative tells you where the work happened.|6',
    '. ',
    'Po darbo|After work|Po meaning after takes the genitive of darbas.|5',
    'ėjau|I went|The past of eiti (to go) uses a different stem, ėj-.|9',
    'į kavinę|to a café|The destination follows į and takes the accusative.|6',
    'su draugu|with a friend|The companion after su takes the instrumental.|8',
    '. „',
    'Norėčiau kavos|I’d like some coffee|A polite conditional combines with the genitive for some coffee.|11',
    ', prašau“, – pasakiau. ',
    'Man patinka|I like|Man is the person experiencing the feeling.|7',
    'ši kavinė|this café|The café is the subject of patinka.|7',
    '. ',
    'Rytoj grįšiu|Tomorrow I’ll return|Grįžti becomes grįšiu. The stem changes where ž meets the future marker.|10',
    '!',
  ]
  wrap(
    back +
      `<div class="card reading"><div class="label">Reading room · A day in town</div><h1>Mieste</h1><p>Choose any green phrase to see its meaning and grammar.</p><article lang="lt">${parts.map((x, i) => (x.includes('|') ? `${i && parts[i - 1].includes('|') ? ' ' : ''}<button onclick="explainPart(this,${i})">${x.split('|')[0]}</button>` : x)).join('')}</article><div id="insight" aria-live="polite"></div><details><summary>Full translation</summary><p>Yesterday I worked in town. After work I went to a café with a friend. “I’d like some coffee, please,” I said. I like this café. Tomorrow I’ll return!</p></details></div>`,
  )
  window.explainPart = (b, i) => {
    const [lt, en, why, n] = parts[i].split('|')
    main.querySelectorAll('article button').forEach((x) => x.classList.toggle('picked', x === b))
    document.getElementById('insight').innerHTML =
      `<h3>${lt} · ${en}</h3><p>${why}</p><button class="back" onclick="readLesson(${n})">Related lesson →</button>`
  }
  main.querySelector('article button').click()
}
function chart(i) {
  return (
    '<table>' +
    chapters[i][4]
      .split(';')
      .map((row) => '<tr><td>' + row.replace('|', '</td><td>') + '</td></tr>')
      .join('') +
    '</table>'
  )
}
function readLesson(i) {
  g.last = i
  save()
  const [title, desc, intro, rule] = chapters[i]
  wrap(
    back +
      `<div class="label">Lesson ${num(i)} · ${units[Math.floor(i / 4)]}</div><h1>${title}</h1><p>${desc}</p>
 ${wordsMissing(i).length ? `<div class="card"><b>New words ahead</b><p>This lesson uses words from the vocabulary below. Learn them first, or carry on and use the translations.</p>${wordsMissing(i).map((j) => `<button class="badge" onclick="preview(${j})">${lessons[j].icon} ${lessons[j].title} →</button>`).join(' ')}</div>` : ''}
 <div class="study"><section class="card"><h2>Notice the pattern</h2><small>Tap a dotted word to open its dictionary entry.</small><p>${intro}</p>
 ${scenes[i]
   .map((line) => {
     const [lt, en] = line.split('|')
     return `<div class="entry row"><div class="expand"><h3 lang="lt">${lt.replace(/\*(.*?)\*/g, '<mark>$1</mark>')}</h3><small>${en}</small></div>${sound(lt.replaceAll('*', ''))}</div>`
   })
   .join('')}
 <h2>How it works</h2><p>${rule}</p></section>
 <aside><div class="card"><h3>Keep handy</h3>${chart(i)}</div><div class="card word"><h3>Worksheet · ${count(i)}/5</h3><p>Try it yourself. Use hints when you need them.</p><button class="primary" onclick="worksheet(${i})">${count(i) === 5 ? 'Try again' : 'Open worksheet'} →</button></div></aside></div>`,
  )
}
let session
function worksheet(i) {
  const list = sheet(i)
  begin(list, i, list.every((t) => g.solved[t.id]) ? 0 : list.findIndex((t) => !g.solved[t.id]))
}
function review(mixed = false) {
  const pool = tasks.filter((t) => g.review.includes(t.id))
  const studied = tasks.filter((t) => count(t.i) > 0)
  if (!pool.length && !studied.length) return readLesson(0)
  begin(mixed || !pool.length ? mix(studied.length ? studied : pool).slice(0, 8) : mix(pool), -1, 0)
}
function begin(list, lesson, index) {
  session = { list, lesson, index, pending: lesson >= 0 && count(lesson) < 5, xp: 0, clean: 0, tried: 0 }
  question()
}
const normalize = (x) =>
  x
    .toLowerCase()
    .normalize('NFC')
    .replace(/[.,!?“”"]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
function question() {
  const s = session,
    { list, lesson, index } = s
  while (lesson >= 0 && s.pending && list[s.index] && g.solved[list[s.index].id]) s.index++
  if (s.index !== index) return question()
  const t = (s.t = list[index])
  if (!t) return finishSheet()
  s.done = false
  s.help = false
  const { i, prompt, options, id } = t,
    choice = options.length > 1
  wrap(`<div class="work">${lesson < 0 ? back : `<button class="back" onclick="readLesson(${i})">← Lesson ${num(i)}</button>`}<div class="row between"><div class="label">${chapters[i][0]}</div><b>${index + 1} / ${list.length}</b></div>
 <div class="bar"><div style="width:${(100 * index) / list.length}%"></div></div>
 <section class="card"><small>${['Spot the rule', 'Fill the gap', 'Apply the pattern', 'Transform', 'Write it yourself'][Number(id.split('-')[1])]}</small><h2>${prompt}</h2>
 <form id="exercise">${
   choice
     ? '<div class="chips">' +
       mix(options)
         .map((x) => `<button type="button" onclick="checkWork(this.textContent,this)">${x}</button>`)
         .join('') +
       '</div>'
     : `<input id="response" lang="lt" aria-label="Your answer" placeholder="Type in Lithuanian" autocomplete="off" spellcheck="false" maxlength="160" value="${esc(g.draft[id] || '')}"><div class="chips letters">${Array.from(
         'ąčęėįšųūž',
       )
         .map(
           (c) =>
             `<button type="button" onmousedown="event.preventDefault()" onclick="addLetter('${c}')">${c}</button>`,
         )
         .join('')}</div><button class="primary">Check answer</button>`
 }</form>
 <div id="feedback" aria-live="polite"></div>
 <div id="help"><details><summary>Hint · see the pattern</summary>${chart(i)}</details><button class="back" onclick="reveal()">Show worked answer</button></div>
 </section></div>`)
  const field = main.querySelector('input')
  if (field)
    field.oninput = () => {
      g.draft[id] = field.value
      save()
    }
  main.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    if (s.done) advance()
    else if (field?.value.trim()) checkWork(field.value)
  }
}
function addLetter(c) {
  const f = document.getElementById('response')
  f.setRangeText(c, f.selectionStart, f.selectionEnd, 'end')
  f.focus()
  f.oninput?.()
}
function flagQuestion(guess = 'Answer revealed') {
  const t = session.t
  if (!session.help) logMiss('Grammar', t.prompt, guess, t.answer, t.why, t.i)
  revisit('g:' + t.id, false)
  session.help = true
  const id = session.t.id
  if (!g.review.includes(id)) g.review.push(id)
  save()
}
function reveal() {
  if (session.done) return
  flagQuestion()
  closeQuestion(false)
}
function checkWork(raw, button) {
  const s = session,
    t = s.t
  if (s.done) return
  const a = normalize(raw),
    b = normalize(t.answer)
  if (a !== b && !(alternativeAnswers[t.id] || []).map(normalize).includes(a)) {
    flagQuestion(raw)
    if (button) {
      button.classList.add('wrong')
      button.disabled = true
    }
    const plain = (x) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    const clue =
      plain(a) === plain(b)
        ? 'Your letters are close. Check the Lithuanian marks, including ą, ę, ė and ū.'
        : a.split(' ').length !== b.split(' ').length
          ? 'Use ' + b.split(' ').length + ' words. Follow the order in the question.'
          : t.why
    document.getElementById('feedback').innerHTML =
      '<div class="retry"><b>Try again</b><br>' + clue + '</div>'
    main.querySelector('input')?.focus()
    return
  }
  if (!s.help) {
    s.clean++
    g.review = g.review.filter((x) => x !== t.id)
  }
  const eligible = !g.solved[t.id] || due('g:' + t.id)
  if (!s.help) revisit('g:' + t.id, true)

  if (eligible) {
    g.solved[t.id] = true
    state.days[date()] = (state.days[date()] || 0) + 2
    s.xp += 2
  }
  if (count(t.i) === 5) {
    state.activity.grammar = today()
    state.activity.grammarLesson = t.i
  }
  closeQuestion(true)
}
function closeQuestion(ok) {
  const s = session,
    t = s.t
  s.done = true
  s.tried++
  delete g.draft[t.id]
  save()
  header()
  main.querySelector('form').hidden = true
  document.getElementById('help').hidden = true
  document.getElementById('feedback').innerHTML =
    `<div class="result"><b>${ok ? 'Teisingai! · Correct' : 'Worked answer'}</b><h2 lang="lt">${t.answer}</h2>${t.why}${s.help ? '<p>Saved for another try in Second look.</p>' : ''}</div>
 <button class="primary" onclick="advance()">${s.index + 1 === s.list.length ? 'See results' : 'Continue'} →</button>`
  main.querySelector('#feedback button').focus()
}
function advance() {
  if (session.done) {
    session.index++
    question()
  }
}
function finishSheet() {
  const { lesson: i, clean, tried, xp } = session
  wrap(`<div class="work">${back}<div class="card"><div class="label">Session results · +${xp} XP</div><h1>${i >= 0 && count(i) < 5 ? 'Keep going' : 'Puiku!'}</h1><p>${clean} of ${tried} right on the first try this session. ${i >= 0 ? count(i) + ' of 5 solved in this lesson.' : ''}</p>
 ${i >= 0 && count(i) < 5 ? `<button class="primary" onclick="worksheet(${i})">Finish worksheet →</button>` : i >= 0 && i < 11 ? `<button class="primary" onclick="readLesson(${i + 1})">Next lesson →</button>` : '<button class="primary" onclick="show(3)">Back to grammar →</button>'}
 ${g.review.length ? `<button class="back" onclick="review()">Second look · ${g.review.length} →</button>` : ''}</div></div>`)
}
const conjugations = [
  [
    'dirbti',
    'work',
    'dirbu dirbi dirba dirbame dirbate dirba',
    'dirbau dirbai dirbo dirbome dirbote dirbo',
    'dirbsiu dirbsi dirbs dirbsime dirbsite dirbs',
  ],
  [
    'skaityti',
    'read',
    'skaitau skaitai skaito skaitome skaitote skaito',
    'skaičiau skaitei skaitė skaitėme skaitėte skaitė',
    'skaitysiu skaitysi skaitys skaitysime skaitysite skaitys',
  ],
  [
    'būti',
    'be here',
    'esu esi yra esame esate yra',
    'buvau buvai buvo buvome buvote buvo',
    'būsiu būsi bus būsime būsite bus',
  ],
  ...moreVerbs.split('\n').map((line) => line.split('|')),
]
function verbLab(v = 0, p = 0, t = 0, hidden = false) {
  const pronouns = ['Aš', 'Tu', 'Ji', 'Mes', 'Jūs', 'Jie'],
    times = ['Šiandien', 'Vakar', 'Rytoj']
  const [name, en, ...forms] = conjugations[v]
  const form = (j, k) => forms[j].split(' ')[k]
  const choose = (list, which, active) =>
    '<div class="chips">' +
    list
      .map((label, j) => {
        let a = [v, p, t]
        a[which] = j
        return `<button aria-pressed="${active === j}" onclick="verbLab(${a},${hidden})">${label}</button>`
      })
      .join('') +
    '</div>'
  wrap(
    back +
      `<div class="label">Verb studio</div><h1>Change one thing</h1><p>Pick a verb, person and time. Compare the three rows, then hide the verbs and predict each form.</p><div class="study"><div class="card"><h3>Verb</h3>${choose(
        conjugations.map((c) => c[0]),
        0,
        v,
      )}<h3>Person</h3>${choose(pronouns, 1, p)}<h3>Time</h3>${choose(['Today', 'Yesterday', 'Tomorrow'], 2, t)}
 <div class="result"><h2 lang="lt">${pronouns[p]} ${times[t].toLowerCase()} <mark>${hidden ? '___' : form(t, p)}</mark>${v === 2 ? ' čia' : ''}.</h2>${['I', 'You (familiar)', 'She', 'We', 'You (plural or polite)', 'They'][p]} · ${en} · ${['present', 'past', 'future'][t]}</div>
 <button class="primary" onclick="verbLab(${v},${p},${t},${!hidden})">${hidden ? 'Reveal forms' : 'Hide verbs'}</button></div>
 <aside class="card"><h3>${name} · ${en}</h3><table>${times.map((time, j) => `<tr><td>${time}</td><td>${hidden ? '___' : j === t ? '<mark>' + form(j, p) + '</mark>' : form(j, p)}</td></tr>`).join('')}</table><p>${p === 2 || p === 5 ? 'Try switching between ji and jie. The third-person verb stays the same.' : v === 2 ? 'Būti has different stems. Compare the past buv- with the future bū-.' : v === 1 ? 'Watch the first person in the past. Skaitė becomes skaičiau.' : v ? 'Compare the three rows. The stem can change along with the ending.' : 'Notice how dirb- stays while the endings change.'}</p><button class="badge" onclick="readLesson(${[v === 2 ? 0 : 1, 9, 10][t]})">Read the lesson →</button></aside></div>`,
  )
}
