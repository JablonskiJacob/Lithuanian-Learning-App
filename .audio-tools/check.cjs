const { JSDOM } = require('jsdom'),
  assert = require('node:assert/strict'),
  fs = require('fs')
const errors = []
const dom = new JSDOM(fs.readFileSync('index.html', 'utf8'), {
  url: 'https://example.test/',
  runScripts: 'dangerously',
  beforeParse(w) {
    w.scrollTo = () => {}
    w.HTMLElement.prototype.scrollIntoView = () => {}
    w.Audio = class {
      constructor(src) {
        assert.ok(src.startsWith('data:audio/mpeg;base64,'))
      }
      play() {
        return Promise.resolve()
      }
      pause() {}
    }
    w.HTMLDialogElement.prototype.showModal = function () {
      this.open = true
    }
    w.confirm = () => true
    w.addEventListener('error', (e) => {
      errors.push(e.error)
      console.error(e.error)
    })
    w.localStorage.setItem(
      'labas-v1',
      JSON.stringify({
        done: [0],
        days: {},
        miss: [],
        custom: [['Pasimatysime', 'See you later']],
        grammar: { review: [], solved: {}, draft: {}, last: 0 },
      }),
    )
  },
})
const w = dom.window
w.assert = assert
w.eval(`
assert.equal(lessons.length,21)
assert.equal(all.length,131)
assert.deepEqual([...lessonOrder].sort((a,b)=>a-b),lessons.map((_,i)=>i))
assert.deepEqual(['First greetings','At the café','Counting to ten','Things around you','In the kitchen','Useful sentences'].map(t=>lessons.findIndex(l=>l.title===t)),[0,3,4,14,19,20])
assert.equal(wordsFor.length,chapters.length)
wordsFor.forEach((ids,i)=>ids.forEach(j=>assert.ok(place(j)<(i<4?6:12),'words before grammar '+i)))
assert.equal(new Set(all.map(x=>x[0])).size,all.length)
assert.equal(state.custom[0][0],'Pasimatysime')
assert.equal(dueWords().length,6)
assert.equal(document.querySelectorAll('nav button').length,5)
assert.equal(state.done[0],0)
for(let [word] of all)assert.ok(recordings.has(word.toLowerCase()),word)
for(let c of chats)for(let line of c.slice(2))for(let i of [0,3])assert.ok(recordings.has(line.split('|')[i].toLowerCase()))
for(let p of people)assert.ok(recordings.has(p[1].toLowerCase()))
for(let [a,w] of alphabet){assert.ok(recordings.has(w.toLowerCase()));assert.ok(w.toUpperCase().includes(a))}
for(let j=0;j<5;j++){show(j);for(let el of main.querySelectorAll('[onclick]'))assert.equal(typeof el.onclick,'function',el.outerHTML)}
show(2);filterBook('knygą');assert.match(main.textContent,/Knyga/)
for(let x of paradigms)assert.ok(all.find(p=>p[0]===x.word),x.word)
wordInfo(0);document.getElementById('dictionary').open=false
for(let i=0;i<lessons.length;i++){preview(i);assert.ok(main.querySelector('button.primary'))}
show(0);start(-4)
let w0=q.pair[0]
answer(q.options.findIndex(x=>x!==q.answer))
while(q){main.querySelector('footer .primary').click();if(q)answer(q.options.indexOf(q.answer))}
assert.ok(state.miss.includes(w0))
assert.equal(dueWords().length,0)
assert.equal(state.cards[uid(w0)].due,today()+1)
assert.equal(state.cards[uid(w0)].level,-1)
revisit(uid(w0),true);assert.equal(state.cards[uid(w0)].level,-1)
let sample=state.cards[uid(w0)];sample.last--;revisit(uid(w0),true)
assert.equal(state.cards[uid(w0)].level,0)
show(3);review(true);assert.match(main.textContent,/Who is here/)
worksheet(0);checkWork('esi');checkWork('yra');advance()
assert.ok(g.review.includes('0-0'))
for(let i=0;i<12;i++){
 readLesson(i);worksheet(i)
 while(session.index<5){
 if(!session.t)throw Error('task')
 checkWork(session.t.answer);assert.ok(session.done);advance()
 }
}
assert.equal(progress(),60)
review();checkWork('yra');advance();assert.equal(g.review.length,0)
for(let j=0;j<6;j++){
 culture(j);[...main.querySelectorAll('#answers button')].find(b=>b.textContent===people[j][4]).click()
 assert.ok(state.wins['artist'+j])
 for(let k=0;k<3;k++){
 talk(j,k)
 const right=chats[j][k+2].split('|')[3]
 ;[...main.querySelectorAll('#answers button')].find(b=>b.textContent===right).click()
 }
 assert.ok(state.wins['chat'+j])
}
sounds();alphabet.forEach((a,i)=>sayLetter(i))
pathway()
for(let mode of ['cases','listen','hear','build','sounds',0,1,2,3]){
 if(typeof mode==='number')drill('test',mode);else drill(mode)
 while(run.pos<run.items.length){
 const t=run.items[run.pos]
 if(t.options)[...main.querySelectorAll('#picks button')].find(b=>b.textContent===t.answer).click()
 else{document.getElementById('response').value=t.answer;main.querySelector('form').requestSubmit()}
 assert.equal(run.score,run.pos+1)
 main.querySelector('#result .primary').click()
 }
}
for(let i=0;i<4;i++)assert.equal(state.tests[i],100)
assert.ok(state.wins.sounds)
for(let x=0;x<216;x++)assert.ok(!construct(x%3,Math.floor(x/3)%6,Math.floor(x/18)%3,Math.floor(x/54)).answer.includes('undefined'))
validBackup(JSON.parse(JSON.stringify(state)))
assert.throws(()=>validBackup({...state,goal:'<img>'}))
assert.throws(()=>validBackup({...state,grammar:null}))

show(1);workshop()
document.getElementById('pattern').value='1';document.getElementById('time').value='2'
document.getElementById('configure').requestSubmit()
assert.ok(run.items.every(x=>x.pieces[1]==='rytoj'&&x.pieces[2].startsWith('skaitys')))
grade('wrong')
assert.equal(run.score,0)
readLesson(4);assert.ok(main.querySelector('button.term'))
assert.ok(main.querySelector('button.term').textContent.length)
show(4);assert.match(main.textContent,/My corrections/)
show(0);console.log('Complete',all.length,progress(),recordings.size)
`)
for (const clip of w.eval('Array.from(recordings.values())')) {
  const data = Buffer.from(clip, 'base64')
  assert.ok(data.length > 1500)
  assert.equal(data.length % 144, 0)
  for (let i = 0; i < data.length; i += 144) {
    assert.equal(data[i], 255)
    assert.equal(data[i + 1] & 224, 224)
  }
}

