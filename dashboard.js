function show(i = page) {
  releaseVoice()
  stopAudio()
  q = null
  page = i
  header()
  scrollTo(0, 0)
  ;[dashboard, practice, book, course, notebook][i]()
}
function openGrammar(i) {
  page = 3
  header()
  readLesson(i)
}
function activity(html) {
  q = null
  page = 1
  header()
  wrap('<button class="back" onclick="show(1)">← Practice</button>' + html)
}
function card(icon, title, desc, action, color = '#e3f4eb', end = '›') {
  return `<button class="lesson" onclick="${action}"><span class="tile" style="background:${color}">${icon}</span><span class="expand"><b>${title}</b><small>${desc}</small></span><span class="arrow">${end}</span></button>`
}
const packs = ['First steps', 'Everyday life', 'Out and about', 'Music, sport & market']
const packOf = (i) => (place(i) < 6 ? 0 : place(i) < 12 ? 1 : place(i) < 17 ? 2 : 3)
// Vocabulary lessons that teach the words each grammar lesson uses.
const wordsFor = [[], [16], [14, 15], [16], [14, 15], [6, 19, 20], [12], [6, 15], [15, 6], [13, 16], [13, 16], [3, 19]]
const wordsMissing = (i) => (count(i) ? [] : wordsFor[i].filter((j) => !state.done.includes(j)))
function dashboard() {
  const completedVocab =
    state.activity.vocab === today() && state.done.includes(state.activity.vocabLesson)
  const completedGrammar =
    state.activity.grammar === today() &&
    chapters[state.activity.grammarLesson] &&
    count(state.activity.grammarLesson) === 5
  const next = completedVocab
      ? state.activity.vocabLesson
      : (lessonOrder.find((i) => !state.done.includes(i)) ?? -1),
    lesson = completedGrammar
      ? state.activity.grammarLesson
      : count(g.last) < 5
        ? g.last
        : chapters.findIndex((_, i) => count(i) < 5)
  const words = dueWords().length,
    rules = dueRules().length,
    xp = state.days[date()] || 0
  const plan = [],
    first = lesson < 0 ? undefined : wordsMissing(lesson)[0]
  if (words) plan.push(['↻', 'Review ' + words + ' due phrases', 'Up to 10 at a time', 'start(-4)'])
  if (rules)
    plan.push([
      '↺',
      'Review ' + rules + ' grammar prompts',
      'Practice your scheduled rules',
      'page=3;header();begin(dueRules().slice(0,8),-1,0)',
    ])
  if (!state.wins.sounds)
    plan.push(['Aa', 'Get to know the sounds', 'A0 · Pronunciation guide', 'sounds()'])
  plan.push(
    [
      '📖',
      next < 0 ? 'Vocabulary review' : lessons[next].title,
      'Vocabulary · 3 min',
      next < 0 ? 'start(-2)' : 'preview(' + next + ')',
      'vocab',
    ],
    first === undefined
      ? [
          '✎',
          lesson < 0 ? 'Mixed grammar' : chapters[lesson][0],
          'Grammar worksheet · 6 min',
          lesson < 0 ? 'show(3);review(true)' : 'openGrammar(' + lesson + ')',
          'grammar',
        ]
      : [
          '✎',
          'Get ready for “' + chapters[lesson][0] + '”',
          'Learn its words first · ' + lessons[first].title,
          'preview(' + first + ')',
          'grammar',
        ],
    ['♫', 'Listen and write', 'Dictation · 3 min', "drill('listen')", 'listen'],
    ['🧩', 'Make your own sentence', 'Writing · 4 min', 'workshop()', 'build'],
  )
  const ready = plan.find((x) => !x[4] || state.activity[x[4]] !== today())
  const featured = today() % 6
  main.innerHTML = `<section class="hero">${document.getElementById('art').innerHTML}<div class="label">Lithuanian · Daily study</div><h1>Labas!</h1><p>${ready ? esc(ready[1]) : 'Daily plan complete. Puiku!'}</p><button class="primary" onclick="${ready?.[3] || 'culture()'}">${ready ? 'Continue learning' : 'Explore Lithuania'} &nbsp; →</button></section>
 <div class="grid"><section>${musicLink()}${quickLink()}<div class="row between"><h2>Today’s plan</h2><small>${words + rules} due</small></div>
 ${plan.map(([icon, title, desc, action, group], i) => card(icon, title, desc, action, ['#fff1ca', '#dff3ee', '#eae4ff', '#e3f0fe'][i % 4], state.activity[group] === today() ? '✓' : '›')).join('')}
 <div class="row between section"><h2>Vocabulary</h2><small>${state.done.length} / ${lessons.length}</small></div>
 ${packs.map((p, k) => `<details class="pack" ${k === packOf(next) ? 'open' : ''}><summary>${p} · ${lessons.filter((l, j) => packOf(j) === k && state.done.includes(j)).length}/${lessons.filter((l, j) => packOf(j) === k).length}</summary>${lessonOrder.map((j) => [lessons[j], j]).map(([l, j]) => (packOf(j) === k ? card(l.icon, l.title, 'Lesson ' + (place(j) + 1) + ' · ' + l.words.length + ' phrases', 'preview(' + j + ')', l.color, state.done.includes(j) ? '✓' : '›') : '')).join('')}</details>`).join('')}
 </section><aside><div class="card"><div class="row between"><h3>Daily goal</h3><b>⚡ ${xp} / ${state.goal} XP</b></div>${meter(xp, state.goal)}<small>${xp >= state.goal ? 'Goal reached!' : 'Earn XP through study and review.'}</small><button class="back" onclick="show(4)">Progress & backups →</button><div class="phoneTools"><button class="badge" id="quickSync" onclick="showSync()">${cloudMode ? 'Cloud options' : pairing ? (syncSession.ready ? '● Linked' : '○ Waiting') : 'Pair devices'}</button><button class="badge" onclick="openPhoneGuide()">Install app</button></div></div>
 <div class="card feature f${Math.floor(featured / 2)}"><div class="label">Lithuania · Spotlight</div><div class="poster">${['♫', '♫', '🏀', '🏀', '⚽', '⚽'][featured]}</div><h2>${people[featured][0]}</h2><p>${people[featured][1]}</p><button class="badge" onclick="culture(${featured})">Explore all six →</button></div>
 <section class="card"><h3>Your course</h3>${[
   ['Vocabulary', state.done.length, lessons.length],
   ['Grammar', progress(), 60],
   ['Dialogues', chats.filter((_, i) => state.wins['chat' + i]).length, 6],
 ]
   .map(
     ([s, n, d]) =>
       `<div class="row between section"><b>${s}</b><small>${n}/${d}</small></div>${meter(n, d)}`,
   )
   .join(
     '',
   )}<button class="back" onclick="pathway()">Course & checkpoints →</button></section></aside></div>`
}
function meter(n, d) {
  return '<div class="bar"><div style="width:' + Math.min(100, (n * 100) / d) + '%"></div></div>'
}
function practice() {
  wrap(`<div class="label">Study studio</div><h1>Practice</h1>${musicLink()}<div class="study"><section>
 ${card('♫', 'Listen and write', 'Hear the word, then type it.', "drill('listen')", '#fff1ca')}
 ${card('🎧', 'Audio comprehension', 'Choose the English meaning.', "drill('hear')")}
 ${card('🧩', 'Sentence workshop', 'Change tense, person and object.', 'workshop()', '#eee7ff')}
 ${card('ą', 'Case endings', 'Fresh forms from studied cases, starting with direct objects.', "drill('cases')")}
 ${card('💬', 'Conversations', 'Six everyday situations.', 'conversations()')}
 ${card('🏀', 'Lithuania up close', 'Pop music, basketball and football.', 'culture()', '#fff1ca')}
 ${card('Aa', 'Pronunciation', 'Alphabet, vowel length, stress and soft sounds.', 'sounds()')}
 ${card('★', 'Course checkpoints', 'See the learning path and test yourself.', 'pathway()', '#eee7ff')}</section>
 <aside class="card"><h2>Review</h2><p>Review intervals grow from one day to two months. A miss brings the item back tomorrow.</p>
 ${[
   [dueWords().length + ' scheduled words', 'start(-4)', dueWords().length],
   [dueRules().length + ' scheduled rules', 'page=3;header();begin(dueRules(),-1,0)', dueRules().length],
   ['Vocabulary mix', 'start(-2)', 1],
   ['Missed words · ' + state.miss.length, 'start(-3)', state.miss.length],
   ['My phrases · ' + state.custom.length, 'start(-1)', state.custom.length],
   ['Grammar practice', 'page=3;header();review()', 1],
   ['Explore all grammar', 'page=3;header();begin(mix(tasks).slice(0,8),-1,0)', 1],
   ['Case explorer', 'page=3;header();explore()', 1],
   ['Verb studio', 'page=3;header();verbLab()', 1],
 ]
   .map(([title, a, on]) =>
     on ? `<button class="caseRow" onclick="${a}">${title} <span>→</span></button>` : '',
   )
   .join('')}</aside></div>`)
}
const bridges = [
  [
    2,
    'Labas rytas and laba diena use different endings. Say each pair together and listen for the change.',
  ],
  [11, 'Prašau can soften a request. Put it after a drink, as in Kavos, prašau.'],
  [0, 'Mano vardas means my name. In this introduction Lithuanian can leave out is.'],
  [
    5,
    'Kavos, arbatos and vandens ask for some of a drink. Their dictionary forms are kava, arbata and vanduo.',
  ],
  [2, 'These are counting forms. Before a feminine noun, two is dvi, as in dvi knygos.'],
  [6, 'The little word į points toward a destination. Listen for it before kairę and dešinę.'],
  [7, 'Mama names the person. Mamai is the form for giving something to Mom.'],
  [6, 'A location can fit inside one word. Miškas is a forest and miške means in the forest.'],
  [5, 'Klausau takes the genitive. Muzika becomes muzikos when you say you’re listening to music.'],
  [9, 'Laimėjome ends in -ome. That ending tells you we did it in the past.'],
  [4, 'Futbolas names the sport. In Žaidžiu futbolą, the game you play takes -ą.'],
  [
    8,
    'Kortele tells you the means of payment. The dictionary form kortelė becomes instrumental kortele.',
  ],
  [6, 'Compare į stotį (to the station) with iš stoties (from the station). Both start from stotis.'],
  [10, 'Rytoj means tomorrow. Try pairing it with the future verb dirbsiu.'],
  [
    4,
    'Skaitau knygą has no separate word for I. The verb supplies the person and the noun ending identifies the object.',
  ],
  [
    8,
    'Su draugu and su drauge both mean with a friend. The first refers to a male friend and the second to a female friend.',
  ],
  [1, 'The ending -ti marks the infinitive here. For I work, dirbti becomes dirbu.'],
  [3, 'Lithuanian can say Lyja without a word for it. Add ar to ask whether it’s raining.'],
  [3, 'Try separating ne- from nesuprantu. It turns suprantu (I understand) into its opposite.'],
  [11, 'Change arbata into a request. Norėčiau arbatos means I would like some tea.'],
  [5, 'Neturiu means I don’t have. Take away ne- and you get turiu, I have.'],
]
function preview(i) {
  const l = lessons[i],
    [rule, tip] = bridges[i]
  wrap(`<button class="back" onclick="show(0)">← Today’s plan</button><div class="label">Vocabulary · Lesson ${num(place(i))}</div><h1>${l.title}</h1><p>Listen once, then say each phrase aloud. Tap a word to look it up.</p><div class="study"><section class="card">
 ${l.words.map((pair) => `<div class="entry row"><button class="wordlink expand" onclick="wordInfo(${all.indexOf(pair)})">${esc(pair[0])}<small>${esc(pair[1])}</small></button>${sound(pair[0])}</div>`).join('')}
 <button class="primary section" onclick="start(${i})">Start quiz →</button></section>
 <aside class="card word"><div class="label">Notice the pattern</div><p>${tip}</p><button class="back" onclick="openGrammar(${rule})">${chapters[rule][0]} →</button>${i >= 8 && i <= 10 ? `<button class="back" onclick="culture(${(i - 8) * 2})">See it in Lithuania →</button>` : ''}</aside></div>`)
}
