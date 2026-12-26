import {offlineFile,screenshotDir,webDir} from '../platform/output.mjs'
import {pathToFileURL} from 'node:url'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'
import {readFileSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {pack,launcher,catalog,entryId} from '../platform/levels.mjs'

const template=pack('qa-sample','platform/template')
const online=readFileSync(webDir+'/index.html','utf8')
const offline=readFileSync(offlineFile,'utf8')
const entry={id:entryId,title:'倒悬街区',maxKills:13,file:readdirSync(webDir).find(f=>f.startsWith('level-'+entryId+'.'))}
assert(entry.file&&online.includes(entry.file))
const levels=catalog()
assert.equal(online,launcher([entry,...levels.filter(l=>l.published)],false))
for(const item of levels){
  assert.equal(online.includes(item.file),item.published)
  assert.equal(offline.includes(item.bundle),item.published)
  if(item.published)assert.equal(readFileSync(webDir+'/'+item.file,'utf8'),item.bundle)
}

const server=createServer((req,res)=>{
  const name=req.url.slice('/toy/sub/'.length)
  const mime=name.endsWith('.js')?'text/javascript':name.endsWith('.webp')?'image/webp':'text/html'
  res.setHeader('Content-Type',mime)
  if(name==='test.html')return res.end(launcher([entry,template],false))
  if(name==='boss.html')return res.end(launcher([{...template,maxKills:1}],true))
  if(name==='debug.html')return res.end(launcher([template],true,true))
  if(name===template.file)return res.end(template.bundle)
  if(readdirSync(webDir).includes(name))return res.end(readFileSync(webDir+'/'+name))
  res.writeHead(404).end()
})
const browser=await chromium.launch({channel:'chrome'})
try{
  const context=await browser.newContext({hasTouch:true,viewport:{width:844,height:390}})
  context.setDefaultTimeout(10000)
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const base='http://127.0.0.1:'+server.address().port+'/toy/sub/'
  const child=()=>page.frames()[1]
  const scene=page.frameLocator('iframe')
  async function ready(){
    await scene.locator('canvas').waitFor()
    await child().evaluate(()=>Promise.all(assets))
  }
  // Simulate a previous offline installation and verify migration is one-way.
  const url=pathToFileURL(offlineFile).href
  await page.goto(url+'?practice=1')
  const legacyKey='junman.v1:'+pathToFileURL('倒悬街区-离线试玩.html').pathname
  await page.evaluate(key=>{
    const legacy=Adventure.begin('qiao-bu-re','upside-down-street')
    delete legacy.completed
    localStorage.setItem(key,JSON.stringify(legacy))
  },legacyKey)
  await page.goto(url)
  await page.getByText(/翘不惹 · Lv/).waitFor()
  await page.evaluate(key=>{
    localStorage.setItem(key,JSON.stringify(Adventure.begin('xiao-cheng-xu','upside-down-street')))
  },legacyKey)
  await page.reload()
  await page.getByText(/翘不惹 · Lv/).waitFor()
  await page.goto(base+'index.html')
  await page.screenshot({path:screenshotDir+'/selection.png'})
  await page.keyboard.press('Enter')
  await ready()
  await page.keyboard.press('Escape')
  assert.equal(await child().evaluate(()=>mode),'pause')
  await page.keyboard.press('Enter')
  assert.equal(await child().evaluate(()=>mode),'play')
  await page.setViewportSize({width:390,height:844})
  await page.goto(base+'test.html')
  await page.getByText('翘不惹',{exact:true}).tap()
  await ready()
  await page.screenshot({path:screenshotDir+'/selected.png'})
  await page.touchscreen.tap(360,736)
  assert.equal(await child().evaluate(()=>mode),'pause')
  await page.touchscreen.tap(43,422)
  await page.getByText('继续 · 倒悬街区').tap()
  await ready()
  // Finish the second bar, then attempt a duplicate settlement from the old frame.
  await child().evaluate(()=>{
    hero.hp=50
    for(let i=0;i<4;i++)defeated()
    startBoss();started=true;boss.phase='rest';boss.rage=true;boss.hp=1
    hero.x=boss.x-85;attack();strike(hero.act)
    tickBoss(1)
    send('win',13,100)
  })
  await page.getByText(/通关成功/).waitFor()
  await page.reload()
  await page.getByText(/强攻/).tap()
  await scene.getByText(/矿虫/).waitFor()
  const snapshot=()=>child().evaluate(()=>[run.hero,run.xp,run.boons,level.player.hp,level.player.energy])
  const expected=['qiao-bu-re',50,['power'],100,0]
  assert.deepEqual(await snapshot(),expected)
  await child().evaluate(()=>{level.lose();level.win()})
  await page.getByText('重试本关').tap()
  await scene.getByText(/矿虫/).waitFor()
  assert.deepEqual(await snapshot(),expected)
  await page.reload()
  await page.getByText('继续 · 回声矿井').tap()
  await scene.getByText(/矿虫/).waitFor()
  assert.deepEqual(await snapshot(),expected)
  await child().evaluate(()=>{for(let i=0;i<45;i++)document.querySelector('button').click()})
  await page.getByText(/体魄/).tap()
  await page.getByText('冒险完成').waitFor()
  await page.goto(base+'debug.html')
  await page.locator('select').last().selectOption({label:'100'})
  await page.getByText('萧承煦',{exact:true}).tap()
  await scene.getByText(/矿虫/).waitFor()
  await scene.getByText('K 力场').tap()
  assert.equal(await child().evaluate(()=>level.player.energy),0)
  await child().evaluate(()=>{for(let i=0;i<4;i++)document.querySelector('button').click()})
  await scene.getByText('U 冲拳').tap()
  assert.equal(await child().evaluate(()=>level.player.energy),15)
  await page.reload()
  await page.locator('select').last().selectOption({label:'100'})
  await page.getByText('麦给',{exact:true}).tap()
  await scene.getByText('K 侬撒宁啊！').tap()
  await scene.getByText(/攻防 .*5 回合/).waitFor()
  await child().evaluate(()=>{level.player.hp=50})
  await scene.getByText('U 连刺').tap()
  assert.equal(await child().evaluate(()=>level.player.hp),58)
  // Each contact rounds separately. Three 9s and a 16 leave 42.
  await scene.getByText(/铁甲虫 · 生命 42/).waitFor()
  assert.equal(await child().evaluate(()=>level.player.energy),0)
  await scene.getByText('I 拔刀斩').tap()
  await scene.getByText(/矿虫 · 生命 65/).waitFor()
  // Start fresh so the finisher cannot also trigger a fourth-kill level-up.
  await page.reload()
  await page.getByText('麦给',{exact:true}).tap()
  await scene.getByText('U 连刺').waitFor()
  const probe=await child().evaluate(()=>{
    const p=level.player
    const attack=Adventure.stats({...run,xp:200,boons:['power','focus']}).attack
    const rounded=[Combat.damage(13.49,1),Combat.damage(10,attack),Combat.damage(13.51,1),
      Combat.damage(10,1.2+.15),Combat.damage(25,1.08,.5),Combat.damage(25,1.08,.2),
      Combat.damage(13.4999999,1),Combat.damage(145*1.2,1.58)]
    function stab(hp,targets,cards=[]){
      Object.assign(p,{hp,energy:0,attack:1,cd:{punch:0,kick:0,step:0}})
      const foes=targets.map(hp=>({hp,x:380,z:0,h:120}))
      const trace=[]
      const noOp=()=>{}
      const skills=level.skills.realtime({
        level,me:{x:300,z:0,dir:1,stun:0,immune:0,jumps:0},floor:0,width:1280,
        foes,alive:()=>foes,axis:()=>0,held:()=>false,lift:noOp,has:id=>cards.includes(id),
        colors:{},events:{sound:noOp,pop:noOp,effect:noOp,burst:noOp,ripple:noOp,quake:noOp},
        hit(e,a){
          if(skills.connect(a,e))trace.push(p.hp)
          if(skills.connect(a,e))throw Error('duplicate contact')
        }
      })
      skills.press('punch')
      const cd=p.cd.punch
      for(let i=0;i<75;i++)skills.tick(.01)
      return [p.hp,trace,foes.map(e=>e.hp),cd]
    }
    return {rounded,once:stab(50,[7]),low:stab(1,[100]),multi:stab(50,[100,100]),miss:stab(50,[]),
      dead:stab(50,[0]),capped:stab(99,[100]),full:stab(100,[100]),
      fifth:stab(50,[100],['uCount']),finisher:stab(50,[33],['uHeal'])}
  })
  assert.deepEqual(probe.rounded,[13,14,14,14,14,22,13,275])
  assert.deepEqual(probe.once,[52,[52],[0],2.8])
  assert.deepEqual(probe.low,[9,[3,5,7,9],[67],2.8])
  assert.deepEqual(probe.multi,[58,[52,52,54,54,56,56,58,58],[67,67],2.8])
  assert.deepEqual(probe.miss,[50,[],[],2.8])
  assert.deepEqual(probe.dead,[50,[],[0],2.8])
  assert.equal(probe.capped[0],100)
  assert.equal(probe.full[0],100)
  assert.deepEqual(probe.fifth,[60,[52,54,56,58,60],[61],2.8])
  assert.equal(probe.finisher[0],63)
  console.log('Damage rounding, turn and real-time thrust healing OK')
  await page.goto(base+'test.html')
  await page.getByText('冒险完成').waitFor()
  // Reordering paid stages must not revive them. A genuinely new ID is playable.
  const progress=await page.evaluate(()=>{
    const list=['a','b','c'].map(id=>({id}))
    const reordered=[list[0],list[2],list[1]]
    const clear=run=>Adventure.clear(run,{kills:1,hp:run.hp},1)
    let state=Adventure.begin('qiao-bu-re','a')
    for(const item of list)state=Adventure.choose(clear(state),'power',list)
    const restored=Adventure.resume(JSON.parse(JSON.stringify(state)),reordered)
    const inserted=[list[0],{id:'d'},list[2],list[1]]
    const next=Adventure.resume(restored,inserted)
    const end=Adventure.choose(clear(next),'life',inserted)
    const legacy={...state}
    delete legacy.completed
    const migrated=Adventure.resume(legacy,[...reordered,{id:'e'}])
    return [restored.done,restored.completed,restored.xp,restored.boons.length,
      next.stage,end.done,end.completed,end.xp,end.boons.length,migrated.stage]
  })
  assert.deepEqual(progress,[true,['a','b','c'],30,3,'d',true,['a','b','c','d'],40,4,'e'])

  // Exercise the public API, not the first level's custom boss implementation.
  await page.goto(base+'boss.html')
  await page.getByText('翘不惹',{exact:true}).click()
  await scene.getByText(/矿虫/).waitFor()
  const bars=await child().evaluate(()=>{
    const boss=level.boss(10,20)
    const swing=level.attack(99)
    level.player.hp=60
    const hit=a=>[level.hit(a,boss),boss.bar,boss.hp,level.kills,level.player.hp,level.player.energy]
    return [hit(swing),hit(swing),hit(level.attack(22)),hit(level.attack(22))]
  })
  assert.deepEqual(bars,[[true,2,20,0,60,10],[false,2,20,0,60,10],
    [true,2,0,1,64,20],[false,2,0,1,64,20]])
  await child().evaluate(()=>level.win())
  await page.getByText(/通关成功/).waitFor()
  // Leave this page on its reward screen while a second tab replaces the run.
  const other=await context.newPage()
  await other.goto(base+'boss.html')
  await other.getByText(/强攻/).click()
  await other.getByText('新冒险',{exact:true}).click()
  await other.getByText('重新选人').click()
  await other.getByText('萧承煦',{exact:true}).click()
  await other.frameLocator('iframe').getByText(/矿虫/).waitFor()
  await page.getByText(/体魄/).click()
  await page.getByText('其他页面已更新存档').waitFor()
  await page.getByRole('button',{name:'重新加载'}).click()
  await page.getByText(/萧承煦 · Lv.1 · 生命 100\/100 · 经验 0/).waitFor()
  await other.close()
  assert.deepEqual(errors,[])
  console.log('Toy subpath, character lock, growth, checkpoint, retry and preview OK')
}finally{server.close();await browser.close()}
