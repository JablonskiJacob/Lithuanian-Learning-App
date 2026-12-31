function show(i = page) {
  releaseVoice()
  stopAudio()
  leaveLane()
  page = i
  header()
  scrollTo(0, 0)
  ;[dashboard, practice, book, course, notebook][i]()
}
function leaveLane() {
  lane = null
  document.documentElement.classList.remove('inLane')
}
function openGrammar(i) {
  leaveLane()
  page = 3
  header()
  readLesson(i)
}
function activity(html) {
  leaveLane()
  page = 1
  header()
  wrap('<button class="back" onclick="show(1)">← Explore</button>' + html)
}
function card(icon, title, desc, action, color = '#e3f4eb', end = '›') {
  return `<button class="lesson" onclick="${action}"><span class="tile" style="background:${color}">${icon}</span><span class="expand"><b>${title}</b><small>${desc}</small></span><span class="arrow">${end}</span></button>`
}
// Vocabulary lessons that teach the words each grammar lesson uses.
const wordsFor = [[], [16], [14, 15], [16], [14, 15], [6, 19, 20], [12], [6, 15], [15, 6], [13, 16], [13, 16], [3, 19]]
const wordsMissing = (i) => (count(i) ? [] : wordsFor[i].filter((j) => !state.done.includes(j)))
function dashboard() {
  const saved = unfinishedDaily(),
    plan = dailyPlan(),
    steps = saved ? saved.steps.length - saved.pos : dailySteps(plan).length,
    finished = state.activity.daily === today() && !saved
  const topics = [...new Set(plan.fresh.map(([w]) => lessons.find((l) => l.words.some((p) => p[0] === w)).title))]
  const parts = [
    plan.review.length + plan.rules.length && ['↻', 'Review', plan.review.length + plan.rules.length + ' things you’re starting to know'],
    plan.fresh.length && ['📖', plan.fresh.length + ' new words', topics.join(' · ')],
    plan.grammar.length && ['✎', 'A little grammar', plan.chapter < 0 ? 'Verb endings' : chapters[plan.chapter][0]],
    plan.chat >= 0 && ['💬', 'A short conversation', chats[plan.chat][0]],
  ].filter(Boolean)
  const next = lessonOrder.find((i) => !state.done.includes(i)),
    unit = packList.findIndex(([, ids]) => ids.includes(next)),
    unitDone = unit < 0 ? 0 : packList[unit][1].filter((i) => state.done.includes(i)).length
  main.innerHTML = `<div class="today"><section class="hero">${document.getElementById('art').innerHTML}<div class="label">${finished ? 'Done for today' : 'Today’s session'}</div><h1>${finished ? 'Puiku!' : 'Labas!'}</h1><p>${finished ? 'See you tomorrow, or keep going.' : steps ? 'About ' + minutes(steps) + ' minutes' : 'You’re all caught up.'}</p>${steps ? `<button class="primary" onclick="startDaily()">${saved ? 'Continue' : finished ? 'Keep going' : 'Start'} &nbsp; →</button>` : '<button class="primary" onclick="show(1)">Explore &nbsp; →</button>'}</section>
 ${saved ? `<section class="card"><h3>Pick up where you left off</h3>${meter(saved.pos, saved.steps.length)}<small>${steps} steps left on this device</small></section>` : parts.length ? `<section class="card"><h3>${finished ? 'If you keep going' : 'What’s inside'}</h3>${parts.map(([icon, title, desc]) => `<div class="part"><span aria-hidden="true">${icon}</span><div><b>${title}</b><small>${desc}</small></div></div>`).join('')}</section>` : ''}
 <section class="card"><h3>This week</h3><div class="weekDots">${[6, 5, 4, 3, 2, 1, 0].map((i) => `<div class="${state.days[date(i)] ? 'on' : ''}"><i>${state.days[date(i)] ? '✓' : ''}</i>${date(i).slice(0, 3)}</div>`).join('')}</div></section>
 <section class="card"><div class="row between"><h3>${unit < 0 ? 'Course complete' : 'Unit ' + (unit + 1) + ' · ' + packList[unit][0]}</h3><small>${unit < 0 ? '' : unitDone + ' of ' + packList[unit][1].length + ' lessons'}</small></div>${meter(unit < 0 ? 1 : unitDone, unit < 0 ? 1 : packList[unit][1].length)}<small>${studiedWords().length} of ${all.length} words started · ${knownWell()} known well</small></section></div>`
}
function meter(n, d) {
  return '<div class="bar"><div style="width:' + Math.min(100, (n * 100) / d) + '%"></div></div>'
}
function practice() {
  const next = lessonOrder.find((i) => !state.done.includes(i))
  const more = [
    [dueWords().length + ' words due for review', 'reviewWords(dueWords().slice(0, 20))', dueWords().length],
    ['Missed words · ' + state.miss.length, 'reviewWords(deck().filter(([w]) => state.miss.includes(w)).slice(0, 20))', state.miss.length],
    ['My phrases · ' + state.custom.length, 'reviewWords(state.custom)', state.custom.length],
    ['Mixed words', 'reviewWords(mix(poolWords()).slice(0, 10))', 1],
    ['Mixed grammar', 'page=3;header();review()', 1],
  ]
  wrap(`<div class="label">Go your own way</div><h1>Explore</h1><p>Everything outside your daily session.</p>${musicLink()}<div class="exploreGrid">
 ${card('✎', 'Grammar', progress() + ' of 60 solved · Lessons and case explorer', 'show(3)', '#eee7ff')}
 ${card('💬', 'Conversations', chats.filter((_, i) => state.wins['chat' + i]).length + ' of ' + chats.length + ' finished', 'conversations()')}
 ${card('▤', 'Verb studio', conjugations.length + ' verbs in three tenses', 'page=3;header();verbLab()', '#fff1ca')}
 ${card('Aa', 'Pronunciation', 'Alphabet, vowel length and soft sounds', 'sounds()')}
 ${card('🧩', 'Sentence workshop', 'Change tense, person and object', 'workshop()', '#eee7ff')}
 ${card('ą', 'Case endings', 'Fresh forms from studied cases', "drill('cases')")}
 ${card('♫', 'Listen and write', 'Hear the word, then type it', "drill('listen')", '#fff1ca')}
 ${card('🎧', 'Listening', 'Choose the English meaning', "drill('hear')")}
 ${card('🏀', 'Lithuania up close', 'Pop music, basketball and football', 'culture()', '#fff1ca')}
 ${card('★', 'Checkpoints', 'Test yourself along the course', 'pathway()', '#eee7ff')}</div>
 <div class="study section"><section><div class="row between"><h2>All lessons</h2><small>${state.done.length} / ${lessons.length}</small></div>
 ${packList.map(([title, ids], k) => `<details class="pack" ${ids.includes(next) ? 'open' : ''}><summary>${k + 1} · ${title} · ${ids.filter((i) => state.done.includes(i)).length}/${ids.length}</summary>${ids.map((i) => card(lessons[i].icon, lessons[i].title, lessons[i].words.filter(([w]) => learned(w)).length + ' of ' + lessons[i].words.length + ' words started', 'preview(' + i + ')', lessons[i].color, state.done.includes(i) ? '✓' : '›')).join('')}</details>`).join('')}</section>
 <aside class="card"><h2>Extra review</h2>${more.map(([title, a, on]) => (on ? `<button class="caseRow" onclick="${a}">${title} <span>→</span></button>` : '')).join('')}</aside></div>`)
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
  ...moreLessons.map(([, , rule, tip]) => [rule, tip]),
]
function preview(i) {
  const l = lessons[i],
    [rule, tip] = bridges[i]
  wrap(`<button class="back" onclick="show(1)">← Explore</button><div class="label">Vocabulary · Lesson ${num(place(i))}</div><h1>${l.title}</h1><p>Look through the list, then learn each word step by step. Tap a word to look it up.</p><div class="study"><section class="card">
 ${l.words.map((pair) => `<div class="entry row"><button class="wordlink expand" onclick="wordInfo(${all.indexOf(pair)})">${esc(pair[0])}<small>${esc(pair[1])}</small></button>${sound(pair[0])}</div>`).join('')}
 <button class="primary section" onclick="learn(${i})">${l.words.every(([w]) => learned(w)) ? 'Practice again' : 'Learn these words'} →</button></section>
 <aside class="card word"><div class="label">Notice the pattern</div><p>${tip}</p><button class="back" onclick="openGrammar(${rule})">${chapters[rule][0]} →</button>${i >= 8 && i <= 10 ? `<button class="back" onclick="culture(${(i - 8) * 2})">See it in Lithuania →</button>` : ''}</aside></div>`)
}
