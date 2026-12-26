// Run from the game directory after npm run dev -- next-stop.
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {launcher,pack} from '../../platform/levels.mjs'
const output='output/qa/boba'
mkdirSync(output,{recursive:true})
const file=process.argv[2]||'output/preview/next-stop.html'
assert(readFileSync(file,'utf8')===launcher([pack('next-stop')],true,true))
const browser=await chromium.launch({channel:'chrome'})
try{
for(const mobile of [false,true]){
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
  page.setDefaultTimeout(8000)
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  await page.addInitScript(()=>{
    if(top===self)return
    let now=0
    window.requestAnimationFrame=fn=>{window.nextFrame=fn}
    window.advance=ms=>{for(let i=0;i<ms;i+=50)window.nextFrame(now+=Math.min(ms-i,50))}
  })
  const click=loc=>mobile?loc.tap():loc.click()
  let scene
  async function ready(){
    await page.frameLocator('iframe').locator('canvas').waitFor()
    scene=page.frames()[1]
    await scene.waitForFunction(()=>!!window.nextFrame,null,{polling:30})
    await advance(50)
  }
  async function start(name,invincible=false){
    await page.goto(pathToFileURL(file).href)
    if(invincible)await page.getByLabel('无敌').check()
    await click(page.getByText(name,{exact:true}))
    await ready()
  }
  const advance=ms=>scene.evaluate(ms=>advance(ms),ms)
  const hp=()=>scene.evaluate(()=>level.player.hp)
  const shot=name=>page.screenshot({path:output+'/'+(mobile?'mobile':'desktop')+'-'+name+'.png'})
  async function key(code,x,y){
    if(!mobile)return page.keyboard.press(code)
    const r=await scene.locator('canvas').boundingBox()
    const rotated=r.height>r.width
    await page.touchscreen.tap(r.x+r.width*(rotated?1-y/720:x/1280),r.y+r.height*(rotated?x/1280:y/720))
  }
  for(const name of ['麦给','冷面俊男','翘不惹','萧承煦']){
    await start(name)
    await key('d',222,626)
    await advance(1160)
    if(name==='麦给')await shot('aim')
    await advance(800)
    if(name==='麦给')await shot('spray')
    await advance(750)
    assert.equal(await hp(),95)
    if(name==='麦给')await shot('slow')
    assert.deepEqual(errors,[])
    await start(name)
    await key('d',222,626)
    await advance(2200)
    await key('o',920,638)
    await advance(100)
    const cd=await scene.evaluate(()=>level.player.cd.step)
    assert(cd>0)
    await key('p',1220,55)
    await advance(3000)
    assert.equal(await scene.evaluate(()=>level.player.cd.step),cd)
    await key('p',1220,55)
    await advance(450)
    assert(await scene.evaluate(()=>level.player.cd.step)<cd)
    assert.equal(await hp(),100)
    console.log(name,mobile?'touch':'desktop','first hit 5, flash and pause OK')
  }
  await start('麦给')
  await key('d',222,626)
  await advance(2180)
  await key('Space',1197,638)
  await advance(570)
  assert.equal(await hp(),100)
  await start('麦给',true)
  await key('d',222,626)
  await advance(2750)
  assert.equal(await hp(),100)
  assert.deepEqual(errors,[])
  console.log(mobile?'touch':'desktop','jump, flash and invincible OK')
  if(mobile)await page.setViewportSize({width:390,height:844})
  await start('麦给')
  await key('d',222,626)
  await advance(1880)
  if(mobile)await shot('portrait')
  await advance(820)
  assert.equal(await hp(),95)
  await key('f',400,638)
  await advance(550)
  assert(await scene.evaluate(()=>level.player.cd.lasso>0))
  for(let i=0;i<52&&await scene.evaluate(()=>level.kills<2);i++){
    await key('j',1059,638)
    await advance(245)
  }
  assert.equal(await scene.evaluate(()=>level.kills),2)
  await advance(1700)
  await shot('wave2')
  console.log('first wave cleared, real inputs',mobile?'portrait':'desktop',await hp())
  assert.deepEqual(errors,[])
  await page.close()
}
// Independent in-memory fixture for exact timings and controlled collisions.
// Production files and the entry-point runs above contain no test hooks.
const fixture=readFileSync(file,'utf8').replace('let last=0','window.probe=('+probe.toString().replaceAll('\n','\\n')+');let last=0')
const page=await browser.newPage()
page.setDefaultTimeout(8000)
await page.route('http://127.0.0.1/boba.html',r=>r.fulfill({contentType:'text/html',body:fixture}))
await page.addInitScript(()=>{if(self!==top)window.requestAnimationFrame=()=>{window.loaded=true}})
for(const name of ['麦给','冷面俊男','翘不惹','萧承煦']){
  await page.goto('http://127.0.0.1/boba.html')
  await page.getByText(name,{exact:true}).click()
  await page.frameLocator('iframe').locator('canvas').waitFor()
  const scene=page.frames()[1]
  await scene.waitForFunction(()=>window.loaded,null,{polling:30})
  console.log(name,await scene.evaluate(()=>window.probe()))
  await page.getByText('重试本关').click()
  await page.frameLocator('iframe').locator('canvas').waitFor()
  const retry=page.frames()[1]
  await retry.waitForFunction(()=>window.loaded,null,{polling:30})
  assert(await retry.evaluate(()=>window.probe(true)))
}
}finally{await browser.close()}

