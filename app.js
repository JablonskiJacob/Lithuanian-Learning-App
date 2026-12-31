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
for (const [icon, title, , , data] of moreLessons)
  lessons.push({
    icon,
    title,
    color: ['#ffeed4', '#dcf3ed', '#f3e8ff'][lessons.length % 3],
    words: data.split('\n').map((s) => s.split('|').slice(0, 2)),
  })
// A lesson's index is its saved id, so never move or remove one. packList alone sets the study order.
const lessonOrder = packList.flatMap(([, ids]) => ids)
const place = (i) => lessonOrder.indexOf(i)
const main = document.querySelector('main'),
  all = lessons.flatMap((l) => l.words),
  key = cloudMode ? cloudProfileKey : browserProfileKey,
  state = { done: [], custom: [], miss: [], days: {} }
try {
  Object.assign(state, cloudMode ? cloudCache.profile : JSON.parse(localStorage.getItem(key)))
} catch {}
let page = 0,
  lane = null,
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
  // Grammar is page 3 and opens from Explore.
  const open = page === 3 ? 1 : page
  document.querySelector('nav').innerHTML = [
    ['Today', 0],
    ['Explore', 1],
    ['Words', 2],
    ['Notebook', 4],
  ]
    .map(
      ([s, i]) =>
        `<button class="${open === i ? 'active' : ''}" aria-current="${open === i ? 'page' : 'false'}" onclick="show(${i})">${menuIcon(i)}${s}</button>`,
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
  if (!canSpeak(w)) return ''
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
    audio.play()?.catch(() => {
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
