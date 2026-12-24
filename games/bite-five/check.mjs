import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {runInNewContext} from 'node:vm'
import {chromium} from 'playwright-core'
import {verifyMusic} from './qa/audio.mjs'
import {pathToFileURL} from 'node:url'

const rules=await readFile('src/rules.js','utf8')
const race=await readFile('src/race.js','utf8')
const api=runInNewContext(rules+'\n'+race+'\n;({foods,bodies,heroes,species,events,pairs,fresh,choices,bite,sports})',{tone(){},sin:Math.sin})
const {foods,bodies,heroes,species,events,pairs,fresh,choices,bite,sports}=api
assert.equal(foods.length,250)
assert.equal(new Set(foods.map(f=>f.name)).size,250)
assert.equal(bodies.length,50)
assert.equal(new Set(bodies.flatMap(t=>t.parts)).size,400)
assert.equal(heroes.length,10)
for(const [i,f] of foods.entries()){
  assert.equal(f.id,i)
  for(let slot=0;slot<8;slot++){
    assert.equal(bite(fresh(),f,slot).p.name,bodies[f.k].parts[slot])
  }
}
for(const h of heroes){
  for(const primary of [0,1,2,3]){
    const b=fresh()
    bite(b,foods[h.ids[0]],0)
    for(let i=1;i<5;i++){
      const m=choices(b,[],primary)
      if(i>=2)assert(m.some(f=>f.gains[primary]))
      const f=i<3?m.find(f=>f.id===h.ids[i]):m[0]
      assert(f,h.name)
      assert.equal(b.hero,undefined)
      bite(b,f,f.options[0])
    }
    assert.equal(b.hero,h.i)
    assert.equal(species(b),h.name)
  }
  const b=fresh()
  const extra=foods.filter(f=>!h.ids.includes(f.id)).slice(-2)
  ;[extra[0],foods[h.ids[2]],foods[h.ids[1]],extra[1],foods[h.ids[0]]].forEach((f,s)=>bite(b,f,s))
  assert.equal(b.hero,h.i)
}
assert.equal(events.length,10)
assert.equal(pairs.length,20)
const starters=new Set()
for(let i=0;i<2000;i++){
  const p=fresh()
  for(let j=0;j<5;j++){
    const primary=sports[i%8][3]
    const m=choices(p,[],primary)
    assert.equal(new Set(m.map(f=>f.t)).size,3)
    assert(!m.some(f=>f.t===p.parts.at(-1)?.t))
    const second=choices(p,m.map(f=>f.id),primary)
    if(j>=2){
      assert(m.some(f=>f.gains[primary]))
      assert(second.some(f=>f.gains[primary]))
    }
    assert(!m.some(f=>second.some(k=>k.id===f.id)))
    assert.equal(new Set(second.map(f=>f.t)).size,3)
    assert(!second.some(f=>f.t===p.parts.at(-1)?.t))
    const f=m[i%3]
    assert.notEqual(f.options[0],f.options[1])
    const r=bite(p,f,f.options[i%2])
    assert.deepEqual(f.combos,r.combos)
    assert(f.gains.every((v,k)=>v<=r.gains[k]))
    if(j===0){
      const seeds=m.filter(f=>heroes.some(h=>h.ids[0]===f.id))
      assert(seeds.length)
      for(const f of seeds)starters.add(f.id)
    }
  }
  assert.equal(new Set(p.parts.map(p=>p.s)).size,5)
  assert.equal(new Set(p.parts.map(p=>p.id)).size,5)
  assert(p.rank>=0&&p.rank<5)
}
assert.equal(starters.size,10)
for(let i=0;i<20;i++){
  const b=fresh()
  bite(b,foods[(i%10)*5],0)
  bite(b,foods[((i+1+Math.floor(i/10))%10)*5],1)
  assert(b.combos.includes(i))
}
console.log('Evolution checks passed')
await import('./qa/balance.mjs')
const browser=await chromium.launch({channel:'chrome'})
try{
  await verifyMusic(browser)
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(pathToFileURL('dist/index.html').href)
  const tap=async(x,y)=>{await page.touchscreen.tap(195+x*390/388,422+(y-410)*390/388);await page.waitForTimeout(130)}
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bite-five-1')))
  const ready=label=>page.locator('canvas[aria-label*="'+label+'"]').waitFor({timeout:10000})
  await ready('第1口')
  await tap(107,37);assert.equal((await state()).sound,false)
  await tap(107,37);assert.equal((await state()).sound,true)
  await tap(159,37);await ready('知道啦');await tap(0,634)
  await tap(-140,37);await ready('彩蛋')
  await tap(123,191);await tap(110,652);await ready('上一页')
  await tap(-41,191);await tap(110,652);await ready('上一页')
  await tap(0,711)
  await tap(-83,739);await tap(83,739);await ready('先不指定');await tap(-19,288)
  for(let i=1;i<5;i++){
    await ready('第'+(i+1)+'口')
    assert.equal((await state()).mutations.length,i)
    if(i===3)await page.screenshot({path:'qa/plan.png'})
    await tap((i%3-1)*116,616)
  }
  await ready('开始比赛')
  await page.screenshot({path:'qa/reveal.png'})
  await tap(0,723)
  await page.waitForTimeout(2100)
  await tap(155,50);await ready('继续比赛');await tap(0,405)
  await page.screenshot({path:'qa/race.png'})
  for(let i=0;i<120;i++){
    if((await state()).total)break
    await tap(0,640)
    await page.waitForTimeout(160)
  }
  assert.equal((await state()).total,1)
  assert.equal((await state()).book[0].target,7)
  await page.screenshot({path:'qa/result.png'})
  await tap(-84,700)
  assert(await page.locator('dialog').isVisible())
  assert(await page.locator('dialog img').evaluate(el=>el.naturalWidth===1080))
  await page.locator('dialog button').click()
  await tap(84,700)
  await page.reload()
  await ready('第1口')
  assert.equal((await state()).book.length,1)
  await tap(-140,37);await ready('档案');await tap(0,300);await ready('保存卡片')
  await page.screenshot({path:'qa/record.png'})
  await tap(-84,700)
  assert(await page.locator('dialog').isVisible())
  assert.deepEqual(errors,[])
  console.log('Production touch, replay, PNG card and reload OK')
}finally{await browser.close()}
