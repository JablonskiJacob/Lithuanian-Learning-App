const alphabet = [
  'A|Ausis|ear',
  'Ą|Ką|what (object)',
  'B|Bitė|bee',
  'C|Cukrus|sugar',
  'Č|Čia|here',
  'D|Diena|day',
  'E|Ežeras|lake',
  'Ę|Dėžę|box (object)',
  'Ė|Ėriukas|lamb',
  'F|Filmas|film',
  'G|Gatvė|street',
  'H|Himnas|anthem',
  'I|Inkstas|kidney',
  'Į|Įvartis|goal',
  'Y|Yra|is / are',
  'J|Jūra|sea',
  'K|Katė|cat',
  'L|Lietus|rain',
  'M|Mama|mom',
  'N|Namas|house',
  'O|Obuolys|apple',
  'P|Pienas|milk',
  'R|Rytas|morning',
  'S|Saulė|sun',
  'Š|Šuo|dog',
  'T|Tiltas|bridge',
  'U|Upė|river',
  'Ų|Knygų|of books',
  'Ū|Ūkis|farm',
  'V|Vėjas|wind',
  'Z|Zuikis|hare',
  'Ž|Žuvis|fish',
].map((x) => x.split('|'))
function sounds() {
  activity(`<div class="label">A0 · Sounds</div><h1>Hear the alphabet</h1><p>Pick a letter to hear a whole word. Watch for the highlighted spelling.</p>
 <div class="study"><section class="card"><div class="alphabet">${alphabet.map(([a], i) => `<button onclick="sayLetter(${i})">${a}</button>`).join('')}</div><div id="hearLetter" class="result"></div><button class="primary" onclick="drill('sounds')">Listening check →</button></section>
 <aside class="card"><h3>Listen for the difference</h3>${[
   [
     'Long and short',
     'I and u are short vowels. Y and į are long, as are ū and ų. Hold the sound longer. A tail like ą marks a long vowel in modern standard Lithuanian.',
     'Jis Yra Upė Ūkis',
   ],
   [
     'Consonants',
     'C sounds like ts, č like ch in chat, š like sh and ž like the s in vision. J sounds like English y in yes.',
     'Cukrus Čia Šuo Žuvis Jūra',
   ],
   [
     'One syllable',
     'Glide between the vowels in ai, au, ie and uo without splitting them into separate syllables.',
     'Vaikas Paukštis Pienas Duona',
   ],
   [
     'Soft consonants',
     'Compare the l in labas with the softer l in liepa. Before back vowels, i can mark softness without making a separate syllable, as in siūlas.',
     'Labas Liepa Siūlas',
   ],
   [
     'Stress',
     'Stress moves between words and sometimes between forms. Compare LA-bas and la-BAI. Ordinary spelling usually leaves stress unmarked. Listen, repeat, then compare at normal speed.',
     'Labas Labai',
   ],
 ]
   .map(
     ([t, p, ws]) =>
       `<details><summary>${t}</summary><p>${p}</p>${ws
         .split(' ')
         .map((w) => `<div class="row entry"><b class="expand">${w}</b>${sound(w)}</div>`)
         .join('')}</details>`,
   )
   .join(
     '',
   )}<p><a href="https://www.cambridge.org/core/journals/journal-of-the-international-phonetic-association/article/standard-lithuanian/EC7F33EC51FCE8F7142A63D99C38199D" target="_blank" rel="noopener">Standard Lithuanian pronunciation guide ↗</a></p></aside></div>`)
  sayLetter(0, false)
}
function sayLetter(i, play = true) {
  const [a, w, en] = alphabet[i],
    j = w.toUpperCase().indexOf(a)
  main.querySelectorAll('.alphabet button').forEach((b, k) => b.setAttribute('aria-pressed', k === i))
  document.getElementById('hearLetter').innerHTML =
    `<div class="entry row"><h2 class="expand">${w.slice(0, j)}<mark>${w[j]}</mark>${w.slice(j + 1)}</h2>${sound(w)}</div>${en}`
  if (play) speak(w)
}
function culture(i = 0) {
  const [name, line, en, prompt, correct, wrong, why, lesson, source] = people[i]
  activity(`<div class="label">Field notes · ${['Lithuanian pop', 'Basketball', 'Football'][i >> 1]}</div><h1>Lithuania up close</h1>
 <div class="chips">${people.map(([n], k) => `<button aria-pressed="${i === k}" onclick="culture(${k})">${state.wins['artist' + k] ? '✓ ' : ''}${n}</button>`).join('')}</div>
 <div class="study"><div class="card"><div class="row entry"><h2 lang="lt" class="expand">${line}</h2>${sound(line)}</div><p>${en}</p><h3>${prompt}</h3><div id="answers" class="chips">${buttons([correct, wrong])}</div><div id="reply" aria-live="polite"></div></div>
 <aside class="card feature f${i >> 1}"><div class="poster">${['♫', '🏀', '⚽'][i >> 1]}</div><h2>${name}</h2><p>${['Elayork and Jessica Shy · Listen for the song title in the sentence.', 'Spot the owner of a song.', 'Follow the names of the player you see.', 'Cheer from the stands.', 'Look back at a striker’s playing days.', 'Read about a Lithuanian striker.'][i]}</p><a href="${source}" target="_blank" rel="noopener">${i === 0 ? 'Listen to the song' : 'Artist or player profile'} ↗</a></aside></div>`)
  pick(
    correct,
    why,
    prompt,
    'artist' + i,
    `<button class="primary" onclick="culture(${(i + 1) % 6})">Next profile →</button><button class="back" onclick="openGrammar(${lesson})">Explore the rule →</button>`,
    lesson,
  )
}
function buttons(options) {
  return mix(options)
    .map((x) => `<button>${esc(x)}</button>`)
    .join('')
}
function pick(correct, why, prompt, id, next, lesson = -1, voice = false) {
  const reply = document.getElementById('reply')
  for (const button of main.querySelectorAll('#answers button'))
    button.onclick = () => {
      const answer = button.textContent
      if (answer !== correct) {
        button.disabled = true
        button.classList.add('wrong')
        logMiss('In context', prompt, answer, correct, why, lesson)
        save()
        reply.innerHTML = '<div class="retry">Try again. ' + why + '</div>'
        return
      }
      if (voice && canSpeak(correct)) speak(correct)
      if (!state.wins[id]) {
        state.wins[id] = true
        earn('culture')
      }
      document.getElementById('answers').innerHTML = '<h3>✓ ' + esc(correct) + '</h3>'
      reply.innerHTML = '<div class="result">' + why + '</div>' + next
    }
}
function conversations() {
  activity(
    `<h1>Conversations</h1><p>Choose what to say next. Open a translation if you need it.</p>${chats.map(([title, icon], i) => card(icon, title, 'Three exchanges · ' + (state.wins['chat' + i] ? 'Completed' : 'Listen and reply'), 'talk(' + i + ')')).join('')}`,
  )
}
function talk(i, j = 0) {
  const c = chats[i],
    last = j === c.length - 3
  const [line, en, prompt, correct, wrong, why] = c[j + 2].split('|')
  activity(`<div class="work"><div class="label">Conversation · ${j + 1} / 3</div><h1>${c[1]} ${c[0]}</h1>
 ${c
   .slice(2, j + 2)
   .map((x) => {
     const a = x.split('|')
     return `<div class="bubble">${a[0]}</div><div class="bubble me">${a[3]}</div>`
   })
   .join('')}
 <section class="card"><div class="row entry"><h2 class="expand">${line}</h2>${sound(line)}</div><details><summary>Translate</summary>${en}</details><p>${prompt}</p>
 <div class="chips" id="answers">${buttons([correct, wrong])}</div><div id="reply" aria-live="polite"></div></section></div>`)
  pick(
    correct,
    why,
    line + ' · ' + prompt,
    'chat' + i + (last ? '' : '-' + j),
    last
      ? '<button class="primary" onclick="conversations()">Finish conversation →</button>'
      : `<button class="primary" onclick="talk(${i},${j + 1})">Continue →</button>`,
    -1,
    true,
  )
  if (canSpeak(line)) speak(line)
}
