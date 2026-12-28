const lessons = [
  [
    '👋',
    'First greetings',
    '#fff0cb',
    'Labas|Hi;Labas rytas|Good morning;Laba diena|Good afternoon;Labas vakaras|Good evening;Iki|See you;Viso gero|Goodbye',
  ],
  [
    '💬',
    'Being polite',
    '#d9f1ff',
    'Ačiū|Thank you;Prašau|Please;Atsiprašau|Excuse me;Taip|Yes;Ne|No;Labai ačiū|Thank you very much',
  ],
  [
    '🤝',
    'Meeting people',
    '#ebe2ff',
    'Kuo tu vardu?|What’s your name?;Mano vardas Jonas|My name is Jonas;Malonu susipažinti|Nice to meet you;Kaip sekasi?|How’s it going?;Gerai|Well;O tau?|And you?',
  ],
  [
    '☕',
    'At the café',
    '#ffe1d7',
    'Kavos, prašau|Coffee, please;Arbatos, prašau|Tea, please;Vandens, prašau|Water, please;Kiek kainuoja?|How much does it cost?;Sąskaitą, prašau|The bill, please;Skanaus!|Enjoy your meal!',
  ],
  [
    '🔢',
    'Counting to ten',
    '#d7f3df',
    'Vienas|One;Du|Two;Trys|Three;Keturi|Four;Penki|Five;Šeši|Six;Septyni|Seven;Aštuoni|Eight;Devyni|Nine;Dešimt|Ten',
  ],
  [
    '🧭',
    'Getting around',
    '#ffeec4',
    'Kur yra stotis?|Where is the station?;Į kairę|To the left;Į dešinę|To the right;Tiesiai|Straight ahead;Čia|Here;Ten|There',
  ],
  [
    '🏡',
    'My family',
    '#d9f1ff',
    'Šeima|Family;Mama|Mom;Tėtis|Dad;Sesuo|Sister;Brolis|Brother;Seneliai|Grandparents',
  ],
  ['🌲', 'Outdoors', '#d7f3df', 'Miškas|Forest;Ežeras|Lake;Upė|River;Saulė|Sun;Lietus|Rain;Jūra|Sea'],
].map(([icon, title, color, s]) => ({
  icon,
  title,
  color,
  words: s.split(';').map((x) => x.split('|')),
}))
for (const [icon, title, data] of extra)
  lessons.push({
    icon,
    title,
    color: ['#ffeed4', '#dcf3ed', '#f3e8ff'][lessons.length % 3],
    words: data.split(';').map((s) => s.split('|')),
  })
// A lesson's index is its saved id, so never move or remove one. This list alone sets the study order.
const lessonOrder = [0, 1, 16, 14, 15, 2, 3, 6, 19, 20, 12, 13, 4, 5, 18, 7, 17, 8, 9, 10, 11]
const place = (i) => lessonOrder.indexOf(i)
const main = document.querySelector('main'),
  all = lessons.flatMap((l) => l.words),
  key = cloudMode ? cloudProfileKey : browserProfileKey,
  state = { done: [], custom: [], miss: [], days: {} }
try {
  Object.assign(state, cloudMode ? cloudCache.profile : JSON.parse(localStorage.getItem(key)))
} catch {}
let page = 0,
  q,
  timer
const esc = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
function toast(s) {
  clearTimeout(timer)
  note.textContent = s
  note.hidden = false
  timer = setTimeout(() => (note.hidden = true), 4000)
}

function date(i = 0) {
  let d = new Date()
  d.setDate(d.getDate() - i)
  return d.toDateString()
}
function header() {
  let i = state.days[date()] ? 0 : 1,
    n = 0
  while (state.days[date(i++)]) n++
  document.querySelector('nav').innerHTML = ['Learn', 'Practice', 'Words', 'Grammar', 'Notebook']
    .map(
      (s, i) =>
        `<button class="${page === i ? 'active' : ''}" aria-current="${page === i ? 'page' : 'false'}" onclick="show(${i})">${menuIcon(i)}${s}</button>`,
    )
    .join('')
  if (cloudAvailable) {
    let btn = document.getElementById('saveBadge')
    if (!btn) {
      btn = document.createElement('button')
      btn.id = 'saveBadge'
      btn.className = 'badge'
      btn.dataset.cloudStatus = ''
      btn.onclick = storageOptions
      document.querySelector('header').after(btn)
    }
    btn.textContent = cloudNotice
  }
  document.querySelector('.stats').innerHTML =
    `<span title="Day streak">🔥 ${n}</span><span>⚡ ${Object.values(state.days).reduce((a, b) => a + b, 0)} XP</span>`
}
function sound(w) {
  return `<button class="sound" title="Listen in Lithuanian" aria-label="Listen in Lithuanian" data-word="${esc(w)}" onclick="speak(this.dataset.word)"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12"/></svg></button><button class="slow" title="Play slowly" aria-label="Play slowly" data-word="${esc(w)}" onclick="speak(this.dataset.word,.75)">0.75×</button>`
}

