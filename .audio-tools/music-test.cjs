const { JSDOM } = require('jsdom')
const fs = require('fs'),
  assert = require('node:assert/strict')
const errors = []
const dom = new JSDOM(fs.readFileSync('index.html', 'utf8'), {
  url: 'https://example.test/app/#music',
  runScripts: 'dangerously',
  beforeParse(w) {
    w.addEventListener('error', (e) => errors.push(e.error))
    w.scrollTo = w.HTMLElement.prototype.scrollIntoView = () => {}
    w.HTMLMediaElement.prototype.pause = () => {}
  },
})
const w = dom.window
w.assert = assert
w.eval(`
assert.equal(main.querySelectorAll('.coverBtn').length,3)
show(0)
main.querySelector('.musicLink').click()
assert.equal(tracks.length,3)
for(const word of trackSpeech)assert.ok(recordings.has(word.toLowerCase()),word)
function solve(correct){
 const options=[...main.querySelectorAll('#answers button')]
 assert.equal(options.length,3)
 options.find(b=>b.textContent!==correct).click()
 assert.ok(main.querySelector('.retry'))
 options.find(b=>b.textContent===correct).click()
 assert.ok(main.querySelector('#reply .result'))
}
for(const [i,t] of tracks.entries()){
 musicRoom()
 main.querySelectorAll('.coverBtn')[i].click()
 assert.equal(main.querySelector('iframe'),null)
 main.querySelector('.loadSong').click()
 assert.ok(main.querySelector('iframe').src.includes(t.video))
 solve(t.questions[0][1])
 main.querySelector('#reply .primary').click()
 const buttons=main.querySelectorAll('.lyric button')
 assert.equal(buttons.length,t.gloss.length)
 buttons.forEach((b,j)=>{b.click();assert.equal(document.getElementById('gloss').textContent,t.gloss[j])})
 main.querySelector('#lessonBody .primary').click()
 for(let j=1;j<4;j++){
 solve(t.questions[j][1])
 main.querySelector('#reply .primary').click()
 }
 assert.equal(songCount(i),4)
 main.querySelector('.pathChoice').click()
 for(const [j,p] of t.paths.entries()){
 solve(p[5])
 assert.ok(document.getElementById('reply').textContent.includes(p[9]))
 if(j===0)main.querySelector('#reply .primary').click()
 }
 assert.equal(endingCount(i),2)
}
validBackup(state)
const score=state.days[date()]
trackPage(0,0);solve(tracks[0].questions[0][1])
assert.equal(state.days[date()],score)
trackPage(0,1)
`)
let stopped = 0,
  revoked = 0
const stream = { getTracks: () => [{ stop: () => stopped++ }] }
w.navigator.mediaDevices = { getUserMedia: async () => stream }
w.MediaRecorder = class {
  start() {
    this.state = 'recording'
  }
  stop() {
    this.state = 'inactive'
    this.ondataavailable({ data: new w.Blob(['test']) })
    this.onstop()
  }
}
w.URL.createObjectURL = () => 'blob:demo'
w.URL.revokeObjectURL = () => revoked++
;(async () => {
  await w.recordTitle()
  await w.recordTitle()
  assert.equal(stopped, 1)
  assert.ok(w.document.querySelector('#myVoice audio'))
  w.show(0)
  assert.equal(revoked, 1)
  w.trackPage(1, 1)
  await w.recordTitle()
  w.show(3)
  assert.ok(stopped >= 2)
  w.trackPage(2, 1)
  w.navigator.mediaDevices.getUserMedia = () => Promise.reject(Error('No permission'))
  await w.recordTitle()
  assert.match(w.document.getElementById('micStatus').textContent, /permission/)
  assert.equal(errors.length, 0)
  console.log(
    'PASS 3 music lessons, 12 questions, 6 story paths, recording lifecycle, denied permission, XP and audio',
  )
  w.close()
})()
