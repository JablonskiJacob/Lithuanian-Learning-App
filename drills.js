const alternativeAnswers = {
  '0-4': ['Ji čia yra'],
  '1-4': ['Aš gyvenu čia', 'Čia gyvenu'],
  '3-4': ['Ką tu skaitai'],
  '4-4': ['Aš matau naują knygą'],
  '6-4': ['Aš einu į miestą'],
  '7-4': ['Mums knygos patinka'],
  '9-4': ['Vakar aš skaičiau knygą'],
  '10-4': ['Rytoj aš gyvensiu čia'],
}
// Every order of the same words. Lithuanian word order is flexible, and the endings are what is tested.
const orders = (list) =>
  list.length < 2
    ? [list]
    : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((o) => [x, ...o]))
const chooseOne = (arr) => arr[Math.floor(Math.random() * arr.length)]
const speakers = ['Aš', 'Tu', 'Ji', 'Mes', 'Jūs', 'Jie']
const timesLT = ['Šiandien', 'Vakar', 'Rytoj']
const places = [
  ['mokykla', 'mokykloje', 'school'],
  ['kavinė', 'kavinėje', 'café'],
  ['miestas', 'mieste', 'town'],
  ['namas', 'name', 'house'],
]
const things = [
  ['knyga', 'knygą', 'book'],
  ['laiškas', 'laišką', 'letter'],
  ['laikraštis', 'laikraštį', 'newspaper'],
  ['žurnalas', 'žurnalą', 'magazine'],
]
function construct(
  v = Math.floor(Math.random() * 3),
  p = Math.floor(Math.random() * 6),
  t = Math.floor(Math.random() * 3),
  k = Math.floor(Math.random() * 4),
) {
  const [base, form, noun] = (v === 1 ? things : places)[k],
    who = ['I', 'You', 'She', 'We', 'You', 'They'][p]
  const conjugated = conjugations[v][t + 2].split(' ')[p]
  const be =
    t === 1
      ? [0, 2].includes(p)
        ? 'was'
        : 'were'
      : t === 2
        ? 'will be'
        : p === 0
          ? 'am'
          : p === 2
            ? 'is'
            : 'are'
  const verb =
    v === 2
      ? be
      : t === 2
        ? 'will ' + ['work', 'read'][v]
        : t === 1
          ? ['worked', 'read'][v]
          : ['work', 'read'][v] + (p === 2 ? 's' : '')
  const phrase = v === 1 ? 'a ' + noun : ['at school', 'in a café', 'in town', 'in the house'][k]
  const pieces = [speakers[p], timesLT[t].toLowerCase(), conjugated, form]
  return {
    kind: 'build',
    prompt: who + ' ' + verb + ' ' + phrase + ' ' + ['today', 'yesterday', 'tomorrow'][t] + '.',
    instruction:
      'Use ' +
      [speakers[p], timesLT[t].toLowerCase(), conjugations[v][0], base].join(' + ') +
      '. Change the verb and noun. ' +
      (p === 1
        ? 'Address one friend.'
        : p === 4
          ? 'Address a group.'
          : p === 5
            ? 'Use the masculine or mixed group form.'
            : ''),
    answer: pieces.join(' '),
    pieces,
    lesson: v === 1 ? 4 : 6,
    why: [
      who +
        ' · ' +
        ['speaker', 'one friend', 'third person', 'our group', 'polite or plural', 'third person'][p],
      ['today', 'yesterday', 'tomorrow'][t],
      conjugations[v][0] + ' → ' + ['present', 'past', 'future'][t],
      base + ' → ' + (v === 1 ? 'accusative object' : 'locative place'),
    ],
    // The verb already names I, you and we, so the pronoun is optional there.
    variants: [
      ...orders(pieces),
      ...([0, 1, 3, 4].includes(p) ? orders(pieces.slice(1)) : []),
    ].map((words) => words.join(' ')),
  }
}
function poolWords() {
  const known = studiedWords()
  return known.length >= 4 ? known : lessons[0].words
}
function listening([w, en], type, pool) {
  return {
    kind: type,
    prompt: type === 'hear' ? 'What does it mean?' : 'What did you hear?',
    audio: w,
    answer: type === 'hear' ? en : w,
    why: w + ' — ' + en,
    options:
      type === 'hear'
        ? [
            en,
            ...mix(pool.filter((a) => a[1] !== en))
              .slice(0, 3)
              .map((a) => a[1]),
          ]
        : null,
  }
}
function soundTest() {
  return mix([
    ['Čia', 'Č', 'C'],
    ['Cukrus', 'C', 'Č'],
    ['Žuvis', 'Ž', 'Z'],
    ['Šuo', 'Š', 'S'],
    ['Yra', 'Y', 'I'],
    ['Upė', 'U', 'Ū'],
    ['Ūkis', 'Ū', 'U'],
    ['Jūra', 'J', 'Ž'],
  ]).map(([audio, answer, x]) => ({
    kind: 'sounds',
    prompt: 'Which letter starts the word?',
    options: [answer, x],
    audio,
    answer,
    why: audio + ' starts with ' + answer + '.',
  }))
}
const steps = [
  ['A0', 'Sounds and spelling', 'Recognize the first letter of eight spoken words.'],
  [
    'A1 · 1',
    'First exchanges',
    'Greetings, questions and agreement. Vocabulary lessons 1–6 and grammar lessons 1–4.',
  ],
  ['A1 · 2', 'People and places', 'Cases, family, directions and reading. Vocabulary lessons 7–12 and grammar lessons 5–8.'],
  [
    'A1 · 3',
    'Time and conversation',
    'Sport, everyday plans, past and future verbs. Complete the remaining lessons.',
  ],
]
function pathway() {
  activity(`<div class="label">Beginner course</div><h1>Course checkpoints</h1><p>These are practice milestones, not a CEFR certification. Aim for 80% before moving on. Each attempt uses a fresh mix.</p>
 ${steps.map(([level, title, desc], i) => card(i ? 'A1' : 'Aa', title, desc + ' · ' + (state.tests[i] === undefined ? 'Try the check' : 'Best ' + state.tests[i] + '%'), 'drill(\x27test\x27,' + i + ')', i % 2 ? '#fff1ca' : '#dff3ed')).join('')}
 <section class="card section"><h3>Beyond this course</h3><p>Future curriculum</p><b>A2</b> · Daily routines, travel and longer conversations<br><b>B1</b> · Narrating experiences and explaining opinions<br><b>B2</b> · Discussing complex ideas and following native speech</section>`)
}
function assessment(i) {
  if (!i) return soundTest()
  const start = (i - 1) * 4,
    words = mix(
      lessonOrder.slice((i - 1) * 6, i === 3 ? undefined : i * 6).flatMap((j) => lessons[j].words),
    )
  const rules = mix(tasks.slice(start * 5, start * 5 + 20))
    .slice(0, 4)
    .map((t) => ({
      ...t,
      lesson: t.i,
      kind: 'rule',
      options: t.options.length > 1 ? t.options : null,
      variants: alternativeAnswers[t.id],
    }))
  const read =
    i === 1
      ? [
          'Kur dirbi? Dirbu namie.',
          'Where does the speaker work?',
          'At home',
          'At school',
          'Namie means at home.',
        ]
      : i === 2
        ? [
            'Dabar esu mieste. Einu į kavinę.',
            'Where is the speaker headed?',
            'A café',
            'A school',
            'Į marks the destination.',
          ]
        : [
            'Vakar skaičiau knygą. Rytoj dirbsiu.',
            'What will happen tomorrow?',
            'Work',
            'Reading',
            'Rytoj and -siu signal future work.',
          ]
  return [
    ...words.slice(0, 4).map((w, j) => listening(w, j % 2 ? 'hear' : 'listen', words)),
    ...rules,
    {
      kind: 'reading',
      prompt: read[0] + ' ' + read[1],
      options: read.slice(2, 4),
      answer: read[2],
      why: read[4],
    },
    i === 1
      ? {
          kind: 'rule',
          prompt: 'Write “I am here” using aš, the verb and čia.',
          answer: 'Aš esu čia',
          why: 'Esu agrees with aš.',
        }
      : construct(1, 0, i === 2 ? 0 : 2, 0),
  ]
}
let run
function drill(mode, level, pattern = -1, time = -1) {
  let items
  if (mode === 'quick') items = quickFive()
  else if (mode === 'cases') items = fillCases()
  else if (mode === 'test') items = assessment(level)
  else if (mode === 'sounds') items = soundTest()
  else if (mode === 'build') {
    items = []
    for (const x of mix(
      Array.from({ length: 216 }, (_, n) => n).filter(
        (n) => (pattern < 0 || n % 3 === pattern) && (time < 0 || Math.floor(n / 18) % 3 === time),
      ),
    ).slice(0, 6))
      items.push(construct(x % 3, Math.floor(x / 3) % 6, Math.floor(x / 18) % 3, Math.floor(x / 54)))
  } else {
    const pool = poolWords()
    items = mix(pool)
      .slice(0, 6)
      .map((w) => listening(w, mode, pool))
  }
  run = { mode, level, pattern, time, items, pos: 0, score: 0 }
  drillStep()
}
function drillStep() {
  const r = run,
    t = r.items[r.pos]
  if (!t) {
    const score = Math.round((r.score / r.items.length) * 100)
    if (r.mode === 'quick') {
      try {
        localStorage.removeItem(key + '-round')
      } catch {}
      state.activity.quick = today()
    }
    if (r.mode === 'listen' || r.mode === 'hear') state.activity.listen = today()
    if (r.mode === 'build') state.activity.build = today()
    if (r.mode === 'test') state.tests[r.level] = Math.max(score, state.tests[r.level] || 0)
    if ((r.mode === 'sounds' || r.level === 0) && score >= 80) state.wins.sounds = true
    save()
    activity(
      `<div class="work card"><div class="label">Session complete</div><h1>${r.score} / ${r.items.length} · ${score}%</h1><p>${score >= 80 ? 'Puiku! Great work.' : 'Open Notebook for corrections, then give it another go.'} +${r.score * 2} XP</p><button class="primary" onclick="drill(run.mode,run.level,run.pattern,run.time)">New round →</button><button class="back" onclick="show(4)">My corrections →</button><button class="back" onclick="show(0)">Today’s plan →</button></div>`,
    )
    return
  }
  r.lock = false
  if (r.mode === 'quick') saveRun()
  activity(`<div class="work"><div class="row between"><div class="label">${r.mode === 'test' ? steps[r.level][1] : { quick: 'Quick Five', cases: 'Case endings', build: 'Sentence workshop', hear: 'Listening', listen: 'Dictation', sounds: 'Sounds' }[r.mode]}</div><b>${r.pos + 1} / ${r.items.length}</b></div>${meter(r.pos, r.items.length)}
 <section class="card"><h2>${esc(t.prompt)}</h2>${t.instruction ? '<p>' + esc(t.instruction) + '</p>' : ''}
 ${t.audio ? '<div class="chips"><button onclick="speak(run.items[run.pos].audio)">▶ Play again</button><button onclick="speak(run.items[run.pos].audio,.75)">0.75× Slow</button></div>' : ''}
 <div id="inputArea">${
   t.options
     ? '<div id="picks" class="chips">' + buttons(t.options) + '</div>'
     : `<form id="writing"><input aria-label="Lithuanian answer" id="response" placeholder="Write in Lithuanian" required maxlength="160" autocomplete="off" spellcheck="false"><div class="chips letters">${Array.from(
         'ąčęėįšųūž',
       )
         .map(
           (x) =>
             `<button type="button" onmousedown="event.preventDefault()" onclick="addLetter('${x}')">${x}</button>`,
         )
         .join('')}</div><button class="primary">Check answer</button></form>`
 }
 <button class="back" onclick="grade('')">Show answer</button></div><div aria-live="polite" id="result"></div></section></div>`)
  if (t.audio) speak(t.audio)
  if (t.options)
    main.querySelectorAll('#picks button').forEach((b) => (b.onclick = () => grade(b.textContent)))
  else
    document.getElementById('writing').onsubmit = (e) => {
      e.preventDefault()
      grade(document.getElementById('response').value)
    }
}
function grade(value) {
  if (run.lock) return
  const r = run,
    t = r.items[r.pos],
    ok = [t.answer, ...(t.variants || [])].some((x) => normalize(x) === normalize(value)),
    almost = !ok && t.kind === 'listen' && latin(value) === latin(t.answer)
  // Dictation gives one free retry when only the marks are wrong. Checkpoints keep a single attempt.
  if (almost && r.mode !== 'test' && !t.hinted) {
    t.hinted = true
    if (r.mode === 'quick') saveRun()
    document.getElementById('result').innerHTML =
      '<div class="retry"><b>Almost! Check the marks.</b><br>Your letters are right. Listen again for ą, č, ę, ė, į, š, ų, ū and ž.</div>'
    document.getElementById('response').focus()
    // Keep the hint above the phone menu.
    document.getElementById('result').scrollIntoView({ block: 'center' })
    return
  }
  run.lock = true
  const why = t.pieces ? t.pieces.map((w, j) => w + ' · ' + t.why[j]).join(' / ') : t.why
  if (t.kind === 'listen' || t.kind === 'hear') revisit(uid(t.audio), ok)
  if (t.id) revisit('g:' + t.id, ok)
  if (ok) {
    r.score++
    earn('practice')
  } else {
    logMiss(t.kind, t.prompt, value || 'Answer revealed', t.answer, why, t.lesson)
    save()
  }
  if (r.mode === 'quick') saveRun()
  document.getElementById('inputArea').hidden = true
  document.getElementById('result').innerHTML =
    `<div class="${ok ? 'result' : 'retry'}"><b>${ok ? 'Teisingai! +2 XP' : almost ? 'Almost! Check the marks.' : 'Review this one'}</b><p>${value ? 'You wrote ' + esc(value) : 'Answer revealed'}</p><h2>${esc(t.answer)}</h2>${t.pieces ? t.pieces.map((x, j) => `<div class="entry"><b>${x}</b> · ${t.why[j]}</div>`).join('') : esc(why)}${t.audio ? sound(t.audio) : ''}</div><button class="primary" onclick="run.pos++;drillStep()">Continue →</button>`
  main.querySelector('#result .primary').focus()
}
function fillCases() {
  const phrases = [
    [
      4,
      3,
      'Matau ___.',
      'I see',
      'The thing seen is the direct object. Use the accusative.',
      'Stalas Langas Namas Draugas Katė Dainininkė Knyga',
    ],
    [
      5,
      1,
      'Neturiu ___.',
      'I don’t have',
      'The direct object takes the genitive after neturiu.',
      'Knyga Bilietas Draugas Kava Arbata Namas',
    ],
    [
      6,
      5,
      'Esu ___.',
      'I am in',
      'For a location inside a place, use the locative.',
      'Autobusas Namas Miestas Miškas Stadionas',
    ],
    [
      6,
      3,
      'Einu į ___.',
      'I am going to',
      'Į points toward a destination and requires the accusative.',
      'Namas Miestas Miškas Stadionas Koncertas',
    ],
    [
      7,
      2,
      'Duodu ___ knygą.',
      'I give a book to',
      'The recipient takes the dative.',
      'Mama Draugas Draugė Dainininkė Vaikas',
    ],
    [
      8,
      4,
      'Einu su ___.',
      'I am going with',
      'Su takes the instrumental case.',
      'Mama Draugas Draugė Vaikas Dainininkė',
    ],
  ]
  const ready = phrases.filter(([i]) => count(i) > 0)
  return mix(
    (ready.length ? ready : [phrases[0]]).flatMap(([lesson, j, frame, en, why, words]) =>
      words
        .split(' ')
        .map((w) => {
          const n = paradigms.find((x) => x.word === w)
          if (!n) return null
          const answer = n.forms[0][j]
          return {
            lesson,
            kind: 'cases',
            prompt: frame,
            instruction:
              en +
              ' … · Change ' +
              w.toLowerCase() +
              ' (' +
              all.find((p) => p[0] === w)[1].toLowerCase() +
              '). Use the singular.',
            answer,
            why: why + ' ' + frame.replace('___', answer),
          }
        })
        .filter(Boolean),
    ),
  ).slice(0, 6)
}
function workshop() {
  activity(`<div class="work"><div class="label">Sentence workshop</div><h1>Build a sentence</h1><p>Choose a pattern or mix all 216 combinations. You’ll write six sentences, then see how each word works.</p><section class="card">
 <form id="configure"><label>Pattern<select id="pattern"><option value="-1">All three patterns</option><option value="0">Work + location</option><option value="1">Read + object</option><option value="2">Be + location</option></select></label>
 <label>Time<select id="time"><option value="-1">All tenses</option><option value="0">Today · present</option><option value="1">Yesterday · past</option><option value="2">Tomorrow · future</option></select></label>
 <button class="primary">Start writing →</button></form><details><summary>Example breakdown</summary><p>Aš šiandien skaitau knygą. · I read a book today.</p><b>Aš</b> tells you who reads. <b>Šiandien</b> tells you when. <b>Skaitau</b> agrees with the speaker. <b>Knygą</b> carries the object ending.</details></section></div>`)
  document.getElementById('configure').onsubmit = (e) => {
    e.preventDefault()
    drill(
      'build',
      undefined,
      +document.getElementById('pattern').value,
      +document.getElementById('time').value,
    )
  }
}