w.eval(`
const id='g:1-0'
delete state.cards[id]
for(const delay of [1,3,7,14,30,60,60]){
 revisit(id,true);assert.equal(state.cards[id].due,today()+delay)
 state.cards[id].last=today()-1
}
revisit(id,false);assert.equal(state.cards[id].due,today()+1)
assert.ok(localStorage.getItem(key+'-snapshot'))
validBackup(JSON.parse(localStorage.getItem(key+'-snapshot')))
localStorage.setItem(key+'-stamp',String(today()-1))
const previous=localStorage.getItem(key)
save()
assert.equal(localStorage.getItem(key+'-snapshot'),previous)
state.custom.push(['<img src=x onerror=alert(1)>','Text'])
show(2);assert.equal(main.querySelectorAll('img').length,0)
`)
w.eval(`
state.activity={}
show(0)
assert.match(main.textContent,/First greetings|Being polite/)
start(1)
while(q){answer(q.options.indexOf(q.answer));main.querySelector('footer .primary').click()}
show(0)
assert.match(main.querySelector('.grid section').querySelector('.lesson').textContent,/Being polite|Review/)
assert.equal(state.activity.vocabLesson,1)
`)
w.eval(`
// Known words are typed. Missing marks give one hint, and a real miss returns to multiple choice.
const typeIt=(word)=>{document.getElementById('response').value=word;document.getElementById('typing').requestSubmit()}
const kept=copy(state),pairA=all.find(x=>x[0]==='Ačiū')
const askOne=(level)=>{state.cards[uid('Ačiū')]={level,last:today()-9,due:today()};q={i:-4,words:[pairA],total:1,score:0,pos:0};ask()}
askOne(1);assert.ok(!q.typed&&main.querySelector('.choice'))
askOne(2);assert.ok(q.typed&&!main.querySelector('.choice'))
document.dispatchEvent(new window.KeyboardEvent('keydown',{key:'1',bubbles:true}));assert.ok(!q.lock)
typeIt('aciu');assert.ok(!q.lock);assert.match(main.textContent,/Almost! Check the marks/)
typeIt('ačiū');assert.ok(q.lock);assert.equal(q.score,1);assert.equal(state.cards[uid('Ačiū')].level,3)
askOne(2);const notesBefore=state.notes.length;typeIt('labas');assert.ok(q.lock);assert.equal(state.notes.length,notesBefore+1)
assert.equal(state.notes[0].guess,'labas');assert.equal(state.notes[0].question,'Thank you')
assert.equal(q.words.length,2);q.pos++;ask();assert.ok(!q.typed&&main.querySelector('.choice'))
askOne(2);answerTyped('');assert.equal(state.notes[0].guess,'Answer revealed')
// Grammar waits for its words, unless the learner has already started it.
state.done=[0];g.solved={'0-0':true,'0-1':true,'0-2':true,'0-3':true,'0-4':true};g.last=0;state.activity={};show(0)
assert.match(main.textContent,/Get ready for “Verbs without pronouns”/);readLesson(1);assert.match(main.textContent,/New words ahead/)
state.done=[0,16];show(0);assert.doesNotMatch(main.textContent,/Get ready for/)
state.done=[0];g.solved['1-0']=true;show(0);assert.doesNotMatch(main.textContent,/Get ready for/)
Object.assign(state,kept);Object.assign(g,kept.grammar);state.grammar=g;save()
`)
w.eval(`
show(0)
main.querySelector('.quickRound').click()
assert.equal(run.items.length,5)
grade(run.items[0].answer)
show(0)
assert.match(main.textContent,/Resume Quick Five/)
main.querySelector('.quickRound').click()
assert.equal(run.pos,1)
while(run.pos<5){
 grade(run.items[run.pos].answer)
 main.querySelector('#result .primary').click()
}
assert.equal(unfinished(),null)
assert.equal(state.activity.quick,today())
const baseline=copy(state)
delete baseline.history
const a=copy(baseline),b=copy(baseline)
a.days[date()]+=2;b.days[date()]+=4
recordChanges(a,baseline,'1234567890123456')
recordChanges(b,baseline,'6543210987654321')
const merged=mergeProgress(a,b)
assert.equal(merged.days[date()],baseline.days[date()]+6)
assert.equal(mergeProgress(merged,b).days[date()],merged.days[date()])
assert.deepEqual(mergeProgress(a,b),mergeProgress(b,a))
assert.throws(()=>validBackup({...merged,history:{xp:[],edits:1}}))
showSync()
assert.ok(main.querySelector('#phoneGuide svg'))
`)
assert.equal(errors.length, 0)
w.close()