function probe(retry=false){
  if(retry)return sticky===0&&p.hp===100&&p.cd.punch===0
  const check=(v,msg)=>{if(!v)throw Error(msg)}
  const near=(a,b)=>check(Math.abs(a-b)<1e-7,a+' differs from '+b)
  started=true
  const source=foes[0]
  foes=[source]
  source.cd=100
  oilIn=100
  function spray(){
    shots.push({kind:'tea',x:me.x,z:70,dir:-1,vz:0,speed:420,damage:5,t:0,source})
    updateShots(.001)
    check(!shots.length,'projectile consumed')
  }
  function walkSpeed(dt){
    me.x=300
    me.dx=0
    inputs.set('test','right')
    update(dt)
    inputs.delete('test')
    return (me.x-300)/dt
  }
  const advance=n=>{for(let i=0;i<n;i++)update(.01)}
  near(walkSpeed(.01),368)
  shots.push({kind:'tea',x:me.x,z:188,dir:-1,vz:0,speed:420,damage:5,t:0,source})
  updateShots(.01)
  near(sticky,0);near(p.hp,100)
  shots=[]
  spray()
  near(sticky,2);near(p.hp,95)
  advance(30)
  spray()
  near(sticky,1.7);near(p.hp,95)
  near(walkSpeed(.01),257.6)
  pause(true);advance(300);near(sticky,1.69);pause(false)
  advance(65)
  spray();near(sticky,2);near(p.hp,90)
  advance(30);near(walkSpeed(.01),257.6)
  advance(168);near(sticky,.01)
  near(walkSpeed(.01),257.6);near(sticky,0);near(walkSpeed(.01),368)
  sticky=.004
  near(walkSpeed(.01),368*(1-.3*.4))
  near(sticky,0)
  if(knight){
    sword.boost=5
    spray();near(p.hp,86);near(sticky,2)
    check(skills.anger===source,'valid retaliation')
    sword.boost=0
    advance(80)
  }
  me.immune=0
  spray();near(sticky,2)
  advance(30)
  me.x=300;me.dx=0
  skills.press('step')
  advance(18)
  const hp=p.hp
  spray()
  near(p.hp,hp);near(sticky,1.52)
  advance(30)
  near(me.x-300,knight?256:1430*.19)
  near(p.cd.step,3.2-.48)
  spawn(1);near(sticky,0)
  sticky=1
  level.lose()
  return '368 → 257.6 → 368, pause, refresh, hit immunity, dash distance, cooldown and wave reset OK'
}
