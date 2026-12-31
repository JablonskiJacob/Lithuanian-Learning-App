// The guided lane: one exercise at a time. It runs the daily session, new lessons and word reviews.
// Steps are plain data, so an unfinished daily session can be resumed on the same device.
const plainText = (s) => s.replaceAll('*', '')
const wordsIn = (s) =>
  plainText(s)
    .split(/\s+/)
    .map((x) => x.replace(/[.,!?“”„"]/g, ''))
    .filter(Boolean)
const sentences = new Map()
const addSentence = ([word, , text, en]) => {
  if (text) sentences.set(word, { text: plainText(text), marked: text, form: text.split('*')[1], en })
}
firstSentences.split('\n').forEach((line) => {
  const [word, text, en] = line.split('|')
  addSentence([word, '', text, en])
})
moreLessons.forEach((l) => l[4].split('\n').forEach((line) => addSentence(line.split('|'))))
// A phrase of two words or more is its own sentence.
function sentenceOf([word, en]) {
  return sentences.get(word) || (wordsIn(word).length > 1 ? { text: word, marked: word, en } : null)
}
const lithuanianVoice = () => window.speechSynthesis?.getVoices().some((v) => /^lt/i.test(v.lang))
const canSpeak = (text) => recordings.has(text.trim().toLowerCase()) || lithuanianVoice()
const learned = (word) => !!state.cards[uid(word)]
const knownWell = () => all.filter(([w]) => state.cards[uid(w)]?.level >= 2).length

const sessionSizes = { 10: [12, 3], 20: [20, 5], 30: [30, 7], 50: [45, 10] }
function chunks(list, size) {
  const out = []
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size))
  // One or two leftover words join the last group.
  if (out.length > 1 && out.at(-1).length < 3) out.at(-2).push(...out.pop())
  return out
}
// Meet it, hear it, pick it, build with it, type it.
function newSteps(pairs) {
  return chunks(pairs, 5).flatMap((group) => {
    const step = (t) => (pair) => ({ t, w: pair[0], phase: 'new' })
    const meet = chunks(group, 2).flatMap((few) => [...few.map(step('meet')), ...mix(few).map(step('hear'))])
    const long = (pair) => wordsIn(pair[0]).length > 3
    const tips = lessons.flatMap((l, i) => (group.includes(l.words[0]) ? [{ t: 'tip', i, phase: 'new' }] : []))
    return [
      ...meet,
      ...mix(group).map(step('pick')),
      ...tips,
      ...mix(group.filter((p) => sentenceOf(p) && !long(p))).map(step('build')),
      ...mix(group).map((p) => ({ ...step(long(p) ? 'build' : 'type')(p), last: true })),
    ]
  })
}
function reviewStep(pair, i) {
  const level = state.cards[uid(pair[0])]?.level ?? -1,
    s = sentenceOf(pair),
    long = wordsIn(pair[0]).length > 3
  let t = (today() + i) % 2 ? 'hear' : 'pick'
  if (level === 1 && s && wordsIn(s.text).length > 2) t = 'build'
  if (level >= 2) t = long ? 'build' : s?.form && level % 2 ? 'gap' : 'type'
  return { t, w: pair[0], phase: 'review' }
}
function freshWords(n) {
  return lessonOrder.flatMap((i) => lessons[i].words.filter(([w]) => !learned(w))).slice(0, n)
}
function nextChat() {
  const reached = (i) => Math.max(...chatNeeds[i].map(place))
  const open = chats
    .map((_, i) => i)
    .filter((i) => chatNeeds[i].every((j) => state.done.includes(j)))
    .sort((a, b) => reached(a) - reached(b))
  return open.find((i) => !state.wins['chat' + i]) ?? open[today() % open.length] ?? -1
}
function verbPrompts(n) {
  const tenses = [1, 9, 10].flatMap((lesson, k) => (count(lesson) ? [k] : []))
  const known = conjugations.flatMap((c, v) => (all.some(([w]) => normalize(w) === c[0] && learned(w)) ? [v] : []))
  if (!tenses.length || !known.length) return []
  return mix(known.flatMap((v) => tenses.flatMap((k) => [0, 1, 2, 3, 4, 5].map((p) => ({ t: 'verb', v, p, k, phase: 'grammar' }))))).slice(0, n)
}
function dailyPlan() {
  const [cap, fresh] = sessionSizes[state.goal],
    due = dueWords(),
    next = chapters.findIndex((_, i) => count(i) < 5),
    ready = next >= 0 && !wordsMissing(next).length
  const rules = dueRules().slice(0, 3)
  const grammar = ready
    ? [
        ...(count(next) ? [] : [{ t: 'teach', i: next, phase: 'grammar' }]),
        ...sheet(next)
          .filter((t) => !g.solved[t.id])
          .slice(0, 3)
          .map((t) => ({ t: 'rule', id: t.id, phase: 'grammar' })),
        ...(count(1) === 5 ? verbPrompts(2) : []),
      ]
    : verbPrompts(4)
  return {
    review: due.slice(0, cap),
    rules,
    // A big backlog comes first. New words wait until it shrinks.
    fresh: due.length > cap * 1.5 ? [] : freshWords(fresh),
    grammar,
    chapter: ready ? next : -1,
    chat: nextChat(),
  }
}
function dailySteps(plan) {
  return [
    ...mix(plan.review).map(reviewStep),
    ...plan.rules.map((t) => ({ t: 'rule', id: t.id, phase: 'review' })),
    ...newSteps(plan.fresh),
    ...plan.grammar,
    ...(plan.chat < 0 ? [] : [0, 1, 2].map((j) => ({ t: 'chat', i: plan.chat, j, phase: 'chat' }))),
  ]
}
const minutes = (steps) => Math.max(1, Math.round((steps * 8) / 60))

function openLane(mode, title, steps) {
  if (!steps.length) return toast('Nothing to practice here yet.')
  lane = { mode, title, steps, pos: 0, bad: {}, fresh: [], reviewed: 0, asked: 0, right: 0 }
  laneStep()
}
function startDaily() {
  const saved = unfinishedDaily()
  if (saved) {
    lane = saved
    return laneStep()
  }
  openLane('daily', 'Today’s session', dailySteps(dailyPlan()))
}
function learn(i) {
  const l = lessons[i],
    fresh = l.words.filter(([w]) => !learned(w))
  openLane('lesson', l.title, newSteps(fresh.length ? fresh : l.words))
}
function reviewWords(pairs, title = 'Review') {
  openLane('review', title, mix(pairs).map(reviewStep))
}
function saveLane() {
  if (lane?.mode !== 'daily') return
  try {
    const pos = lane.pos + (lane.answered ? 1 : 0)
    if (pos < lane.steps.length)
      localStorage.setItem(key + '-lane', JSON.stringify({ day: today(), lane: { ...lane, pos, answered: false } }))
    else localStorage.removeItem(key + '-lane')
  } catch {}
}
function unfinishedDaily() {
  try {
    const { day, lane: saved } = JSON.parse(localStorage.getItem(key + '-lane'))
    const usable = (s) => (s.w ? deck().some((p) => p[0] === s.w) : !!s.t)
    return day === today() && saved.pos < saved.steps.length && saved.steps.every(usable) ? saved : null
  } catch {
    return null
  }
}

function tiles(text, extra) {
  const right = wordsIn(text)
  if (!sentenceNames.test(right[0])) right[0] = right[0].toLowerCase()
  const used = right.map(normalize)
  const others = [
    ...new Set(
      mix([...sentences.values()])
        .flatMap((s) => wordsIn(s.text).slice(1))
        .filter((w) => !sentenceNames.test(w) && !used.includes(normalize(w))),
    ),
  ].slice(0, extra)
  return mix([...right, ...others])
}
const sentenceNames = /^(Viln|Kaun|Lietuv(a|oje|os)$|Amerik|Jon|Tom|Egl|Kalėd|Velyk|Naujųjų)/
function choicesFor(pair, d) {
  const same = lessons.find((l) => l.words.includes(pair))?.words || []
  const others = [...mix(same), ...mix(all)].filter((x) => x[0] !== pair[0] && x[1] !== pair[1]).map((x) => x[d])
  return mix([pair[d], ...[...new Set(others)].slice(0, 3)])
}
// What one step shows and accepts. LT and EN text here may be a learner's own phrase, so it is escaped.
function laneView(s) {
  if (s.t === 'tip') {
    const [rule, tip] = bridges[s.i]
    return { label: 'Notice the pattern', head: `<h1>${lessons[s.i].icon} ${lessons[s.i].title}</h1><p class="big">${tip}</p><button class="back" onclick="openGrammar(${rule})">Grammar guide · ${chapters[rule][0]} →</button>` }
  }
  if (s.t === 'teach') {
    const [title, desc, intro] = chapters[s.i]
    return {
      label: 'Grammar · ' + title,
      head: `<h1>${desc}</h1><p>${intro}</p>${scenes[s.i]
        .map((line) => {
          const [lt, en] = line.split('|')
          return `<div class="entry row"><div class="expand"><h3 lang="lt">${marks(lt)}</h3><small>${en}</small></div>${sound(plainText(lt))}</div>`
        })
        .join('')}<details><summary>See the pattern</summary>${chart(s.i)}</details>`,
    }
  }
  if (s.t === 'rule') {
    const t = tasks.find((x) => x.id === s.id)
    return {
      label: 'Grammar · ' + chapters[t.i][0],
      kind: 'Grammar',
      head: `<h1>${t.prompt}</h1>`,
      question: t.prompt,
      options: t.options.length > 1 ? mix(t.options) : null,
      answer: t.answer,
      accept: [t.answer, ...(alternativeAnswers[t.id] || [])],
      why: t.why,
      lesson: t.i,
      hint: chart(t.i),
    }
  }
  if (s.t === 'verb') {
    const [verb, en, ...forms] = conjugations[s.v],
      who = ['Aš', 'Tu', 'Ji', 'Mes', 'Jūs', 'Jie'][s.p],
      when = ['šiandien', 'vakar', 'rytoj'][s.k],
      answer = forms[s.k].split(' ')[s.p]
    const question = `${who} ${when} ___. · ${verb} (${en})`
    return {
      label: 'Verbs · ' + ['present', 'past', 'future'][s.k],
      kind: 'Verb',
      head: `<h1 lang="lt">${who} ${when} ___.</h1><p>Use <b lang="lt">${verb}</b> (${en}). ${['I', 'You, one friend', 'She', 'We', 'You, a group or polite', 'They'][s.p]} · ${['today', 'yesterday', 'tomorrow'][s.k]}</p>`,
      question,
      answer,
      accept: [answer],
      why: `${verb} → ${answer}`,
      lesson: [1, 9, 10][s.k],
      hint: `<table>${['aš', 'tu', 'jis / ji', 'mes', 'jūs', 'jie / jos'].map((p, i) => `<tr><td>${p}</td><td>${i === s.p ? '?' : forms[s.k].split(' ')[i]}</td></tr>`).join('')}</table>`,
    }
  }
  if (s.t === 'chat') {
    const c = chats[s.i],
      [line, en, prompt, right, wrong, why] = c[s.j + 2].split('|'),
      again = !!state.wins['chat' + s.i] && !s.first
    const before = c
      .slice(2, s.j + 2)
      .map((x) => x.split('|'))
      .map((a) => `<div class="bubble" lang="lt">${a[0]}</div><div class="bubble me" lang="lt">${a[3]}</div>`)
      .join('')
    return {
      label: 'Conversation · ' + c[0],
      kind: 'In context',
      head: `<div class="talk">${before}<div class="bubble now" lang="lt">${line} ${sound(line)}</div></div><details><summary>Translate</summary>${en}</details><h2>${prompt}</h2>`,
      say: line,
      question: line + ' · ' + prompt,
      options: again ? null : mix([right, wrong]),
      tiles: again ? tiles(right, 2) : null,
      answer: right,
      accept: [right],
      why,
      after: right,
    }
  }
  const pair = deck().find((p) => p[0] === s.w),
    [lt, en] = pair,
    sentence = sentenceOf(pair)
  const base = { kind: 'Vocabulary', why: `${lt} — ${en}`, after: lt, answer: lt, accept: [lt], pair }
  if (s.t === 'meet')
    return {
      label: 'New word',
      say: lt,
      head: `<h1 lang="lt">${esc(lt)} ${sound(lt)}</h1><p class="big">${esc(en)}</p>${
        sentence?.form
          ? `<div class="example"><div class="row"><h3 class="expand" lang="lt">${marks(sentence.marked)}</h3>${sound(sentence.text)}</div><small>${sentence.en}</small></div>`
          : ''
      }`,
    }
  if (s.t === 'hear') {
    const audible = canSpeak(lt)
    return {
      ...base,
      label: audible ? 'What do you hear?' : 'What does it mean?',
      head: audible
        ? `<button class="listen" aria-label="Play again" data-word="${esc(lt)}" onclick="speak(this.dataset.word)">▶</button><button class="slow" data-word="${esc(lt)}" onclick="speak(this.dataset.word,.75)">0.75×</button>`
        : `<h1 lang="lt">${esc(lt)}</h1>`,
      say: audible ? lt : '',
      question: lt,
      options: choicesFor(pair, 1),
      answer: en,
      accept: [en],
    }
  }
  if (s.t === 'pick')
    return { ...base, label: 'Pick the Lithuanian', head: `<h1>${esc(en)}</h1>`, question: en, options: choicesFor(pair, 0) }
  if (s.t === 'build')
    return {
      ...base,
      label: 'Build the sentence',
      head: `<h1>${esc(sentence.en)}</h1>`,
      question: sentence.en,
      tiles: tiles(sentence.text, wordsIn(sentence.text).length > 4 ? 1 : 2),
      answer: sentence.text,
      accept: [sentence.text],
      after: sentence.text,
    }
  if (s.t === 'gap')
    return {
      ...base,
      label: 'Fill the gap',
      head: `<h1 lang="lt">${sentence.marked.replace(/\*(.*?)\*/, '___')}</h1><p>${sentence.en}</p><p>Use <b lang="lt">${esc(lt)}</b> in the right form.</p>`,
      question: sentence.marked.replace(/\*(.*?)\*/, '___') + ' (' + lt + ')',
      answer: sentence.form,
      accept: [sentence.form],
      why: `${lt} → ${sentence.form} · ${sentence.en}`,
      after: sentence.text,
    }
  return {
    ...base,
    label: 'Type it in Lithuanian',
    head: `<h1>${esc(en)}</h1>`,
    question: en,
    // Another word with the same English meaning is also right.
    accept: deck()
      .filter((p) => p[1] === en)
      .map((p) => p[0]),
  }
}
const marks = (s) => esc(s).replace(/\*(.*?)\*/g, '<mark>$1</mark>')
const letterKeys = () =>
  `<div class="chips letters">${Array.from('ąčęėįšųūž')
    .map((c) => `<button type="button" onmousedown="event.preventDefault()" onclick="addLetter('${c}')">${c}</button>`)
    .join('')}</div>`
const phaseNames = { review: 'Review', new: 'New words', grammar: 'Grammar', chat: 'Conversation' }
let laneNow
function laneStep() {
  releaseVoice()
  stopAudio()
  const s = lane.steps[lane.pos]
  if (!s) return finishLane()
  saveLane()
  document.documentElement.classList.add('inLane')
  // Remember whether a conversation was new when it began, so its last lines keep the same format.
  if (s.t === 'chat' && s.j === 0) {
    const first = !state.wins['chat' + s.i]
    lane.steps.forEach((x) => x.t === 'chat' && x.i === s.i && (x.first = first))
  }
  const v = (laneNow = laneView(s))
  lane.answered = false
  v.picked = []
  const input = v.options
    ? `<div class="choices">${v.options.map((x, k) => `<button class="card choice" onclick="laneAnswer(laneNow.options[${k}],${k})"><span>${k + 1}</span> ${esc(x)}</button>`).join('')}</div>`
    : v.tiles
      ? `<div class="answerLine" id="answerLine" aria-live="polite"></div><div class="tileBank" id="tileBank"></div><button class="primary wide" id="checkTiles" disabled onclick="laneAnswer(laneNow.picked.map((k)=>laneNow.tiles[k]).join(' '))">Check</button>`
      : v.accept
        ? `<form id="laneType"><input id="response" lang="lt" aria-label="Lithuanian answer" placeholder="Write in Lithuanian" maxlength="160" autocomplete="off" autocapitalize="off" spellcheck="false">${letterKeys()}<button class="primary wide">Check</button></form>`
        : `<button class="primary wide" id="laneContinue" onclick="laneNext()">Continue</button>`
  main.innerHTML = `<section class="lane grammar"><div class="row laneTop"><button class="gear" aria-label="Leave this session" onclick="show()">✕</button><div class="bar expand"><div style="width:${(100 * lane.pos) / lane.steps.length}%"></div></div><small>${phaseNames[s.phase]}</small></div>
 <div class="label">${s.retry ? 'Try again · ' : ''}${v.label}</div><div class="laneHead">${v.head}</div>
 <div id="laneInput">${input}${v.accept && !v.options ? `${v.hint ? `<details><summary>Hint</summary>${v.hint}</details>` : ''}<button class="back" onclick="laneAnswer('')">Show answer</button>` : ''}</div><div id="laneResult" aria-live="polite"></div></section>`
  scrollTo(0, 0)
  if (v.tiles) drawTiles()
  const form = document.getElementById('laneType')
  if (form) {
    const field = document.getElementById('response')
    form.onsubmit = (e) => {
      e.preventDefault()
      if (field.value.trim()) laneAnswer(field.value)
    }
    field.focus({ preventScroll: true })
  }
  document.getElementById('laneContinue')?.focus({ preventScroll: true })
  if (v.say && canSpeak(v.say)) speak(v.say)
}
function drawTiles() {
  const v = laneNow,
    tile = (k, action) => `<button type="button" class="tileWord" lang="lt" onclick="${action}(${k})">${esc(v.tiles[k])}</button>`
  document.getElementById('answerLine').innerHTML =
    v.picked.map((k) => tile(k, 'dropTile')).join('') || '<small>Tap the words in order.</small>'
  document.getElementById('tileBank').innerHTML = v.tiles
    .map((x, k) =>
      v.picked.includes(k) ? `<span class="tileWord spent" aria-hidden="true">${esc(x)}</span>` : tile(k, 'takeTile'),
    )
    .join('')
  document.getElementById('checkTiles').disabled = !v.picked.length
}
function takeTile(k) {
  laneNow.picked.push(k)
  drawTiles()
}
function dropTile(k) {
  laneNow.picked = laneNow.picked.filter((x) => x !== k)
  drawTiles()
}
function laneHint(title, text) {
  laneNow.hinted = true
  const box = document.getElementById('laneResult')
  box.innerHTML = `<div class="retry"><b>${title}</b><br>${text}</div>`
  document.getElementById('response')?.focus()
  box.scrollIntoView({ block: 'center' })
}
function laneAnswer(value, k) {
  const v = laneNow,
    s = lane?.steps[lane.pos]
  if (!s || lane.answered || !v.accept) return
  const said = normalize(value),
    ok = v.accept.some((x) => normalize(x) === said)
  if (!ok && value && !v.hinted && !v.options) {
    const letters = (x) => normalize(x).split(' ').sort().join(' ')
    if (v.tiles && letters(value) === letters(v.answer))
      return laneHint('Right words!', 'Now try the most usual order. Lithuanian word order can move, but this is the common one.')
    if (!v.tiles && v.accept.some((x) => latin(x) === latin(value)))
      return laneHint('Almost! Check the marks.', 'Your letters are right. Look for ą, č, ę, ė, į, š, ų, ū or ž.')
  }
  lane.answered = true
  laneScore(s, v, ok, value)
  if (k !== undefined)
    main.querySelectorAll('.choice').forEach((b, i) => {
      b.disabled = true
      if (v.options[i] === v.answer) b.classList.add('correct')
      else if (i === k) b.classList.add('wrong')
    })
  else document.getElementById('laneInput').hidden = true
  document.getElementById('laneResult').innerHTML =
    `<div class="${ok ? 'result' : 'retry'}"><b>${ok ? 'Teisingai!' : v.options ? 'Not quite' : value ? 'Not quite. The answer is' : 'The answer is'}</b>${v.options && ok ? '' : `<h2 lang="lt">${esc(v.answer)}</h2>`}${value && !ok && !v.options ? `<p>You wrote: ${esc(value)}</p>` : ''}<p>${esc(v.why)} ${v.after ? sound(v.after) : ''}</p></div><button class="primary wide" id="laneContinue" onclick="laneNext()">Continue</button>`
  const next = document.getElementById('laneContinue')
  next.focus({ preventScroll: true })
  next.scrollIntoView({ block: 'nearest' })
  if (v.after && s.t !== 'hear' && canSpeak(v.after)) speak(v.after)
}
// Saves what one answer means for review, grammar and the notebook.
function laneScore(s, v, ok, value) {
  if (!s.retry) {
    lane.asked++
    if (ok) {
      lane.right++
      state.days[date()] = (state.days[date()] || 0) + 2
    } else logMiss(v.kind, v.question, value || 'Answer revealed', v.answer, v.why, v.lesson)
  }
  if (!ok && s.t !== 'chat') {
    // Bring it back soon, but never in the middle of a conversation.
    const chat = lane.steps.findIndex((x, i) => i > lane.pos && x.t === 'chat')
    const at = Math.min(lane.pos + 4, chat < 0 ? lane.steps.length : chat)
    lane.steps.splice(at, 0, { ...s, retry: true, last: false })
  }
  if (s.t === 'rule') {
    if (ok) {
      g.solved[s.id] = true
      if (!s.retry) g.review = g.review.filter((x) => x !== s.id)
      const i = tasks.find((t) => t.id === s.id).i
      if (count(i) === 5) {
        state.activity.grammar = today()
        state.activity.grammarLesson = i
      }
    } else if (!g.review.includes(s.id)) g.review.push(s.id)
    if (!s.retry) revisit('g:' + s.id, ok)
  }
  if (s.w && !s.retry) {
    if (!ok) lane.bad[s.w] = true
    if (s.phase === 'review') {
      revisit(uid(s.w), ok)
      lane.reviewed++
    } else if (s.last) finishWord(s.w)
    if (!ok && !state.miss.includes(s.w)) state.miss.push(s.w)
    else if (ok && !lane.bad[s.w]) state.miss = state.miss.filter((x) => x !== s.w)
  }
  if (s.t === 'chat' && s.j === 2) {
    state.wins['chat' + s.i] = true
    state.activity.culture = today()
  }
  save()
  header()
  saveLane()
}
function finishWord(w) {
  if (!learned(w)) lane.fresh.push(w)
  revisit(uid(w), !lane.bad[w])
  lessons.forEach((l, i) => {
    if (!l.words.some((p) => p[0] === w) || !l.words.every((p) => learned(p[0]))) return
    if (!state.done.includes(i)) state.done.push(i)
    state.activity.vocab = today()
    state.activity.vocabLesson = i
  })
}
function laneNext() {
  if (!lane) return
  lane.pos++
  lane.answered = false
  laneStep()
}
function finishLane() {
  const { mode, title, fresh, reviewed, asked, right } = lane
  if (mode === 'daily') {
    state.activity.daily = today()
    try {
      localStorage.removeItem(key + '-lane')
    } catch {}
  }
  lane = null
  save()
  header()
  main.innerHTML = `<section class="lane grammar finish"><div class="label">${title}</div><h1>Puiku! 🎉</h1><p class="big">${asked ? `${right} of ${asked} right on the first try.` : 'All done.'}</p>
 <div class="tally"><div><b>${fresh.length}</b><small>new words</small></div><div><b>${reviewed}</b><small>reviewed</small></div><div><b>${knownWell()}</b><small>known well</small></div></div>
 ${fresh.length ? `<div class="chips">${fresh.map((w) => `<button onclick="wordInfo(${all.findIndex((p) => p[0] === w)})">${esc(w)}</button>`).join('')}</div><p>These come back for review, starting tomorrow.</p>` : ''}
 <button class="primary wide" onclick="show(0)">Finish</button></section>`
  scrollTo(0, 0)
}
document.addEventListener('keydown', (e) => {
  if (!lane || lane.answered || !laneNow?.options || e.repeat || document.querySelector('dialog[open]')) return
  const k = +e.key - 1
  if (/^[1-4]$/.test(e.key) && k < laneNow.options.length) laneAnswer(laneNow.options[k], k)
})
