const {chromium}=require('playwright-core'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true})
try{
const p=await b.newPage(),errors=[]
p.on('pageerror',e=>{console.log(e);errors.push(e)})
await p.goto(require('url').pathToFileURL(require('path').resolve('index.html')).href)
await p.evaluate(()=>{state.done=[1];save()})
await p.getByText('Grammar',{exact:true}).click()
await p.screenshot({path:'.audio-tools/screen.jpg'})
await p.click('.hero .primary')
await p.click('.entry .sound')
await p.waitForFunction(()=>player?.currentTime>0,null,{timeout:4000})
await p.click('.study .primary')
await p.click('.chips button:text-is("esi")')
await p.click('.chips button:text-is("yra")')
await p.click('#feedback button')
await p.fill('input','es')
await p.reload()
await p.evaluate(()=>{show(3);worksheet(0)})
assert.equal(await p.inputValue('input'),'es')
await p.setViewportSize({width:360,height:760})
console.log(await p.evaluate(async()=>{
const overflow=[]
const check=x=>{if(document.documentElement.scrollWidth>360)overflow.push(x)}
show(3);check('course');story();check('story');explore();check('case');for(let i=0;i<3;i++)for(let j=0;j<6;j++)for(let k=0;k<3;k++){verbLab(i,j,k);check('verb');if(main.innerText.includes('undefined'))throw Error('verb')}
for(let i=0;i<12;i++){
readLesson(i);check('lesson'+i)
for(let line of scenes[i]){
 const w=line.split('|')[0].replaceAll('*','').toLowerCase()
 const a=new Audio('data:audio/mpeg;base64,'+recordings.get(w))
 await new Promise((resolve,reject)=>{a.onloadedmetadata=resolve;a.onerror=()=>reject(Error(w))})
}
worksheet(i)
while(session.index<5){
 check(session.t.id)
 if(session.t.options.length>1)[...main.querySelectorAll('.chips button')].find(b=>b.textContent===session.t.answer).click()
 else{main.querySelector('input').value=session.t.answer;main.querySelector('form').requestSubmit()}
 if(!session.done)throw Error(session.t.id)
 advance()
}
}
if(g.review.length!==1)throw Error('miss')
review();checkWork('yra');advance()
if(g.review.length||progress()!==60||state.days[date()]!==120||state.done[0]!==1)throw Error('progress')
return {overflow,clips:recordings.size,score:progress()}
}))
assert.equal(errors.length,0)
}finally{await b.close()}
})()

