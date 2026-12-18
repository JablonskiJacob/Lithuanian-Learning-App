function sleeve(i) {
  const art = [
    '<circle cx="88" cy="70" r="49" fill="#ffb483"/><path d="M0 120L26 38l10 47 19-34 5 51 22-24 8 19 24-53 6 28 22-55 18 43v100H0" fill="#262540"/><path fill="#fa966a" d="M50 110l20 5-6 4zm60 0-20 5 6 4z"/>',
    '<circle cx="81" cy="68" r="49" fill="#ffda9e"/><path d="M0 110q70-59 160-20v70H0" fill="#875e96"/><path d="M0 106q90 28 160-18v72H0" fill="#473861"/><g transform="rotate(-14 80 80)"><path d="M37 49h86v58H37z" fill="#fff3da"/><path d="m37 49 43 37 43-37" stroke="#d27981" stroke-width="3" fill="none"/><circle cx="80" cy="82" r="8" fill="#cf5265"/></g>',
    '<circle cx="88" cy="64" r="43" fill="#ffdc73"/><path d="M0 64q30-12 74 13t86-12v95H0" fill="#75c9b9"/><path d="M0 91q31 22 90 0t70 7v62H0" fill="#348d89"/><path d="M0 115q40-15 95 2t65 6v37H0" fill="#1b555b"/><path d="M18 63h43m48-12h32M54 86h72M12 105h60" stroke="white" stroke-width="4" stroke-linecap="round" opacity=".8"/>',
  ]
  return `<svg class="sleeve" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" fill="${['#bd4754', '#d199b4', '#d1edda'][i]}"/>${art[i]}</svg>`
}
const songCount = (i) => tracks[i].questions.filter((_, j) => state.wins['track' + i + '-' + j]).length
const endingCount = (i) => tracks[i].paths.filter((_, j) => state.wins['ending' + i + '-' + j]).length
function musicLink() {
  return `<button class="musicLink" onclick="musicRoom()"><span class="disc">♫</span><span class="expand"><b>Learn with music</b><small>Jessica Shy · Paulina Paukštaitytė</small></span><span>→</span></button>`
}
function musicRoom() {
  activity(
    `<div class="label">Listening room · Vol. 01</div><h1>Learn with music</h1><p>Play a song, unpack a line and try the same grammar in a story. Choose a cover to begin.</p><div class="albums">${tracks.map((t, i) => `<section class="card"><button class="coverBtn" onclick="trackPage(${i})">${sleeve(i)}<small>0${i + 1} · ${t.artist}</small><h2>${t.title}</h2><span>${t.topic} →</span></button>${meter(songCount(i), 4)}<small>${songCount(i)} of 4 solved · ${endingCount(i)} of 2 endings</small><button class="back" onclick="trackPage(${i},3)">Read “${t.story}” →</button></section>`).join('')}</div><small>Music plays through YouTube when you choose to load it. The spoken examples and original stories work offline.</small>`,
  )
}
function trackPage(i, tab = 0) {
  const t = tracks[i]
  activity(`<div class="musicPage"><button class="back" onclick="musicRoom()">♫ All songs</button>
 <div class="trackHead">${sleeve(i)}<div><div class="label">${t.artist}</div><h1>${t.title}</h1><span>${t.theme}</span></div></div>
 <div class="chips trackNav">${['Listen', 'Decode', 'Practice', 'Story'].map((s, j) => `<button aria-pressed="${tab === j}" onclick="trackPage(${i},${j})">${s}</button>`).join('')}</div>
 <section class="card" id="lessonBody"></section></div>`)
  const body = document.getElementById('lessonBody')
  if (tab === 0) {
    body.innerHTML = `<div class="label">First listen</div><h2>${t.topic}</h2><p>${t.cue}</p>
 <div id="recordPlayer"><button class="loadSong" onclick="loadSong(${i})"><span class="disc">▶</span>Load YouTube player</button></div>
 <p><a target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v=${t.video}">Open song on YouTube ↗</a></p><div id="songCheck"></div>`
    songCheck(i, 0)
  } else if (tab === 1) {
    body.innerHTML = `<div class="label">A line from the song</div>
 <div class="lyric" lang="lt">${t.excerpt
   .split(' ')
   .map((w, j) => `<button aria-pressed="false" onclick="explainWord(${i},${j})">${w}</button>`)
   .join(' ')}</div>
 <small>Tap a word to see what it does.</small><div class="result" id="gloss" aria-live="polite"></div>
 <details><summary>Reveal the English translation</summary><p>${t.translation}</p></details>
 <p><a href="${t.source}" target="_blank" rel="noopener noreferrer">Source · ${t.artist} ↗</a></p>
 <h2>How it works</h2><p>${t.pattern}</p>
 <div class="label">Try it in everyday speech</div>
 ${t.compare.map(([lt, en]) => `<div class="entry row"><div class="expand"><h3 lang="lt">${lt}</h3><small>${en}</small></div>${sound(lt)}</div>`).join('')}
 <section class="echo"><h3>Say the title aloud</h3><p>${t.tip}</p><div class="row"><b lang="lt">${t.title}</b>${sound(t.title)}</div>
 <p><small>Record up to 12 seconds and compare by ear. Your recording stays in memory on this device and clears when you leave this screen.</small></p>
 <button id="micStart" class="badge" onclick="recordTitle()">● Record my voice</button><div id="micStatus" role="status"></div><div id="myVoice"></div></section>
 <button class="primary" onclick="trackPage(${i},2)">Try the worksheet →</button>`
    explainWord(i, 0)
    linkTerms()
  } else if (tab === 2) {
    body.innerHTML = '<div id="songCheck"></div>'
    songCheck(i, 1)
  } else storyScene(i)
}
function loadSong(i) {
  const t = tracks[i]
  document.getElementById('recordPlayer').innerHTML =
    `<iframe src="https://www.youtube-nocookie.com/embed/${t.video}?playsinline=1" referrerpolicy="strict-origin-when-cross-origin" title="${t.artist} · ${t.title}" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`
}
function explainWord(i, j) {
  main.querySelectorAll('.lyric button').forEach((b, k) => b.setAttribute('aria-pressed', k === j))
  document.getElementById('gloss').textContent = tracks[i].gloss[j]
}
function songCheck(i, j) {
  const [prompt, right, x, y, why] = tracks[i].questions[j]
  const target = document.getElementById('songCheck')
  target.innerHTML = `${j ? '<div class="label">Worksheet · ' + j + ' of 3</div>' : ''}<h3>${prompt}</h3><div class="chips" id="answers">${buttons([right, x, y])}</div><div id="reply" aria-live="polite"></div>`
  const next = !j ? `trackPage(${i},1)` : j === 3 ? `trackPage(${i},3)` : `songCheck(${i},${j + 1})`
  pick(
    right,
    why,
    prompt,
    'track' + i + '-' + j,
    `<button class="primary" onclick="${next}">${!j ? 'Decode the line' : j === 3 ? 'Begin story' : 'Continue'} →</button>`,
  )
}
function readLine(lt, en) {
  return `<div class="storyLine"><h3 lang="lt">${lt}</h3><div class="row">${sound(lt)}<details><summary>Translate</summary>${en}</details></div></div>`
}
function storyScene(i, branch = -1) {
  const t = tracks[i],
    target = document.getElementById('lessonBody'),
    p = t.paths[branch]
  target.innerHTML = `<div class="label">Original story · ${endingCount(i)}/2 endings</div><h2>${t.story}</h2>${readLine(...t.storyIntro)}
 ${
   !p
     ? `<h3>What do you do?</h3>${t.paths.map((a, j) => `<div class="row optionSound"><button class="caseRow pathChoice" onclick="storyScene(${i},${j})">${a[0]} <span>${state.wins['ending' + i + '-' + j] ? '✓' : '→'}</span></button>${sound(a[0])}</div>`).join('')}<details><summary>Help me choose</summary><p>${t.paths.map((a) => a[0] + ' · ' + a[1]).join('<br>')}</p></details>`
     : `
 <div class="bubble me">${p[0]}</div>${readLine(p[2], p[3])}
 <h3>${p[4]}</h3><div id="answers" class="chips">${buttons(p.slice(5, 8))}</div><div id="reply" aria-live="polite"></div>`
 }`
  if (p)
    pick(
      p[5],
      p[8],
      p[4],
      'ending' + i + '-' + branch,
      `<div class="label">Ending ${branch + 1}</div>${readLine(p[9], p[10])}<button class="primary" onclick="storyScene(${i},${1 - branch})">Try the other path →</button><button class="back" onclick="musicRoom()">Back to the listening room</button>`,
    )
  linkTerms()
}
let take = null
function releaseVoice() {
  const last = take
  take = null
  const listen = document.querySelector('#myVoice audio')
  if (listen) listen.pause()
  if (!last) return
  clearTimeout(last.timer)
  if (last.rec?.state === 'recording') last.rec.stop()
  last.stream?.getTracks().forEach((t) => t.stop())
  if (last.url) URL.revokeObjectURL(last.url)
}
async function recordTitle() {
  const button = document.getElementById('micStart'),
    message = document.getElementById('micStatus'),
    output = document.getElementById('myVoice')
  if (take?.rec?.state === 'recording') {
    take.rec.stop()
    return
  }
  releaseVoice()
  stopAudio()
  output.replaceChildren()
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
    message.textContent =
      'Recording needs a supported browser and HTTPS. You can still repeat the title aloud.'
    return
  }
  const current = (take = {})
  try {
    button.disabled = true
    message.textContent = 'Waiting for microphone access…'
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    if (take !== current || !button.isConnected) {
      stream.getTracks().forEach((t) => t.stop())
      return
    }
    current.stream = stream
    const rec = (current.rec = new MediaRecorder(stream)),
      chunks = []
    rec.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data)
    }
    rec.onerror = () => {
      if (take === current) {
        releaseVoice()
        message.textContent = 'Recording stopped. Please try again.'
        button.textContent = 'Record again'
      }
    }
    rec.onstop = () => {
      clearTimeout(current.timer)
      stream.getTracks().forEach((t) => t.stop())
      if (current !== take || !button.isConnected) return
      button.textContent = 'Record again'
      if (!chunks.length) {
        message.textContent = 'No audio captured. Try again.'
        return
      }
      const audio = document.createElement('audio')
      audio.controls = true
      audio.src = current.url = URL.createObjectURL(
        new Blob(chunks, { type: rec.mimeType || chunks[0].type }),
      )
      audio.onplay = stopAudio
      output.replaceChildren(audio)
      message.textContent = 'Play your take, then listen to the example again.'
    }
    rec.start()
    button.disabled = false
    button.textContent = '■ Stop recording'
    message.textContent = 'Recording · 12 seconds maximum'
    current.timer = setTimeout(() => {
      if (rec.state === 'recording') rec.stop()
    }, 12000)
  } catch {
    if (current === take) {
      releaseVoice()
      button.disabled = false
      button.textContent = 'Try microphone again'
      message.textContent = 'Couldn’t start recording. Check microphone permission or practice aloud.'
    }
  }
}
window.addEventListener('pagehide', releaseVoice)
document.addEventListener('visibilitychange', () => {
  if (document.hidden && take?.rec?.state === 'recording') take.rec.stop()
})