const recordings = new Map(
  Object.entries(JSON.parse(document.getElementById('recordings').textContent)).map(([w, data]) => [
    w.toLowerCase(),
    data,
  ]),
)
let player
function stopAudio() {
  if (player) {
    player.pause()
    player = null
  }
  window.speechSynthesis?.cancel()
}
function speak(w, speed = 1) {
  if (take?.rec?.state === 'recording') take.rec.stop()
  document.querySelector('#myVoice audio')?.pause()
  stopAudio()
  const clip = recordings.get(w.trim().toLowerCase())
  if (clip) {
    const audio = (player = new Audio('data:audio/mpeg;base64,' + clip))
    audio.playbackRate = speed
    audio.preservesPitch = true
    audio.play().catch(() => {
      if (player === audio) browserVoice(w, speed)
    })
  } else browserVoice(w, speed)
}
function browserVoice(w, speed) {
  const s = window.speechSynthesis,
    v = s?.getVoices().find((x) => /^lt/i.test(x.lang))
  if (!v) return toast('No recording for this phrase. Try Edge online for Lithuanian speech.')
  const u = new SpeechSynthesisUtterance(w)
  u.lang = 'lt-LT'
  u.voice = v
  u.rate = 0.82 * speed
  u.onerror = (e) => {
    if (!['canceled', 'interrupted'].includes(e.error))
      toast('Speech unavailable. Check your connection and retry.')
  }
  s.speak(u)
}
window.speechSynthesis?.getVoices()
function mix(a) {
  return a
    .map((x) => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1])
}
const studiedWords = () => all.filter(([w]) => state.cards[uid(w)])
function start(i) {
  let words =
    i === -4
      ? dueWords().slice(0, 10)
      : i >= 0
        ? lessons[i].words
        : i === -1
          ? state.custom
          : i === -2
            ? mix(poolWords()).slice(0, 10)
            : [...all, ...state.custom].filter((x) => state.miss.includes(x[0]))
  if (!words.length) return i === -1 ? show(2) : toast('No missed answers to review yet.')
  q = { i, words: mix(words), total: words.length, score: 0, pos: 0 }
  window.scrollTo(0, 0)
  ask()
}
function ask() {
  stopAudio()
  let { i, pos, total, words, score } = q
  if (pos === words.length) {
    q = null
    if (i >= 0) {
      state.activity.vocab = today()
      state.activity.vocabLesson = i
    } else if (state.done.length === lessons.length) state.activity.vocab = today()
    if (i >= 0 && !state.done.includes(i)) state.done.push(i)
    save()
    header()
    main.innerHTML = `<section class="quiz card"><h1>Puiku! 🎉</h1><h2>${i >= 0 ? 'Lesson' : 'Practice'} complete</h2><p>${score} of ${total} correct on the first try · +${score * 2} XP</p><button class="primary" onclick="show()">Continue →</button></section>`
    return
  }
  // Words answered right on three separate days switch from choosing to typing.
  let pair = words[pos],
    typed = state.cards[uid(pair[0])]?.level >= 2,
    d = typed ? 1 : pos % 2
  q.pair = pair
  q.d = d
  q.typed = typed
  q.hinted = false
  q.answer = pair[1 - d]
  q.lock = false
  q.options = mix([
    q.answer,
    ...[...new Set([...mix(words), ...mix(all)].filter((x) => x[d] !== pair[d]).map((x) => x[1 - d]))]
      .filter((x) => x !== q.answer)
      .slice(0, 3),
  ])
  main.innerHTML = `<section class="quiz"><div class="row"><button aria-label="Exit lesson" onclick="show()">✕</button><div class="bar expand"><div style="width:${(100 * pos) / words.length}%"></div></div>${pos + 1}/${words.length}</div><p>${pos >= total ? 'Try again · ' : ''}${typed ? 'You know this one. Type it in Lithuanian' : 'Choose the ' + (d ? 'Lithuanian' : 'English') + ' translation'}</p><h1 style="overflow-wrap:anywhere">${esc(pair[d])} ${d ? '' : sound(pair[0])}</h1>${typed ? typingForm() : q.options.map((x, k) => `<button class="card choice" style="overflow-wrap:anywhere" onclick="answer(${k})">${k + 1} &nbsp; ${esc(x)}</button>`).join('')}<footer aria-live="polite"></footer></section>`
  if (typed) {
    const field = document.getElementById('response')
    document.getElementById('typing').onsubmit = (e) => {
      e.preventDefault()
      if (field.value.trim()) answerTyped(field.value)
    }
    field.focus({ preventScroll: true })
  }
}
function typingForm() {
  return `<form id="typing"><input id="response" lang="lt" aria-label="Lithuanian answer" placeholder="Write in Lithuanian" maxlength="160" autocomplete="off" autocapitalize="off" spellcheck="false"><div class="chips letters">${Array.from(
    'ąčęėįšųūž',
  )
    .map(
      (c) =>
        `<button type="button" onmousedown="event.preventDefault()" onclick="addLetter('${c}')">${c}</button>`,
    )
    .join('')}</div><button class="primary">Check answer</button><button type="button" class="back" onclick="answerTyped('')">Show answer</button></form>`
}
function answerTyped(value) {
  if (!q?.typed || q.lock) return
  // Another word with the same English meaning is also right.
  const right = deck()
    .filter(([, en]) => en === q.pair[1])
    .map(([lt]) => lt)
  const ok = right.some((x) => normalize(x) === normalize(value))
  if (!ok && !q.hinted && right.some((x) => latin(x) === latin(value))) {
    q.hinted = true
    document.querySelector('footer').innerHTML =
      '<div class="retry"><b>Almost! Check the marks.</b><br>Your letters are right. Look for ą, č, ę, ė, į, š, ų, ū or ž.</div>'
    document.getElementById('response').focus()
    document.querySelector('footer').scrollIntoView({ block: 'center' })
    return
  }
  document.getElementById('typing').hidden = true
  settle(ok, value || 'Answer revealed')
}
function answer(k) {
  if (!q || q.typed || k >= q.options.length || q.lock) return
  document.querySelectorAll('.choice').forEach((b, i) => {
    b.disabled = true
    if (q.options[i] === q.answer) b.classList.add('correct')
    else if (i === k) b.classList.add('wrong')
  })
  settle(q.options[k] === q.answer, q.options[k])
}
function settle(ok, guess) {
  q.lock = true
  const w = q.pair[0]
  if (q.pos < q.total) {
    revisit(uid(w), ok)
    if (!ok) logMiss('Vocabulary', q.pair[q.d], guess, q.answer, q.pair.join(' — '))
  }
  if (ok && q.pos < q.total && state.cards[uid(w)]?.level >= 0)
    state.miss = state.miss.filter((x) => x !== w)
  if (!ok) {
    if (!state.miss.includes(w)) state.miss.push(w)
    q.words.push(q.pair)
  } else if (q.pos < q.total) {
    q.score++
    state.days[date()] = (state.days[date()] || 0) + 2
  }
  save()
  header()
  document.querySelector('footer').innerHTML =
    `<b>${ok ? 'Teisingai! Correct!' : 'We’ll try this one again.'}</b> ${sound(w)}${q.typed && !ok ? '<p style="overflow-wrap:anywhere">You wrote: ' + esc(guess) + '</p>' : ''}<p style="overflow-wrap:anywhere">${q.pair.map(esc).join(' — ')}</p><button class="primary" onclick="q.pos++;ask();window.scrollTo(0,0)">Continue →</button>`
  document.querySelector('footer button.primary').scrollIntoView({ block: 'nearest' })
}
document.addEventListener('keydown', (e) => {
  if (!q || e.repeat || document.querySelector('dialog[open]')) return
  if (!q.lock && !q.typed && /^[1-4]$/.test(e.key)) answer(+e.key - 1)
  else if (q.lock && e.key === 'Enter') {
    e.preventDefault()
    document.querySelector('footer .primary')?.click()
  }
})
