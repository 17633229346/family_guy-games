import {chromium} from 'playwright-core'
import {readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'

const {foods,heroes}=runInNewContext(await readFile('src/rules.js','utf8')+'\n;({foods,heroes})')
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('bite-five-1')))
  const shot=name=>page.screenshot({path:'qa/'+name+'.png'})
  const ready=s=>page.locator('canvas[aria-label*="'+s+'"]').waitFor({timeout:10000})
  const tap=async(x,y)=>{await page.touchscreen.tap(195+x*390/388,422+(y-410)*390/388);await page.waitForTimeout(150)}
  await page.goto(pathToFileURL('dist/index.html').href)
  await page.evaluate(()=>{
    const parts=[0,1,2,3,4].map(t=>({id:t*5,t,s:t}))
    localStorage.setItem('bite-five-1',JSON.stringify({book:[{parts,eventAt:4,event:1,stats:[5,4,3,7],combos:[],rank:0,score:6,kind:1,id:'112233'}],mutations:['熔岩角'],total:1,wins:1}))
  })
  await page.reload()
  await ready('第1口')
  await tap(-140,37);await tap(0,300);await ready('保存卡片')
  await shot('legacy')
  await tap(0,765)
  let hero
  for(let i=0;i<5;i++){
    await ready('第'+(i+1)+'口')
    const menu=(await page.locator('canvas').getAttribute('aria-label')).split('、')
    if(!i)hero=heroes.find(h=>menu.includes(foods[h.ids[0]].name))
    const idx=i<3?menu.indexOf(foods[hero.ids[i]].name)-3:1
    assert(idx>=0&&idx<=2,JSON.stringify(menu))
    if(i<3)await shot('secret'+i)
    await tap((idx-1)*116,621)
  }
  await page.waitForTimeout(1600)
  await shot('hero')
  await ready('开始比赛');await shot('hero-reveal')
  assert.deepEqual((await state()).heroes,[hero.i])
  assert((await state()).mutations.includes('爆肌喷火肠'))
  await tap(0,723)
  await page.waitForTimeout(2700);await shot('hero-race')
  await page.locator('canvas[aria-label*=再吃五口]').waitFor({timeout:40000})
  assert.equal((await state()).book[0].name,hero.name)
  await shot('hero-card')
  await tap(-84,700)
  assert(await page.locator('dialog img').evaluate(el=>el.naturalWidth===1080))
  await page.reload();await ready('第1口')
  await tap(-140,37);await tap(123,191)
  if(hero.i>=5)await tap(110,652)
  await shot('hero-book')
  await tap(-41,191);await shot('genes')
  assert.deepEqual(errors,[])
  console.log('Legacy save, hidden hero, race, PNG, archive passed',hero.name)
}finally{await browser.close()}
